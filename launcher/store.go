package main

// The lives. The game thinks it is writing to a browser's storage: a key and a text. Here every key becomes a file, and a life
// gets a file of its own with a name a person can read.
//
// A file is never written over directly. The new text goes into a second file first, and takes the place of the old one only
// when all of it is on the disk, so a power cut leaves either the old life or the new one.

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strings"
	"sync"
	"time"
)

const (
	saveKey    = "shinobiLife.save.v1"
	prefix     = "shinobiLife."
	otherFile  = "Points, clothes and options.json"
	keepCopies = 10
)

var lifeKey = regexp.MustCompile(`^shinobiLife\.save\.v1(?:\.s([2-6]))?(\.spare|\.broken)?$`)
var lifeFile = regexp.MustCompile(`^Life ([1-6])( \(before the last year\)| \(damaged\))?\.json$`)

func fileOf(key string) string {
	m := lifeKey.FindStringSubmatch(key)
	if m == nil {
		return ""
	}
	n := m[1]
	if n == "" {
		n = "1"
	}
	return "Life " + n + map[string]string{"": "", ".spare": " (before the last year)", ".broken": " (damaged)"}[m[2]] + ".json"
}
func keyOf(file string) string {
	m := lifeFile.FindStringSubmatch(file)
	if m == nil {
		return ""
	}
	k := saveKey
	if m[1] != "1" {
		k += ".s" + m[1]
	}
	return k + map[string]string{"": "", " (before the last year)": ".spare", " (damaged)": ".broken"}[m[2]]
}

func writeFile(path string, b []byte) error {
	tmp := path + ".new"
	f, err := os.OpenFile(tmp, os.O_CREATE|os.O_WRONLY|os.O_TRUNC, 0o644)
	if err != nil {
		return err
	}
	_, err = f.Write(b)
	if err == nil {
		err = f.Sync()
	}
	if e := f.Close(); err == nil {
		err = e
	}
	if err == nil {
		// a virus scanner or a cloud folder can hold on to a file for a moment
		for i := 0; ; i++ {
			if err = os.Rename(tmp, path); err == nil || i == 8 {
				break
			}
			time.Sleep(time.Duration(20*(i+1)) * time.Millisecond)
		}
	}
	if err != nil {
		os.Remove(tmp)
	}
	return err
}

type store struct {
	mu   sync.Mutex
	dir  string
	keys map[string]string
	seq  int           // goes up with every page that is opened and everything that is written
	last map[string]by // who wrote a key last. A page that is older than that must not write over it
}
type by struct{ seq, page int }

var errOlder = errors.New("written by another window since")

// options may be written by any window. Lives, points and clothes may not
func shared(key string) bool {
	return !lifeKey.MatchString(key) && key != prefix+"legacy.v1" && key != prefix+"wardrobe.v1"
}

// a page is opened: its number, and everything it needs to know
func (s *store) page() (int, map[string]string) {
	s.mu.Lock()
	defer s.mu.Unlock()
	d := make(map[string]string, len(s.keys))
	for k, v := range s.keys {
		d[k] = v
	}
	s.seq++
	return s.seq, d
}

func openStore(dir string) (*store, error) {
	s := &store{dir: dir, keys: map[string]string{}, seq: int(time.Now().UnixMilli())} // a page from an earlier run is always older
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return nil, err
	}
	s.last = map[string]by{}
	return s, s.load()
}

func (s *store) load() error {
	l, err := os.ReadDir(s.dir)
	if err != nil {
		return err
	}
	keys := map[string]string{}
	for _, e := range l {
		if strings.HasSuffix(e.Name(), ".json.new") {
			os.Remove(filepath.Join(s.dir, e.Name())) // the program was stopped while it was writing. The old file is still there
			continue
		}
		k := keyOf(e.Name())
		if k == "" && e.Name() != otherFile {
			continue
		}
		b, err := os.ReadFile(filepath.Join(s.dir, e.Name()))
		if err != nil {
			return fmt.Errorf("%s could not be read: %w", e.Name(), err)
		}
		if k != "" {
			keys[k] = string(b)
			continue
		}
		o := map[string]string{}
		if json.Unmarshal(b, &o) != nil {
			// set aside, never thrown away
			_ = os.Rename(filepath.Join(s.dir, e.Name()), filepath.Join(s.dir, "Points, clothes and options (damaged "+time.Now().Format("2006-01-02 15-04-05")+").json"))
			continue
		}
		for k, v := range o {
			if fileOf(k) == "" {
				keys[k] = v
			}
		}
	}
	s.keys = keys
	return nil
}

func plain(o map[string]string) []byte { // without turning < and & into codes, so that the file stays readable
	var b bytes.Buffer
	e := json.NewEncoder(&b)
	e.SetEscapeHTML(false)
	e.SetIndent("", " ")
	_ = e.Encode(o)
	return b.Bytes()
}

func (s *store) others() map[string]string {
	o := map[string]string{}
	for k, v := range s.keys {
		if fileOf(k) == "" {
			o[k] = v
		}
	}
	return o
}

func (s *store) all() map[string]string {
	s.mu.Lock()
	defer s.mu.Unlock()
	o := make(map[string]string, len(s.keys))
	for k, v := range s.keys {
		o[k] = v
	}
	return o
}

// nil takes the key away. page 0 is the launcher itself
func (s *store) set(key string, v *string, page int) error {
	if key == "" || len(key) > 200 {
		return errors.New("not a key")
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	if l := s.last[key]; page > 0 && l.page != page && l.seq > page && !shared(key) {
		return errOlder
	}
	was, had := s.keys[key]
	if (v == nil && !had) || (v != nil && had && was == *v) {
		return nil
	}
	if v == nil {
		delete(s.keys, key)
	} else {
		s.keys[key] = *v
	}
	var err error
	if f := fileOf(key); f == "" {
		err = writeFile(filepath.Join(s.dir, otherFile), plain(s.others()))
	} else if v == nil {
		if err = os.Remove(filepath.Join(s.dir, f)); errors.Is(err, os.ErrNotExist) {
			err = nil
		}
	} else {
		err = writeFile(filepath.Join(s.dir, f), []byte(*v))
	}
	if err != nil { // what the game believes and what is on the disk stay the same
		if had {
			s.keys[key] = was
		} else {
			delete(s.keys, key)
		}
		return err
	}
	s.seq++
	s.last[key] = by{s.seq, page}
	return nil
}

// everything at once: written beside the old folder first, then the two change places
func (s *store) replace(keys map[string]string) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	next, old := s.dir+".next", s.dir+".old"
	os.RemoveAll(next)
	if err := os.MkdirAll(next, 0o755); err != nil {
		return err
	}
	o := map[string]string{}
	for k, v := range keys {
		if f := fileOf(k); f == "" {
			o[k] = v
		} else if err := writeFile(filepath.Join(next, f), []byte(v)); err != nil {
			os.RemoveAll(next)
			return err
		}
	}
	if err := writeFile(filepath.Join(next, otherFile), plain(o)); err != nil {
		os.RemoveAll(next)
		return err
	}
	os.RemoveAll(old)
	if err := os.Rename(s.dir, old); err != nil { // somebody has the folder open. One file after the other, then
		if err := s.oneByOne(next); err != nil {
			_ = s.load()
			return err
		}
	} else if err := os.Rename(next, s.dir); err != nil {
		_ = os.Rename(old, s.dir)
		return err
	}
	os.RemoveAll(old)
	os.RemoveAll(next)
	s.seq++
	for _, o := range []map[string]string{s.keys, keys} { // whoever has a page open knows none of this
		for k := range o {
			s.last[k] = by{s.seq, 0}
		}
	}
	s.keys = map[string]string{}
	for k, v := range keys {
		s.keys[k] = v
	}
	return nil
}

func (s *store) oneByOne(next string) error {
	want := map[string]bool{}
	l, err := os.ReadDir(next)
	if err != nil {
		return err
	}
	for _, e := range l {
		want[e.Name()] = true
		if err := copyFile(filepath.Join(next, e.Name()), filepath.Join(s.dir, e.Name())); err != nil {
			return err
		}
	}
	l, err = os.ReadDir(s.dir)
	for _, e := range l {
		if keyOf(e.Name()) != "" && !want[e.Name()] {
			os.Remove(filepath.Join(s.dir, e.Name()))
		}
	}
	return err
}

// the program was stopped between the two renames
func mendFolder(dir string) {
	if _, err := os.Stat(dir); errors.Is(err, os.ErrNotExist) {
		if os.Rename(dir+".old", dir) != nil {
			_ = os.Rename(dir+".next", dir)
		}
	}
	os.RemoveAll(dir + ".next")
}

func copyFile(from, to string) error {
	in, err := os.Open(from)
	if err != nil {
		return err
	}
	defer in.Close()
	b, err := io.ReadAll(in)
	if err != nil {
		return err
	}
	return writeFile(to, b)
}

func copyFolder(from, to string) error {
	l, err := os.ReadDir(from)
	if err != nil {
		return err
	}
	if err := os.MkdirAll(to, 0o755); err != nil {
		return err
	}
	for _, e := range l {
		if e.IsDir() || !strings.HasSuffix(e.Name(), ".json") {
			continue
		}
		if err := copyFile(filepath.Join(from, e.Name()), filepath.Join(to, e.Name())); err != nil {
			return err
		}
	}
	return nil
}

// before somebody plays: each life that has changed since its last copy gets one, and only the last ten are kept
func (s *store) keepOld(copies string, now time.Time) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	for n := 1; n <= 6; n++ {
		name := fmt.Sprintf("Life %d", n)
		b, err := os.ReadFile(filepath.Join(s.dir, name+".json"))
		if err != nil {
			continue
		}
		dir := filepath.Join(copies, name)
		if err := os.MkdirAll(dir, 0o755); err != nil {
			return err
		}
		l := jsonIn(dir)
		if len(l) > 0 {
			if last, err := os.ReadFile(filepath.Join(dir, l[len(l)-1])); err == nil && bytes.Equal(last, b) {
				continue
			}
		}
		if err := writeFile(filepath.Join(dir, now.Format("2006-01-02 15-04-05")+".json"), b); err != nil {
			return err
		}
		for l = jsonIn(dir); len(l) > keepCopies; l = l[1:] {
			os.Remove(filepath.Join(dir, l[0]))
		}
	}
	return nil
}

func jsonIn(dir string) []string {
	l, _ := os.ReadDir(dir)
	o := []string{}
	for _, e := range l {
		if !e.IsDir() && strings.HasSuffix(e.Name(), ".json") {
			o = append(o, e.Name())
		}
	}
	sort.Strings(o)
	return o
}

// how many lives there are
func (s *store) lives() int {
	s.mu.Lock()
	defer s.mu.Unlock()
	n := 0
	for k := range s.keys {
		if m := lifeKey.FindStringSubmatch(k); m != nil && m[2] == "" {
			n++
		}
	}
	return n
}

// the file that "Save everything as a file" makes: src/game/core/backup.js
func readEverything(b []byte) (map[string]string, error) {
	bad := errors.New("That file is not from Shinobi Tactics. Nothing was changed.")
	var f struct {
		Game, Kind string
		Keys       map[string]json.RawMessage
	}
	if json.Unmarshal(b, &f) != nil || f.Game != "shinobi-tactics" || f.Kind != "all" {
		return nil, bad
	}
	o := map[string]string{}
	for k, raw := range f.Keys {
		var v string
		if strings.HasPrefix(k, prefix) && json.Unmarshal(raw, &v) == nil {
			o[k] = v
		}
	}
	if len(o) == 0 {
		return nil, bad
	}
	return o, nil
}

// the file with a single life, which every version of the game can make: src/game/core/save.js
func readOne(b []byte) string {
	var f struct {
		Game string
		C    json.RawMessage
		Log  json.RawMessage
	}
	var c struct {
		Name  *string
		Stats map[string]json.RawMessage
	}
	if json.Unmarshal(b, &f) != nil || f.Game != "shinobi-life" || json.Unmarshal(f.C, &c) != nil || c.Name == nil || len(c.Stats) == 0 {
		return ""
	}
	if len(f.Log) == 0 || f.Log[0] != '[' {
		f.Log = json.RawMessage("[]")
	}
	var o bytes.Buffer
	fmt.Fprintf(&o, `{"c":%s,"log":%s,"at":%d}`, f.C, f.Log, time.Now().UnixMilli())
	return o.String()
}

// the number of the place it went to, or 0 if there is none
func (s *store) addLife(v string) (int, error) {
	for n := 1; n <= 6; n++ {
		k := saveKey
		if n > 1 {
			k += fmt.Sprintf(".s%d", n)
		}
		s.mu.Lock()
		_, taken := s.keys[k]
		s.mu.Unlock()
		if !taken {
			return n, s.set(k, &v, 0)
		}
	}
	return 0, nil
}

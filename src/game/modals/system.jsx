/* modals/system */
import { FRONT } from "../next/nav.js";
import { early } from "../core/oldwords.js";
import { askReport } from "../core/now.js";
import { LEVELS, setSound, sound, soundLevel } from "../ui/sounds.js";
import { called, waits } from "../systems/falkor.js";
import { ask } from "../systems/registry.js";
import { PAPERS } from "../next/papers.js";
import React from "react";
import { smithStock } from "../systems/spoils.js";
import { Piece } from "./armory.jsx";
import { SERIF, T, THEMES, onGold } from "../core/theme.js";
import { BEASTS } from "../data/villages.js";
import { bondArts } from "../data/beastBond.js";
import { ADVANCED, JUTSU, MOVES, NATURES, NC } from "../data/jutsu.js";
import { SHOP } from "../data/training.js";
import { eraOf, rankLabel } from "../data/shinobi.js";
import { situationOf } from "../world/memory.js";
import { HUB_GROUP, destsOf, warLeadOf } from "../life/destinations.js";
import { SIM_MODES, simMode } from "../world/minds.js";
import { addTitle, villageExists } from "../world/kagelines.js";
import { V11_HUBS } from "../world/news.js";
import { claimBeast, syncBeasts } from "../world/incidents.js";
import { CHANGELOG } from "../data/changelog.js";
import { SUMMONS, WANDERING } from "../data/lore.js";
import { learnGates } from "../systems/gates.js";
import { P, RANKS, STAT_KEYS, cl, learn, makeTeam, money, pick } from "../core/helpers.js";

import { eyeCheatNext } from "../powers/eyes.js";
import { folkVillageName } from "../life/folk.js";
import { Bar, EraArt, Icon, VillageArt } from "../ui/art.jsx";
import { Choice, Btn, Modal, Row, Lbl } from "../ui/pieces.jsx";
import { clearSave } from "../core/save.js";
import { Switch, TipOptions } from "../ui/tips.jsx";
import { TERMS } from "../data/terms.js";
import { BattleOptions } from "./loadout.jsx";
import { DETAILS, GROUPS } from "../data/changes.js";
import { PATCHES } from "../data/patches.js";
import { playOn, setPlayOn } from "../systems/elders.js";
import { pics } from "../ui/decisionPic.jsx";

export function shopModal(game) {
  const { modal, accent, setModal, c, itemCount, buy } = game;
  return (modal === "shop" && (
    <Modal wide title="SHOP" accent={accent} onClose={() => setModal(null)}>
      <div className="flex justify-between items-center mb-3">
        <span style={{ color: T.gold }} className="font-bold">{money(c.ryo)}</span>
        <span style={{ color: T.dim }} className="text-xs">{itemCount ? "Carrying " + itemCount + " battle items" : "No battle items"}</span>
      </div>
      <div className="ar-acts" style={{ marginBottom: 12 }}><button className="ar-b" onClick={() => setModal("armory")} style={{ background: T.panel2, border: "1px solid " + accent + "88", color: T.text }}>Armory</button></div>
      <div className="bt-lab" style={{ color: T.gold }}>The Smith, This Year</div>
      <div className="ar-list is-grid" style={{ marginBottom: 14 }}>{smithStock(c).map((it) => { const own = Object.values(c.gear).concat(c.bag || []).some((g) => g && g.id === it.id); return <Piece key={it.id} it={it} now={c.gear[it.slot] || null}><button className="ar-b" disabled={c.ryo < it.cost} onClick={() => buy(it)} style={{ background: T.panel2, border: "1px solid " + (c.ryo < it.cost ? T.line : T.gold + "88"), color: c.ryo < it.cost ? T.dim : T.text }}>Buy {money(it.cost)}</button>{own && <span style={{ color: T.dim }}>You have one.</span>}</Piece>; })}</div>
      {["gear", "item", "perk", "svc"].map((kind) => (
        <div key={kind} className="mb-3">
          <Lbl>{kind === "gear" ? "Always on the shelf" : kind === "perk" ? "Permanent Upgrades" : kind === "item" ? "Battle Items" : "Services"}</Lbl>
          <div className="sh-rows">{SHOP.filter((s) => s.kind === kind && (s.rank || 1) <= Math.max(c.rank, 1) + 1).map((it) => {
            const owned = (it.kind === "gear" && c.gear[it.slot] && c.gear[it.slot].id === it.id) || (it.kind === "perk" && c.perks.includes(it.perk));
            if (it.id === "scroll") return <Row key={it.id} label={it.n} sub={it.d} right="Browse" onClick={() => setModal("scrolls")} />;
            return <Row key={it.id} label={it.n} sub={it.d + (it.need && !c.jutsu.includes(it.need) ? ", you do not know it yet." : "")} right={owned ? "Owned" : money(it.cost)} onClick={() => buy(it)} disabled={owned || c.ryo < it.cost || ((it.id === "tutor" || it.id === "retreat") && c.actions < 1) || (it.need && !c.jutsu.includes(it.need))} />;
          })}</div>
        </div>
      ))}
    </Modal>
  ));
}

export function ownerModal(game) {
  const { modal, setModal, cheat, c, V } = game;
  return (modal === "owner" && (
    <Modal wide title="◆ OWNER PANEL" accent={T.epic} onClose={() => setModal(null)}>
      <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-4">These are cheats. They give you things for nothing.</p>

      <Lbl>Toggles</Lbl>
      <div className="grid grid-cols-3 gap-2 mb-4">
        {[["god", "God mode", "Unkillable, never ages out"], ["infActions", "Infinite actions", "Never run out of turns"], ["oneShot", "One-hit kills", "Every hit deletes them"]].map(([k, n, d]) => (
          <button key={k} onClick={() => cheat((c) => { c.cheats[k] = !c.cheats[k]; if (k === "god" && c.cheats[k]) c.health = 100; })}
            style={{ background: c.cheats && c.cheats[k] ? T.epic : T.panel, color: c.cheats && c.cheats[k] ? onGold() : T.text, border: "1px solid " + (c.cheats && c.cheats[k] ? T.epic : T.line), borderRadius: "var(--rad, 8px)" }} className="px-2 py-2.5 text-left">
            <div className="text-xs font-bold">{n}</div>
            <div style={{ opacity: .7, fontSize: 12, lineHeight: 1.25 }}>{d}</div>
          </button>
        ))}
      </div>

      <Lbl>Instant</Lbl>
      <div className="grid grid-cols-2 gap-2 mb-4">
        <Btn onClick={() => cheat((c, L) => { STAT_KEYS.forEach(([k]) => (c.stats[k] = 100)); P(L, "Every stat maxed.", "e"); })}>Max all stats</Btn>
        <Btn onClick={() => cheat((c, L) => { c.ryo += 10000000; P(L, "+" + money(10000000), "e"); })}>+10,000,000 ryo</Btn>
        <Btn onClick={() => cheat((c) => { c.health = 100; c.actions = 99; })}>Full health + actions</Btn>
        <Btn onClick={() => cheat((c, L) => { c.standing = 100; c.infamy = 100; P(L, "Loved and feared at the same time.", "e"); })}>Max standing + infamy</Btn>
        <Btn onClick={() => cheat((c, L) => { Object.keys(MOVES).forEach((n) => { if (!c.jutsu.includes(n)) c.jutsu.push(n); }); P(L, "Every technique in the world, learned at once.", "e"); })}>Learn every jutsu</Btn>
        <Btn onClick={() => cheat((c, L) => { [...NATURES, ...ADVANCED].forEach((n) => { if (!c.natures.includes(n)) c.natures.push(n); }); P(L, "Every nature and every advanced release.", "e"); })}>All chakra natures</Btn>
        <Btn onClick={() => cheat((c, L) => { c.gear.weapon = SHOP.find((x) => x.id === "fan"); c.gear.armor = SHOP.find((x) => x.id === "mesh"); c.perks = ["weights", "manual"]; ["pill", "food", "smoke", "tag"].forEach((i) => (c.items[i] = 99)); P(L, "Best gear, all upgrades, 99 of every item.", "e"); })}>All gear + 99 items</Btn>
        <Btn onClick={() => cheat((c, L) => { if (!c.team) { makeTeam(c, L); } else { c.team.forEach((t) => (t.alive = true)); if (c.sensei) c.sensei.alive = true; c.team.forEach((t) => (t.rel = 100)); P(L, "Your squad is whole again.", "e"); } })}>Restore / grant squad</Btn>
      </div>

      <Lbl>Stats</Lbl>
      <div className="mb-4">
        {STAT_KEYS.map(([k, l]) => (
          <div key={k} data-stat={k} className="flex items-center gap-2 mb-1.5">
            <span style={{ color: T.dim, width: 72 }} className="text-xs">{l}</span>
            <div className="flex-1"><Bar v={c.stats[k]} max={100} col={T.epic} h={5} /></div>
            <b style={{ width: 26 }} className="text-xs text-right">{c.stats[k]}</b>
            {[["-10", -10], ["+10", 10]].map(([lb, d]) => (
              <button key={lb} onClick={() => cheat((c) => { c.stats[k] = cl(c.stats[k] + d); })} style={{ background: T.panel, border: "1px solid " + T.line, color: T.soft, borderRadius: 6, fontSize: 12 }} className="px-2 py-1 font-bold">{lb}</button>
            ))}
          </div>
        ))}
      </div>

      <Lbl>Rank</Lbl>
      <div className="flex flex-wrap gap-2 mb-4">
        {(eraOf(c).ranks || RANKS).map((r, i) => (
          <button key={r} onClick={() => cheat((c, L) => { c.rank = i; c.rankName = i === 6 ? (eraOf(c).kage || V.kage) : rankLabel(c, i); if (i === 6) { addTitle(c, V.kage); c.standing = 100; } P(L, "Rank set: " + (i === 6 ? (eraOf(c).kage || V.kage) : rankLabel(c, i)) + ".", "e"); })}
            style={{ background: c.rank === i ? T.epic : T.panel, color: c.rank === i ? onGold() : T.soft, border: "1px solid " + T.line, borderRadius: 99 }} className="px-3 py-1.5 text-xs font-semibold">{rankLabel(c, i)}</button>
        ))}
        <button onClick={() => cheat((c, L) => { c.rogue = !c.rogue; c.rankName = c.rogue ? "Missing-nin" : rankLabel(c, c.rank); c.bingo = c.rogue ? "S" : null; P(L, c.rogue ? "Headband slashed." : "Welcomed back.", "e"); })} style={{ background: T.panel, color: T.blood, border: "1px solid " + T.blood + "66", borderRadius: 99 }} className="px-3 py-1.5 text-xs font-semibold">Toggle rogue</button>
      </div>

      <Lbl>Tailed Beasts</Lbl>
      <div className="flex flex-wrap gap-2 mb-2">
        {BEASTS.map((b) => (
          <button key={b.id} onClick={() => cheat((c, L) => {
            c.beast = { id: b.id, name: b.name, tails: b.tails, nat: b.nat, stage: 4, rel: 100, named: true };
            claimBeast(c, b.id);
            bondArts(b).forEach((j) => learn(c, L, j));
            if (!c.natures.includes(b.nat) && NC[b.nat]) c.natures.push(b.nat);
            P(L, b.name + " is yours, at perfect synchronisation.", "e");
          })} style={{ background: c.beast && c.beast.id === b.id ? T.epic : T.panel, color: c.beast && c.beast.id === b.id ? onGold() : T.soft, border: "1px solid " + T.line, borderRadius: 99 }} className="px-3 py-1.5 text-xs font-semibold">{b.tails}· {b.name}</button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2 mb-4">
        <Btn onClick={() => cheat((c, L) => {
          c.beastsSealed = BEASTS.map((b) => b.name);
          const k = BEASTS[8];
          c.beast = { id: k.id, name: k.name, tails: k.tails, nat: k.nat, stage: 4, rel: 100, named: true };
          syncBeasts(c);
          BEASTS.forEach((b) => b.j.forEach((j) => learn(c, L, j)));
          bondArts(k).forEach((j) => learn(c, L, j));
          c.sixPaths = true; addTitle(c, "Six Paths", "Ten-Tails Jinchuriki");
          ["Six Paths Sage Mode", "Truth-Seeking Orbs", "Six Paths: Tailed Beast Rasenshuriken"].forEach((j) => learn(c, L, j));
          P(L, "All nine beasts answer to you. The Six Paths markings spread across your body.", "e");
        })}>Seal all nine + Six Paths</Btn>
        <Btn onClick={() => cheat((c, L) => { if (c.beast) { c.beast.stage = 4; c.beast.rel = 100; c.beast.named = true; bondArts(BEASTS.find((x) => x.id === c.beast.id)).forEach((j) => learn(c, L, j)); P(L, "Perfect synchronisation reached.", "e"); } })}>Max beast bond</Btn>
      </div>

      <Lbl>Modes & Awakenings</Lbl>
      <div className="grid grid-cols-2 gap-2 mb-4">
        <Btn onClick={() => cheat((c, L) => { c.sage = true; c.sageType = "Toad Sage Mode"; if (!c.summon) c.summon = SUMMONS[0]; ["Sage Mode", "Toad Sage Mode"].forEach((j) => learn(c, L, j)); P(L, "Sage Mode unlocked.", "e"); })}>Sage Mode</Btn>
        <Btn onClick={() => cheat((c, L) => { c.sage = true; c.sixPaths = true; c.sageType = "Six Paths Sage Mode"; ["Six Paths Sage Mode", "Truth-Seeking Orbs"].forEach((j) => learn(c, L, j)); addTitle(c, "Six Paths"); P(L, "Six Paths Sage Mode unlocked.", "e"); })}>Six Paths Sage Mode</Btn>
        <Btn onClick={() => cheat((c, L) => { ["Baryon Mode", "Baryon Mode: Adamantine Fist"].forEach((j) => learn(c, L, j)); addTitle(c, "Baryon Mode"); P(L, "Baryon Mode. Burning your own life as fuel.", "e"); })}>Baryon Mode</Btn>
        <Btn onClick={() => cheat((c, L) => { ["Tailed Beast Mode", "Tailed Beast Bomb", "Kurama Chakra Mode", "Chakra Mode", "Chakra Arms"].forEach((j) => learn(c, L, j)); P(L, "Full Tailed Beast Mode unlocked.", "e"); })}>Tailed Beast Mode</Btn>
        <Btn onClick={() => cheat((c, L) => eyeCheatNext(c, L))}>Sharingan: next stage</Btn>
        <Btn onClick={() => cheat((c, L) => { c.kg = "Sharingan"; c.eye = { t: "Sharingan", lv: 3, mangekyo: true, eternal: true, rinnegan: true, blind: 0 }; ["Copy Wheel Eye", "Amaterasu", "Tsukuyomi", "Susanoo", "Perfect Susanoo", "Susanoo: Yasaka Beads", "Almighty Push", "Universal Pull", "Chibaku Tensei", "Preta Path Absorption", "Outer Path: Rinne Rebirth"].forEach((j) => learn(c, L, j)); addTitle(c, "Rinnegan"); P(L, "Sharingan to Eternal Mangekyo to Rinnegan, all at once.", "e"); })}>Rinnegan (full line)</Btn>
        <Btn onClick={() => cheat((c, L) => { c.kg = "Byakugan"; c.eye = { t: "Byakugan", lv: 1, mangekyo: false, eternal: false, tenseigan: true, blind: 0 }; ["Gentle Fist", "Eight Trigrams Palm Rotation", "Eight Trigrams Sixty-Four Palms", "Eight Trigrams Vacuum Palm", "Tenseigan Chakra Mode", "Truth-Seeking Orbs"].forEach((j) => learn(c, L, j)); addTitle(c, "Tenseigan"); P(L, "Byakugan awakened and turned. Tenseigan.", "e"); })}>Byakugan → Tenseigan</Btn>
        <Btn onClick={() => cheat((c, L) => { delete c.gatesShut; learnGates(c, L, 7); learn(c, L, "Night Guy"); P(L, "You can open seven Gates, and the eighth one in a fight.", "e"); })}>All Eight Gates</Btn>
        <Btn onClick={() => cheat((c, L) => { c.curse = 2; learn(c, L, "Curse Mark: Second State"); P(L, "Curse Mark, second state.", "e"); })}>Curse Mark II</Btn>
        <Btn onClick={() => cheat((c, L) => { c.kg = "Wood Release"; if (!c.natures.includes("Wood Release")) c.natures.push("Wood Release"); (JUTSU["Wood Release"] || []).forEach(([j]) => learn(c, L, j)); P(L, "Wood Release awakened.", "e"); })}>Wood Release</Btn>
        <Btn onClick={() => cheat((c, L) => { c.summon = pick(SUMMONS); learn(c, L, "Summoning: Great Beast"); P(L, "Signed with the " + c.summon + ".", "e"); })}>Reroll summon contract</Btn>
      </div>

      <Lbl>World</Lbl>
      <div className="grid grid-cols-2 gap-2">
        <Btn onClick={() => cheat((c, L) => { c.coalition = WANDERING.slice(0, 3); c.ryo += 300000; c.camp = { spot: "tea", land: "Land of Tea", y: c.year, w: { wall: 3, homes: 3, school: 3 } }; P(L, "Three clans are with you, and their camp is finished. You can found a village under Allegiance.", "e"); })}>Prep own village</Btn>
        <Btn onClick={() => cheat((c, L) => { c.age = Math.max(0, c.age - 5); P(L, "Five years given back.", "e"); })}>Age −5 years</Btn>
        <Btn onClick={() => cheat((c, L) => { c.rogue = true; ask("akaJoin", c, L); c.infamy = 100; c.bingo = "S"; })}>Join Akatsuki</Btn>
        <Btn onClick={() => cheat((c, L) => { c.kills = 0; c.infamy = 0; c.bingo = null; c.rogue = false; c.standing = 100; P(L, "Record wiped clean.", "e"); })}>Wipe criminal record</Btn>
      </div>
    </Modal>
  ));
}

export function lookModal(game) {
  return game.modal === "look" ? <Options game={game} /> : null;
}
const OPT_TABS = [["play", "Gameplay"], ["display", "Display"], ["access", "Accessibility"]];
function Options({ game }) {
  const { accent, setModal, themeId, ripple, setThemeId, ui, setUi, layout, setLayout, bgMode, setBgMode, city, setCityLook, c, traitFade, setTraitFade, warnAttack, setWarnAttack, motion, setMotion, cinema, setCinema, engineFailed, engineMode, setEngineFailed, setEngineMode, touchFx, setTouchFx, v12Act, textSize, setTextSize, startAge, setStartAge, sealMode, setSealMode, sealFull, setSealFull } = game;
  const [tab, setTab] = React.useState("play"), [, redraw] = React.useState(0);
  return (
    <Modal wide title="OPTIONS" accent={accent} onClose={() => setModal(null)}>
      <div className="ar-tabs ch-parts" role="tablist" aria-label="Options">{OPT_TABS.map(([k, n]) => <button key={k} role="tab" data-opt-tab={k} aria-selected={tab === k} onClick={() => setTab(k)} style={{ color: tab === k ? T.text : T.soft, background: tab === k ? accent + "2e" : "transparent", border: "1px solid " + (tab === k ? accent : T.line) }}>{n}</button>)}</div>
      {tab === "play" && <>
      <Lbl>Hints and Labels</Lbl>
      <TipOptions /><div className="ts-l" style={{ marginTop: 8 }}><Switch id="front" on={!!game.next} n="New Look" d="The game as sheets of paper on the picture of your village. Made for a large screen. Turn it off, and everything is where it was before." set={game.setNext} /></div>
      <div className="ch-acts"><button className="ch-b" data-do="open-tour" onClick={() => setModal("tour")} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.text }}>Tutorial</button><button className="ch-b" onClick={() => setModal("guide")} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.text }}>Guide</button></div>
      <Lbl>Start new lives at</Lbl>
      {[["0", "Birth", "The first four years pass one moment at a time."], ["4", "Age 4", "The first years are answered for you and written into your Personal History. You start by choosing a temperament."]].map(([id, n2, d2]) => <Choice key={id} label={n2} sub={d2} on={startAge === id} onClick={() => setStartAge(id)} />)}
      <Lbl>Opening Scene</Lbl>
      <div data-set="opening">{[[true, "On", "A new game begins with a short film about your village and how people live there."], [false, "Off", "A new game begins right away."]].map(([on, n2, d2]) => <Choice key={n2} label={n2} sub={d2} on={game.opening === on} onClick={() => game.setOpening(on)} />)}</div>
      <Lbl>Training</Lbl>
      <div data-set="minis">{[[true, "With mini-games", "A training is a short game of three rounds, half a minute at most. The better it goes, the more you learn."], [false, "Without", "You learn the usual amount, and your Destiny changes it a little."]].map(([on, n2, d2]) => <Choice key={n2} label={n2} sub={d2} on={(game.minis !== false) === on} onClick={() => game.setMinis(on)} />)}</div>
      <Lbl>Playing on as your heir</Lbl>
      <div data-set="playon">{[["off", "At the end", "You choose who comes next when a life is over."], ["on", "From 45 on", "You can become an elder of the family and go on as one of your children. You find it under Relationships."]].map(([id, n2, d2]) => <Choice key={id} label={n2} sub={d2} on={(playOn() || "off") === id} onClick={() => { setPlayOn(id); redraw((q) => q + 1); }} />)}</div>
      {c && <BattleOptions game={game} />}
      <Lbl>Hand Seals</Lbl>
      <div className="sl-optgrid" data-set="seals">
        {[["auto", "Automatic", "Your character forms the seals, as well as their skill and practice allow."], ["hand", "By hand", "You form the seals yourself. Twice in every fight, you get something extra for forming all of them right. A mistake never makes the technique weaker."]].map(([id, n2, d2]) => <Choice key={id} label={n2} sub={d2} on={sealMode === id} onClick={() => setSealMode(id)} />)}
        {sealMode === "hand" && <Choice label={"Every seal: " + (sealFull ? "on" : "off")} sub="If this is off, the seals that they know by heart are filled in for you, and a practiced technique takes one or two presses." on={sealFull} onClick={() => setSealFull(!sealFull)} />}
      </div>
      <Lbl>Before you attack somebody</Lbl>
      {[[true, "Warn me", "You are asked first when the person is not a rogue and there is no war, because it can spoil things between two villages or start a war."], [false, "Do not ask", "The fight begins at once. What comes of it is the same."]].map(([v, n2, d2]) => <Choice key={n2} label={n2} sub={d2} on={warnAttack === v} onClick={() => setWarnAttack(v)} />)}
      <Lbl>How Traits Change</Lbl>
      {[[true, "Traits can fade", "Gifts rust if you do not use them, and flaws can get worse. As the game is meant to be played."], [false, "Traits only improve", "Gifts keep, and flaws never get worse. They can still be overcome."]].map(([v, n2, d2]) => <Choice key={n2} label={n2} sub={d2} on={traitFade === v} onClick={() => setTraitFade(v)} />)}
      {c && <><Lbl c={accent}>World Simulation</Lbl>
      <div style={{ color: T.dim, fontSize: 12, marginBottom: 8, lineHeight: 1.5 }}>
        How closely this world follows the series. It also counts for your heirs, and you can change it at any time.
      </div>
      {SIM_MODES.map(([k, n, d]) => (
        <Choice key={k} label={n} sub={d} on={simMode(c) === k} onClick={() => v12Act("sim", k)} />
      ))}
      {!c.canonId && <div data-story-set><Lbl>People of the story</Lbl>
      <p style={{ color: T.dim, fontSize: 13.5, lineHeight: 1.5 }} className="mb-2">Whoever you have met, or whoever leads a village now, stays until they die.</p>{[[0, "Everybody", "Naruto, Sasuke, the Sannin and all the others are born, live and die in their years, and their part of the story can happen."], [2, "Only the Kage", "The great villages have the same leaders as in the story, in the same years. Everybody else is made up."], [1, "Nobody", "Nobody new from the story appears, and new leaders are made up as well."]].map(([v, n2, d2]) => <Choice key={n2} label={n2} sub={d2} on={(c.noStory || 0) === v} onClick={() => v12Act("story", v)} />)}</div>}
      </>}
      {c && <><Lbl c={T.blood}>Start Over</Lbl>
      <div style={{ color: T.dim, fontSize: 12, marginBottom: 8, lineHeight: 1.5 }}>
        Every action in this game saves on its own. Close the tab and {c.name} will be exactly where you left them. To start another life and keep this one, go to the main menu. This erases the one you are in, and it cannot be undone.
      </div>
      <Row sure={"This deletes " + c.name + " for good."} label="Start a Brand New Life" sub="Deletes this save completely and takes you back to character creation." right="Delete"
        onClick={() => { clearSave(); game.dropLife(); game.toTitle(); }} tone={T.bad} /></>}
      </>}
      {tab === "display" && <>
      <Lbl>Pictures of decisions</Lbl>
      <div data-set="pics">{[["all", "Decisions and missions", "They show where you are and who is there, in the colors and clothes of the country. A letter or a thought has none."], ["big", "Only large events", "Exams, courts, festivals of the Genin years, and nothing else."], ["none", "None", "Only text."]].map(([id, n2, d2]) => <Choice key={id} label={n2} sub={d2} on={pics.get() === id} onClick={() => { pics.set(id); redraw((q) => q + 1); }} />)}</div>
      <Lbl>Theme</Lbl>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
        {THEMES.map((th) => {
          const on = themeId === th.id;
          return (
            <button key={th.id} onClick={(e) => { ripple(e); setThemeId(th.id); }}
              className="sl-card3 text-left p-3"
              style={{ borderRadius: "var(--rad, 13px)", cursor: "pointer", color: th.p.gold,
                background: on ? th.p.panel2 : th.p.panel,
                border: "1px solid " + (on ? th.p.gold : th.p.line),
                boxShadow: on ? "0 0 22px " + th.p.gold + "33" : "none" }}>
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold" style={{ color: th.p.text }}>{th.n}</span>
                <span className="flex gap-1">
                  {[th.p.gold, th.p.blood, th.p.good, th.p.epic, th.p.ck].map((col, i) => (
                    <span key={i} style={{ width: 11, height: 11, borderRadius: 3, background: col, border: "1px solid " + th.p.line }} />
                  ))}
                </span>
              </div>
              <div style={{ color: th.p.dim, fontSize: 12, lineHeight: 1.35, marginTop: 3 }}>{th.d}</div>
              {on && <div style={{ color: th.p.gold, fontSize: 12, marginTop: 5, fontWeight: 800 }}>In Use</div>}
            </button>
          );
        })}
      </div>
      <Lbl>Background</Lbl>
      {[["village", "Your village", "The place you live, drawn behind everything."],
        ["era", "The age you are in", "Scenery from the era you were born into."],
        ["none", "Nothing", "Flat colors. This is the fastest style, and the easiest to read on a small screen."]].map(([id, n2, d2]) => (
        <Choice key={id} label={n2} sub={d2} on={bgMode === id} onClick={() => setBgMode(id)} />
      ))}
      {c && villageExists(c, c.village) && bgMode !== "none" && (
        <div style={{ borderRadius: "var(--rad, 12px)", overflow: "hidden", marginTop: 10, border: "1px solid " + T.line }}>
          {bgMode === "village" ? <VillageArt vid={c.village} c={c} height={150} /> : <EraArt era={c.era} height={150} />}
        </div>
      )}
      <Lbl>The New Era</Lbl>
      {[[true, "Villages become cities", "From 1002 on they grow every year: towers, shops, streets and a railway."], [false, "Villages stay as they were", "They keep the look of the years before. Only the pictures are different, and not what happens."]].map(([on, n2, d2]) => <Choice key={n2} label={n2} sub={d2} on={city === on} onClick={() => setCityLook(on)} />)}
      <Lbl>Sound</Lbl>
      <SoundChoice />{ask("musicChoice", Choice, Lbl)}
      <Lbl>Interface</Lbl>
      <div style={{ color: T.dim, fontSize: 12, marginBottom: 8, lineHeight: 1.5 }}>
        How the pages are arranged. The Character page is the same in all three.
      </div>
      {[["life", "A Life Worth Living", "Five pages: Home, Explore, Character, World and Chronicle. Recommended."],
        ["dossier", "The Dossier", "The original: a header with your numbers, large tiles and side columns."],
        ["scroll", "The Scroll", "One column. Every action is a small seal, and your life is written below."]].map(([id, n2, d2]) => (
        <Choice key={id} label={n2} sub={d2} on={ui === id} onClick={() => setUi(id)} />
      ))}
      {ui === "dossier" && <>
      <Lbl>Dossier Layout</Lbl>
      {[["stacked", "Stacked", "One wide column in the middle with big tiles, and everything else below. It has the most space."],
        ["classic", "Classic", "Body and record on the left, your life in the middle, the newspaper on the right, with large tiles."],
        ["columns", "Three columns", "The same three columns, a little narrower. The left one and the right one stay in place when you scroll."],
        ["dense", "Dense", "Smaller tiles and shorter lists, with about half as much scrolling."],
        ["fit", "Fit the screen", "The page never scrolls. Each of the three columns scrolls on its own inside one screen height."],
        ["focus", "Just the life", "One centerd column with the feed and your actions. The paper and the record live in the top bar."],
        ["wide", "Full width", "Use the whole monitor rather than a centerd strip."]].map(([id, n2, d2]) => (
        <Choice key={id} label={n2} sub={d2} on={layout === id} onClick={() => setLayout(id)} />
      ))}
      </>}
      <Lbl c={T.epic}>Cinema Mode</Lbl>
      <div style={{ color: T.dim, fontSize: 12, marginBottom: 8, lineHeight: 1.5 }}>
        Fights begin with a short scene, and buttons and windows move in 3D.
        {motion === "reduced" && <span style={{ color: T.bad }}> Needs full motion, under Accessibility. Reduced motion overrides it.</span>}
      </div>
      {[["off", "Normal", "The usual amount of motion."],
        ["max", "Cinema Mode", "Buttons and cards in 3D, a scene with a turning ring before every fight, and windows that open in 3D instead of sliding up."]].map(([id, n2, d2]) => (
        <Choice key={id} label={n2} sub={d2} on={cinema === id} onClick={() => setCinema(id)} />
      ))}
      <Lbl c={T.ck}>Chakra Engine</Lbl>
      <div style={{ color: T.dim, fontSize: 12, marginBottom: 8, lineHeight: 1.5 }}>
        Draws a moving field of chakra behind the game on your graphics card, in place of the painted background.
        {motion === "reduced" && <span style={{ color: T.bad }}> Needs full motion, under Accessibility. Reduced motion switches it off.</span>}
        {engineFailed && <span style={{ color: T.bad }}> This browser cannot show the moving background, so you see the painted one.</span>}
      </div>
      {[["off", "Painted", "The hand-drawn village and era backdrops. No graphics card required."],
        ["on", "The Chakra Engine", "A moving field of chakra that your graphics card draws. It reacts when you press something, when somebody is hit and when a year ends."]].map(([id, n2, d2]) => (
        <Choice key={id} label={n2} sub={d2} on={engineMode === id} onClick={() => { setEngineFailed(false); setEngineMode(id); }} />
      ))}
      <Lbl>Press Effects</Lbl>
      <div style={{ color: T.dim, fontSize: 12, marginBottom: 8, lineHeight: 1.5 }}>
        What a press leaves on the screen. Needs the Chakra Engine.
        {engineMode !== "on" && <span style={{ color: T.bad }}> The Chakra Engine is off.</span>}
      </div>
      {[["subtle", "Subtle", "A small ring of light where you press, and a fine trail when you drag. This is the normal setting."],
        ["full", "Full", "Twice as large and twice as bright."],
        ["off", "Off", "Nothing appears where you press. The moving background stays."]].map(([id, n2, d2]) => (
        <Choice key={id} label={n2} sub={d2} on={touchFx === id} onClick={() => setTouchFx(id)} />
      ))}
      </>}
      {tab === "access" && <>
      <Lbl>Text Size</Lbl>
      {[["1", "Normal", "Nothing is smaller than 12 pixels."], ["1.13", "Large", "Everything about an eighth larger."], ["1.27", "Largest", "Everything about a quarter larger."]].map(([id, n2, d2]) => <Choice key={id} label={n2} sub={d2} on={textSize === id} onClick={() => setTextSize(id)} />)}
      <Lbl>Paper</Lbl>
      {game.dress === "night" && <div style={{ color: T.dim, fontSize: 13, marginBottom: 8 }}>You see it by day. At night the paper is always dark.</div>}
      {Object.entries(PAPERS).map(([id, q]) => <Choice key={id} label={q.n} sub={q.d} on={game.paper === id} onClick={() => game.setPaper(id)} />)}
      <Lbl>Motion</Lbl>
      {[["full", "Full motion", "All animations: clouds and rain over the village, the scene when you are born, and effects in a battle."],
        ["reduced", "Reduced motion", "Backgrounds do not move, and scenes appear at once. You still see what happens in a battle, with less motion. Cutscenes show how they end, without music."]].map(([id, n2, d2]) => (
        <Choice key={id} label={n2} sub={d2} on={motion === id} onClick={() => setMotion(id)} />
      ))}
      <Lbl>Contrast</Lbl>
      <Choice label="High Contrast" sub="Black background, white text, brighter edges. It is a theme, so it is under Display as well." on={themeId === "high"} onClick={() => setThemeId("high")} />
      <p style={{ color: T.soft, fontSize: 13, lineHeight: 1.5 }} className="mt-4">Everything works from a keyboard: Tab moves, Enter presses, Esc closes a window, and the arrow keys move between tabs. Anything explained on hover is also explained when you reach it with Tab, or press and hold.</p>
      </>}
    </Modal>
  );
}

/* how loud. Each choice plays itself, so that you hear what you have chosen */
function SoundChoice() { const [n, set] = React.useState(soundLevel()); return LEVELS.map((l, i) => <Choice key={l} label={l} sub={["No sounds at all.", "Very quiet.", "Soft sounds of paper and wood. A few things have their own: skills, money, doors, and a technique that grows.", "The same, for quiet speakers."][i]} on={n === i} onClick={() => { setSound(i); set(i); if (i) sound("learn"); }} />); }

/* the same history at two lengths. Simplified is data/patches.js and, before that, the first lines of each version */
export function changelogModal(game) { return game.modal === "changelog" ? <Changes game={game} /> : null; }
export function LongShort({ game }) { const { longNotes, setLongNotes } = game; return <div className="ar-tabs ch-parts" role="radiogroup" aria-label="How much detail">{[[false, "Simplified"], [true, "Detailed"]].map(([v, n]) => <button key={n} role="radio" data-notes={n.toLowerCase()} aria-checked={longNotes === v} onClick={() => setLongNotes(v)} style={{ color: longNotes === v ? T.text : T.soft, background: longNotes === v ? T.gold + "2e" : "transparent", border: "1px solid " + (longNotes === v ? T.gold : T.line) }}>{n}</button>)}</div>; }
export function Version({ v, long, first, accent, onSeven }) {
  const taps = React.useRef(0);
  const D = DETAILS[v.v], P2 = PATCHES.find((p) => p.v === v.v); const line = (x, j) => <li key={j} style={{ color: T.soft }}>{Array.isArray(x) ? <><b style={{ color: T.text }}>{x[0]}.</b> {x[1]}{x[2] ? <i style={{ color: T.gold }}> {x[2]}</i> : null}</> : x}</li>;
  return <section className="cl-v" data-version={v.v}><h2><span onClick={onSeven ? () => { taps.current += 1; if (taps.current >= 7) { taps.current = 0; onSeven(); } } : undefined} style={{ background: first ? accent : T.panel2, color: first ? onGold() : T.soft }}>{v.v}</span><b style={{ color: T.text }}>{v.n}</b></h2>
    {!long ? (P2 ? <><p style={{ color: T.soft }}>{P2.d}</p>{P2.look && <><h3 style={{ color: T.gold }}>Look out for</h3><ul>{P2.look.map(line)}</ul></>}</> : <ul>{v.items.slice(0, 4).map(line)}{v.items.length > 4 && <li style={{ color: T.dim }}>And {v.items.length - 4} more, under Detailed.</li>}</ul>)
      : D ? D.map(([t, l]) => <div key={t}><h3 style={{ color: T.gold }}>{t}</h3><ul>{l.map(line)}</ul></div>) : GROUPS[v.v] ? <><p style={{ color: T.soft }}>{GROUPS[v.v].why}</p>{["New", "Changed", "Fixed"].filter((k) => GROUPS[v.v][k]).map((k) => <div key={k}><h3 style={{ color: T.gold }}>{k}</h3><ul>{GROUPS[v.v][k].map((i) => line(v.items[i], i))}</ul></div>)}</> : <ul>{v.items.map(line)}</ul>}</section>;
}
/* the main menu opens it as well (screens/title.jsx) */
export function Changes({ game, onClose }) {
  const { accent, setModal, longNotes } = game; const [n, setN] = React.useState(8);
  return <Modal wide title="CHANGELOG" accent={accent} onClose={onClose || (() => setModal(null))}><LongShort game={game} />{CHANGELOG.slice(0, n).map((v, i) => <Version key={v.v} v={v} long={longNotes} first={i === 0} accent={accent} onSeven={i === 0 && !game.luck ? () => game.setLuck(1) : undefined} />)}{n < CHANGELOG.length && <button className="ch-b" onClick={() => setN(CHANGELOG.length)} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.text }}>Every older version ({CHANGELOG.length - n})</button>}</Modal>;
}

/* what happens when the Luck Dragon has flown past (ui/luck.jsx): somebody who is old enough meets him at once, anybody else later, and without a life he waits for the next one */
export function luckLands(game) { const c = game.c; game.setLuck(null); if (c && c.falkor) return; if (!c || c.alive === false || c.canonId || c.watching) { if (!c || !c.canonId) waits.set(); return; } let now = false; game.commit((x) => { now = called(x); }); if (now) game.setModal(null); }

/* other words for what one can do in a year */
const FIND_ACTS = { proving: "proving ground spar duel practice fight test", realm: "the clans", records: "the records", jutsu: "study jutsu learn technique teacher", mission: "missions money earn pay work job contracts desk", shop: "money buy medicine market sell price", bounty: "money earn wanted hunt criminals", bench: "craft forge make repair", students: "teach pupils teacher genin team", train: "practice exercise skills teacher", court: "law judge trial", prison: "cells prisoners" };
export function moreModal(game) {
  const { modal, setModal, setDest, ui, setUi, c, openWarRoom, acts, patrolUi, folkUi, setStrikeSel, setHub,
    setLandsTab, setChronTab, owner, accent, toTitle } = game;
  return (modal === "more" && (() => {
    const seen = new Set();
    const E = (key, l, s, on, extra) => { if (seen.has(key)) return null; seen.add(key); return { key, l, s, on, ...(extra || {}) }; };
    const fromA = (a) => (a ? E("act:" + a.id, a.label, a.sub, a.onClick, { dis: a.disabled, tone: a.tone, x: FIND_ACTS[a.id] }) : null);
    const go = (d) => () => { setModal(null); setDest(d); if (ui !== "life") setUi("life"); };
    /* every window under the name it has now. x: other words somebody might look for it by, old names among them */
    const ch = (tab) => () => setModal("char:" + tab); const adult = c.rank >= 2 || c.rogue;
    const groups = [
      ["CHARACTER", [
        E("c1", "Traits", "Your gifts, flaws and temperament", ch("overview"), { x: "what you are made of what kind of person personality" }),
        E("c2", "Your Nind\u014d", "Ninja Way, Outlook and Ambition", () => setModal("nindo"), { x: "ninja path way belief motto creed your way nindo philosophy" }),
        E("c3", "Skills and Breakthroughs", "Grades, limits, senses, masteries", ch("skills"), { x: "stats walls train masteries what you are made of natures" }),
        E("c4", "Battle Techniques", "What you bring to a fight, habits, equipment", ch("combat"), { x: "what you bring loadout combat battle mode difficulty habits signature armor weapon gear" }),
        E("c5", "Hidden Arts", "Bloodlines, beasts, forms, forbidden techniques", ch("arts"), { x: "special powers curse mark jinchuriki sage mode gates rituals kekkei genkai eyes sharingan byakugan rinnegan mangekyo bloodline" }),
        E("c6", "Career", "Rank, exams, duties, profession", ch("career"), { x: "ninja path promotion anbu jonin chunin patrol work job retirement after the headband" }),
        E("c7", "Lasting Injuries", (c.injuries || []).length ? c.injuries.length + " to look at" : "None at the moment", () => setModal("body"), { x: "body and work health wounds hospital treat" }),
        E("c8", "Titles and Record", "Missions, battles, titles and epithets", () => setModal("record"), { x: "profile" }),
        E("c9", "Appearance", "Hair, clothes and unlocks", () => setModal("mirror"), { x: "mirror looks cosmetics headband mask" }),
        E("c9c", "Your Room", "Furniture and decorations from every country", () => setModal("room"), { x: "furniture decorate house home rug lamp scroll" }),
        E("c9b", "Your Things", "Everything that you own, on one page", () => setModal("things"), { x: "inventory items bag scrolls heirlooms materials equipment" }),
        E("c10", "Armory", "Worn, bag, workbench, materials", () => setModal("armory"), { x: "gear equipment weapons armor blade" }),
      ]],
      ["FAMILY AND PEOPLE", [
        E("f0", "Find a Person", "Anybody you know or have heard of, living or dead", () => game.look({ all: 1 }), { x: "everybody people dead npc character sheet connections" }),
        E("f1", "People You Know", "Everyone, and how close you are", () => setModal("people"), { x: "friends squad team teammates sensei teacher rival" }),
        c.rank >= 2 || c.rogue ? E("party", "Who Goes With You", "Choose who fights beside you, and their techniques", () => setModal("party:home"), { x: "squad team companions allies loadout mission party formation", first: "squad team formation party" }) : null,
        c.age >= 6 ? E("peers", early(c, "Classmates"), "The other squads of your age, and your rivals", () => setModal("peers"), { x: "your year squads rivals nemeses peers classmates" }) : null,
        c.age >= 6 ? E("f2", "Family", "Marriage, children, the house, and favors", () => setModal("family"), { x: "spouse kids match favors people you can ask owe debts marry marriage wedding husband wife children" }) : null,
        c.age >= 6 ? E("trees", "Skill Trees", ((c.sp || {}).n ? c.sp.n + " skill points to spend. " : "") + "Your clan, the eight skills, releases and professions", () => setModal("trees"), { x: "your trees rings wheel skill tree points talents perks learn abilities steps genjutsu taijutsu ninjutsu" }) : null,
        E("f3", "Lineage", "Your family across the generations", () => { setChronTab("line"); setModal("chronicle"); }, { x: "your line ancestors family tree succession heir dynasty" }),
        E("f4", "Deeds of the Age", "What your family has done", () => { setChronTab("deeds"); setModal("chronicle"); }, { x: "achievements" }),
        E("hub:people", "Where You Stand", "Who is on your side, who is against you, and what they want", () => { setHub("people"); setModal("hub"); }, { x: "trust relationships grudges plans life plans trusts allies enemies" }),
        E("hub:life", "Family Feuds", "Who has sworn something against you", () => setModal("feuds"), { x: "your life feuds vendetta grudge clan" }),
        c.age >= 6 ? E("folk", c.rogue ? "The people you left behind" : "Walk through " + folkVillageName(c), "The people who live there", () => folkUi("open"), { x: "streets villagers" }) : null,
      ]],
      ["WHAT YOU CAN DO", [c.war ? E("warroom", c.war.name, "Your part in it, and the War Room", () => (warLeadOf(c) || c.rank < 2 ? openWarRoom() : setModal("war")), { tone: T.blood }) : null].concat(acts.filter((a) => a.grp !== "know" && !["path", "powers", "allegiance", "hostile", "armory"].includes(a.id)).map(fromA)).concat([
        E("scrolls", "Scroll Shop", "Buy the technique you want", () => setModal("scrolls"), { x: "scroll broker" + " mist fire water wind earth lightning genjutsu learn buy money" }),
        adult && !c.founded ? E("newhome", "A New Village", "Gather clans, build a camp, found a village", () => setModal("newhome"), { x: "found own village settle land snow camp clans" }) : null,
        adult ? E("allegiance", "Allegiance", "Move, defect, be pardoned, found a village", () => setModal("allegiance"), { x: "ninja path emigrate leave country rogue pardon defect missing nin change village move" }) : null,
        adult ? E("hostile", "Hostile Operations", "Strikes, invasions, coups", () => setModal("hostile"), { x: "ninja path strike assassinate terror raze march betrayal", tone: T.blood }) : null,
        c.broadcast && !c.broadcast.answered ? E("broadcast", "Happening now: " + c.broadcast.targetName, "Being broadcast live", () => setModal("broadcast"), { tone: T.blood }) : null,
      ])],
      ["WORLD AND HISTORY", acts.filter((a) => a.grp === "know" && !["myclan", "peers"].includes(a.id)).map(fromA).concat([
        E("news", "The Shinobi Times", c.news.length + " stories", () => setModal("news"), { x: "newspaper" }),
        E("board", "Ongoing Matters", situationOf(c).length + " of them, worst first", () => setModal("board"), { x: "everything ongoing needs attention" }),
        E("map", "World Map", "Villages, wars and people on one map", () => setModal("map")),
        E("lands", "Countries", "People, prices and unrest", () => { setLandsTab("lands"); setModal("lands"); }, { x: "the lands" }),
        E("orgs", "Organizations", "Doctrines, rivals and founders", () => { setLandsTab("orgs"); setModal("lands"); }),
      ]).concat(V11_HUBS.filter(([k]) => HUB_GROUP[k] === "world").map(([k, n]) => E("hub:" + k, n, HUB_SAY[k] || "", () => { setHub(k); setModal("hub"); }))).concat([
        E("chronicle", "The Shinobi Chronicle", (c.chron || []).length + " entries", () => { setChronTab("chron"); setModal("chronicle"); }),
        E("story", "World Timeline", "Years, generations and wars in this save", () => setModal("story"), { x: "the story of this save" }),
        E("history", "Personal History", "Every line of this life", () => setModal("history"), { x: "your whole life log" }),
        E("histories", "Histories", "The ages, the wars, the Kage and the clans", () => setModal("histories")),
        E("cases", "Investigations", (c.cases || []).filter((x) => !x.done).length + " open", () => setModal("cases"), { x: "cases persons of interest cold cases" }),
        E("hub:records", "Rumors and Secrets", "What people say, and what you know", () => { setHub("records"); setModal("hub"); }),
      ])],
      ["GAME", [
        E("guide", "Guide", "Every word the game uses, explained", () => setModal("guide"), { x: "help glossary what is" }),
        E("fighthelp", "How a Fight Works", "Turns, Composure, chakra, releases, and what your opponent plans", () => setModal("fighthelp"), { x: "combat battle rules help composure guard release" }),
        E("tour", "Tutorial", "Play any chapter of it again", () => setModal("tour"), { x: "help how to play" }),
        E("saves", "Lives and Saves", "Your other lives, and a copy of this one", () => setModal("saves")),
        E("report", "Report Something", "An error, a question, or an idea. The key F8 opens it anywhere", () => { setModal(null); askReport(); }, { x: "bug feedback error problem suggestion idea wrong broken github discord" }),
        E("look", "Options", "Gameplay, display and accessibility", () => setModal("look"), { x: "settings theme text size hints sound music volume night day motion" }),
        E("changelog", "Changelog", "Version " + CHANGELOG[0].v + ", " + CHANGELOG[0].n, () => setModal("changelog"), { x: "what has changed patch notes" }),
        owner ? E("owner", "Owner panel", "", () => setModal("owner"), { tone: T.epic }) : null,
      ]],
    ];
    /* what sits inside a page, found by the word for it. Shown only when somebody searches */
    const inside = [["Inner Mind", "What you are like, and how you can change it", "mind self personality character leanings kind cruel flaw meditation work on yourself", "mind"], ["Create a jutsu", "Under Training. Needs Chunin", "invent own technique make new", "train"], ["Break through a limit", "Under Character, Skills", "breakthrough wall skill grade cap", "char:skills"], ["Battle Techniques", "Which techniques you take into a fight", "loadout slots moves", "loadout"], ["Equipment", "What you wear and carry", "gear weapon armor armory", "armory"], ["Practice and trials", "Practice battles, trials and the Stair", "proving spar test", "proving"], ["Family", "Marriage, children and the house", "marry wife husband kid match", "family"], ["Your Ninja Way", "The promise you live by", "nindo creed vow", "nindo"], ["Traits", "What you are like", "gifts flaws temperament", "char:overview"], ["Clothes and hair", "How you look", "appearance outfit mirror colors", "mirror"], ["Sealing", "Tailed beasts and the ritual", "fuinjutsu jinchuriki beast seal", "char:arts"], ["Rank and promotion", "The next rank, and what it asks for", "exam jonin chunin kage career", "path"], ["Graduation and exams", "Under Career", "academy test chunin exams", "path"]].filter(([l]) => l !== "Create a jutsu" || c.rank >= 3 || c.rogue);
    groups.push(["INSIDE OTHER PAGES", inside.filter(([l]) => !groups.some(([, g]) => g.some((e) => e && e.l === l))).map(([l, s, x, m]) => E("in:" + l, l, s, () => setModal(m), { x, found: 1 }))]);
    return <MoreList game={game} groups={groups} go={go} />;
  })());
}
const HUB_SAY = { world: "Disasters, refugees and crises", politics: "Who holds which seat, and what each village wants", society: "Institutions, generations and unrest", power: "Who is strong, and why" };
const clean = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
function MoreList({ game, groups, go }) {
  const { accent, setModal, toTitle, c } = game; const [q, setQ] = React.useState(""); const w = clean(q).trim(); /* a word is found where one begins, so that "heir" does not find "their". Only if nothing begins with it, it may stand in the middle of one */ const part = (e) => !!w && w.split(/\s+/).every((x) => clean(e.l + " " + e.s + " " + (e.x || "")).includes(x)), starts = (e) => { const t = " " + clean(e.l + " " + e.s + " " + (e.x || "")).replace(/[^a-z0-9]+/g, " "); return w.split(/[^a-z0-9]+/).filter(Boolean).every((x) => t.includes(" " + x)); }, all0 = groups.flatMap((g) => g[1]).filter(Boolean), strict = !!w && all0.some(starts), hit = (e) => (!w ? !e.found : strict ? starts(e) : part(e));
  /* what is called that comes before what only mentions it */
  const score = (e) => { const l = clean(e.l); return !w ? 0 : l.startsWith(w) ? 3 : e.first && e.first.split(" ").includes(w) ? 2.5 : l.includes(w) ? 2 : (" " + clean(e.x) + " ").includes(" " + w + " ") ? 1.5 : clean(e.x).includes(w) ? 1 : 0; }; const top = (l) => Math.max(...l.map(score));
  let list = groups.map(([t, l]) => [t, l.filter(Boolean).filter(hit)]).filter(([, l]) => l.length); if (w) list = list.map(([t, l]) => [t, l.slice().sort((a, b) => score(b) - score(a))]).sort((a, b) => top(b[1]) - top(a[1])); const terms = w.length > 2 ? Object.entries(TERMS).filter(([, t]) => clean(t.n).includes(w)).slice(0, 3) : [];
  return (
    <Modal wide title={FRONT.on ? "FIND" : "MORE"} accent={accent} onClose={() => setModal(null)}>
      <label className="gd-q" style={{ color: T.soft, marginTop: 0 }}>Find anything by name<input value={q} data-more-find onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && list.length && w && !list[0][1][0].dis) list[0][1][0].on(); }} placeholder="Traits, injuries, options" style={{ background: T.panel2, color: T.text, border: "1px solid " + T.line }} /></label>
      {!w && <><button className="mm-b" data-do="title" onClick={toTitle} style={{ background: T.panel2, border: "1px solid " + T.gold + "88", color: T.text }}><span><b>Main menu</b><span style={{ color: T.soft }}>Your other lives, and a new one. This one is saved.</span></span></button>
      <div className="flex gap-1.5 mb-3 flex-wrap sl-more-dests" style={FRONT.on ? { display: "none" } : undefined}>{destsOf(c).map(([k, n, ic]) => <button key={k} onClick={go(k)} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.text, borderRadius: 99, display: "flex", alignItems: "center", gap: 6 }} className="px-3 py-1.5 text-xs font-semibold"><Icon name={ic} size={13} color={accent} />{n}</button>)}</div></>}
      {terms.map(([id, t]) => <div key={id} className="gd-t" style={{ border: "1px solid " + T.gold + "88", background: T.panel, marginBottom: 8 }}><b style={{ fontFamily: SERIF, color: T.text }}>{t.n}</b><p style={{ color: T.soft }}>{t.d}</p></div>)}
      {!list.length && !terms.length && <p style={{ color: T.soft }}>Nothing has that name. Try the Guide.</p>}
      {list.map(([t, l]) => <details key={t} className="mm-g sl-more-group" open={!!w || t === "CHARACTER" || t === "GAME"}><summary style={{ color: T.text }}>{t.charAt(0) + t.slice(1).toLowerCase()}<span style={{ color: T.dim }}>{l.length}</span></summary><div className="mm-l">{l.map((e) => <button key={e.key} data-more={e.key} disabled={!!e.dis} onClick={e.on} style={{ border: "1px solid " + (e.tone ? e.tone + "77" : T.line), background: T.panel, color: e.dis ? T.dim : T.text }}><b>{e.l}</b><span style={{ color: e.dis ? T.dim : T.soft }}>{e.s}</span></button>)}</div></details>)}
    </Modal>);
}

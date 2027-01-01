import { now } from "./game/core/now.js";
import { early, speakOf } from "./game/core/oldwords.js";
import "./game/ui/saying.js"; /* the pages speak the language of their age */
import { own } from "./game/core/leads.js";
import React, { useState, useRef, useEffect } from "react";
import { createChakraEngine, createDropLayer } from "./ChakraEngine.js";
/* the whole game, in load order */
import "./game/core/save.js";
import { ERA_SKIN, FS, SERIF, T, THEME, UI, applyTheme, setSkin } from "./game/core/theme.js";
import { ART } from "./game/data/art.js";
import { BEASTS, CLANS, CLAN_LORE, VILLAGES, clansIn, tailed } from "./game/data/villages.js";
import { SPECIALTIES } from "./game/data/jutsu.js";
import { NAMED, TT, eraOf } from "./game/data/shinobi.js";
import { namedVillage } from "./game/world/named.js";
import { orgNow } from "./game/world/figures.js";
import { AH } from "./game/world/calendar.js";
import { vaultInit } from "./game/law/vault.js";
import { ironCandidates, ironFix, ironInit, ironNations } from "./game/law/scales.js";
import { clearName, orgAct } from "./game/world/organizations.js";
import { famName, watchWorld } from "./game/world/consequences.js";
import { ROAD_ACTS } from "./game/life/road.js";
import { occDecide, warRoomInit } from "./game/war/warroom.js";
import { vName2 } from "./game/world/incidents.js";
import { SUMMONS } from "./game/data/lore.js";
import { openCase, pickCrime } from "./game/systems/cases.js";
import { P, cl, clone, familyName, givenName, money, newChar, ownLog, pick, power, roll, rr } from "./game/core/helpers.js";
import { HAND_SEALS, canonSeals } from "./game/battle/engine.jsx";
import { beastWhere, eyeChoose, strongestAlive, totaForge, vNameOf, wayChoose, wayFinish, wayReady } from "./game/powers/eyes.js";
import { breakWay, holds, takeWay } from "./game/systems/nindo.js";
import { madaraTick } from "./game/story/madara.js";
import { bountyTick } from "./game/powers/arts.js";
import { hitOpener, hitStart } from "./game/adventure/strikes.js";
import { ROLL_RANKS } from "./game/world/court.js";
import { Icon, Mark, ON, SEAL_KEYS } from "./game/ui/art.jsx";
import { EyeAwakening, MadaraScene, TsukuyomiScene } from "./game/ui/scenes.jsx";
import { Modal, PageSaid, Row, useRipple, tellWindow } from "./game/ui/pieces.jsx";
import { TellerView } from "./game/ui/tellerView.jsx";
import * as TitleS from "./game/screens/title.jsx";
import { INITIAL_PREFS, INITIAL_SAVE, clearSave, inLife, setInLife, slotNow, onSaveTrouble, useSlot, writePrefs, writeSave } from "./game/core/save.js";
import { tidy } from "./game/core/text.js";
import "./game/systems/index.js";
import "./game/addons.js";
import { NextNav } from "./game/next/sheet.jsx";
import { SKINS, follow, named, setFront, themeOf } from "./game/next/nav.js";
import { PAPER, PAPERS, usePaper } from "./game/next/papers.js";
import { NextHints } from "./game/next/hints.jsx";
import { chuninAge, ownGradAge } from "./game/systems/gradlaw.js";
import { beginExam } from "./game/systems/chuninExam.js";
import { beginTrial, trialFor } from "./game/systems/trials.js";
import * as SceneS from "./game/modals/scene.jsx";
import * as CutsS from "./game/modals/cuts.jsx";
import * as HuntS from "./game/modals/hunt.jsx";
import { isWoman } from "./game/data/looks.js";
import { lvlOf } from "./game/world/calendar.js";
import { startHunt } from "./game/systems/hunt.js";
import * as ChuninS from "./game/modals/chunin.jsx";
import * as TrialS from "./game/modals/trial.jsx";
import { HintLayer } from "./game/ui/hints.jsx";
import { NameLayer } from "./game/ui/nameLayer.jsx";
import { NewStyles } from "./game/ui/styles.jsx";
import * as SavesS from "./game/modals/saves.jsx";
import * as LifecycleA from "./game/actions/lifecycle.js";
import * as TrainingA from "./game/actions/training.js";
import * as WarA from "./game/actions/war.js";
import * as VillageA from "./game/actions/village.js";
import * as ClansA from "./game/actions/clans.js";
import * as PeopleA from "./game/actions/people.js";
import * as RogueA from "./game/actions/rogue.js";
import * as LawA from "./game/actions/law.js";
import * as WorldA from "./game/actions/world.jsx";
import * as MissionsA from "./game/actions/missions.js";
import { ITEMS } from "./game/data/items.js";
import { commandShare } from "./game/systems/commands.js";
import * as RegisterS from "./game/modals/register.jsx";
import * as ThingsS from "./game/modals/things.jsx";
import { roomModal } from "./game/modals/room.jsx";
import * as ArmoryS from "./game/modals/armory.jsx";
import * as ProvingS from "./game/modals/proving.jsx";
import * as FightHelpS from "./game/modals/fightHelp.jsx";
import { hunterModal } from "./game/modals/hunter.jsx";
import { headOdds, postBar } from "./game/systems/hunters.js";
import { canMask } from "./game/systems/mask.js";
import { mayTake } from "./game/systems/offices.js";
import { startOp } from "./game/systems/ops.js";
import * as InspectS from "./game/modals/inspect.jsx";
import * as AffairS from "./game/modals/affair.jsx";
import * as LoadoutS from "./game/modals/loadout.jsx";
import * as CharacterS from "./game/screens/character.jsx";
import * as WaysS from "./game/modals/ways.jsx";
import * as TourS from "./game/ui/tour.jsx";
import * as LeadS from "./game/ui/suggested.jsx";
import * as PartyS from "./game/modals/party.jsx";
import * as TreesS from "./game/modals/trees.jsx";
import * as MindS from "./game/modals/mind.jsx";
import * as LandsS from "./game/modals/lands.jsx";
import * as BingoS from "./game/modals/bingo.jsx";
import { blowOf } from "./game/world/book.js";
import * as PeersS from "./game/modals/peers.jsx";
import * as MindSys from "./game/systems/mind.js";
import * as DiscoverS from "./game/modals/discover.jsx";
import * as ContractS from "./game/modals/contract.jsx";
import * as CultureS from "./game/modals/culture.jsx";
import * as SquadS from "./game/modals/squad.jsx";
import * as FeudsS from "./game/modals/feuds.jsx";
import * as MirrorS from "./game/modals/mirror.jsx";
import { theirLookModal } from "./game/modals/theirLook.jsx";
import { wearFaces } from "./game/core/faces.js";
import * as BattleA from "./game/actions/battle.js";
import * as PowersA from "./game/actions/powers.js";
import * as BattleOutcomeA from "./game/actions/battleOutcome.js";
import * as ExamsA from "./game/actions/exams.js";
import * as LastS from "./game/modals/last.jsx";
import * as BeastFilmS from "./game/modals/beastFilm.jsx";
import * as BeastsS from "./game/modals/beasts.jsx";
import { DROP, pagesOf } from "./game/ui/guard.jsx";
import * as CutS from "./game/modals/cut.jsx";
import { asLines, hasPlate } from "./game/core/cut.js";
import * as DrillS from "./game/modals/drill.jsx";
import * as VillageFilmS from "./game/modals/villageFilm.jsx";
import { LuckFlight } from "./game/ui/luck.jsx";
import * as IntroS from "./game/screens/intro.jsx";
import * as DeathS from "./game/screens/death.jsx";
import * as AtmosphereS from "./game/ui/atmosphere.jsx";
import * as DeckS from "./game/screens/deck.js";
import * as OverlaysS from "./game/ui/overlays.jsx";
import * as DossierS from "./game/screens/dossier.jsx";
import * as LifeS from "./game/screens/life.jsx";
import * as ScrollS from "./game/screens/scroll.jsx";
import * as BattleS from "./game/screens/battle.jsx";
import * as QuestS from "./game/modals/quest.jsx";
import * as TrainingS from "./game/modals/training.jsx";
import * as MissionsS from "./game/modals/missions.jsx";
import * as LawS from "./game/modals/law.jsx";
import * as BenchS from "./game/modals/bench.jsx";
import * as PrisonS from "./game/modals/prison.jsx";
import * as IronS from "./game/modals/iron.jsx";
import * as SystemS from "./game/modals/system.jsx";
import * as RogueS from "./game/modals/rogue.jsx";
import * as WalkS from "./game/modals/walk.jsx";
import * as PeopleS from "./game/modals/people.jsx";
import * as StudentsS from "./game/modals/students.jsx";
import { schoolModal } from "./game/modals/school.jsx";
import * as RealmS from "./game/modals/realm.jsx";
import * as FamilyS from "./game/modals/family.jsx";
import * as ClanS from "./game/modals/clan.jsx";
import * as RuleS from "./game/modals/rule.jsx";
import { newHomeModal } from "./game/modals/newhome.jsx";
import * as WarS from "./game/modals/war.jsx";
import * as WorldS from "./game/modals/world.jsx";
import { softGains } from "./game/core/grades.js";
import { RULES, worn } from "./game/core/growth.js";
import { after } from "./game/systems/nature.js";
import { hasTime, spendTime } from "./game/core/time.js";
import { gameOf } from "./game/data/training.js";
import { YearCtx, tellTime } from "./game/ui/timebar.jsx";
import { nudge } from "./game/ui/nudge.js";
import { entered, heard, listen, sound } from "./game/ui/sounds.js";
import { HintPop, NudgeLayer } from "./game/ui/tips.jsx";
import { sealsLeft } from "./game/core/seals.js";
import { inventModal } from "./game/modals/invent.jsx";
import { ask, provide } from "./game/systems/registry.js";
import { EVENTS } from "./game/data/events.js";
import { bandOf, setHome } from "./game/ui/figures.js";
import { world } from "./game/core/home.js";
import { builtOf, yearsOf, setCity } from "./game/core/building.js";
import { ClanCloth } from "./game/ui/clanMarks.jsx";
import { elsewhere, movedHere, shelf, wear, worldOf } from "./game/core/made.js";
import { eraSpan } from "./game/world/kagelines.js";
import { handModal } from "./game/modals/handover.jsx";


/* ============================ MAIN ============================ */
export default function ShinobiLife() {
  /* everything a screen or an action needs from this render travels in one object, game */
  const game = {};
  const [screen, setScreen] = useState(() => {
    if (!INITIAL_SAVE || !INITIAL_SAVE.c || !inLife()) return "title";
    return INITIAL_SAVE.c.alive === false ? "dead" : "play";
  });
  const [draft, setDraft] = useState({ world: null, name: "", gender: "m", village: "konoha", clan: "__random", era: "naruto", canon: "own", otsuEye: "byakugan", combat: "grid" });
  const [preview, setPreview] = useState(null);
  const [c, setC] = useState(() => (INITIAL_SAVE ? INITIAL_SAVE.c : null));
  /* the lists of the game fit the world of this life, or the one that is chosen for a new life */
  if (c) wear(worldOf(c)); else { const made = draft.canon === "own" ? shelf() : null; const W = made ? made.worlds.find((w) => w.id === draft.world) || null : null, born = eraSpan(draft.era).from - 12, far = made && elsewhere(draft.village, W, !(draft.noStory || (W && W.people === false)), born).some((k) => k.n === draft.clan); wear(worldOf({ madeWorld: W, year: born, ...(far ? { risen: movedHere(draft.clan, draft.village) } : {}) }), made ? made.clans : null); }
  const [log, setLog] = useState(() => (INITIAL_SAVE ? INITIAL_SAVE.log || [] : []));
  const [modal, setModal0] = useState(null);
  const [charTab, setCharTab] = useState("overview");
  /* what used to be six windows is six tabs on the Character page. The old names still work, from anywhere */
  const CHAR_AT = { self: "skills", path: "career", life: "overview", special: "arts", powers: "arts", profile: "overview", myclan: "clan", compound: "clan" };
  function setModal(m) {
    const tab = CHAR_AT[m] || (typeof m === "string" && m.startsWith("char:") ? m.slice(5) : null);
    follow(modal, tab ? null : m);
    if (!tab) { setModal0(m); return; }
    setCharTab(tab); setYou(tab); if (ui === "life") { setModal0(null); setDest("character"); try { window.scrollTo(0, 0); } catch (e) { /* nothing to scroll */ } } else setModal0("char");
  }
  const [warPick, setWarPick] = useState([]);
  const [newsFilter, setNewsFilter] = useState("ALL");
  const [histTab, setHistTab] = useState("ages");
  /* which house is open in the Records; only one at a time, or it is a wall of text */
  const [histClan, setHistClan] = useState(null);
  const [openFile, setOpenFile] = useState(null);
  const [histVid, setHistVid] = useState(null);
  const [yearFlash, setYearFlash] = useState(null);
  const [eyeReplay, setEyeReplay] = useState(null);
  const [tsukuFx, setTsukuFx] = useState(null);
  const [scrollTab, setScrollTab] = useState("nature");
  const [strikeTab, setStrikeTab] = useState("person");
  const [strikeSel, setStrikeSel] = useState(null);
  const [dest, setDest] = useState("home");
  /* the place on Explore that is open, and where the log stood when you last did something from a card */
  const [openPlace, setOpenPlace] = useState(null);
  const [seenPlace, setSeenPlace] = useState(null); /* the line on Explore that has been opened out */
  const [inl, setInl] = useState(null);
  const [review, setReview] = useState(null);
  /* every life, and every relative who plays on, starts at Home */
  useEffect(() => { if (screen === "play") { setDest("home"); setReview(null); setOpenPlace(null); setInl(null); } }, [screen]);
  const [arrival, setArrival] = useState(null), [film, setFilm] = useState(null) /* the film that opens a new game (modals/villageFilm.jsx) */, [luck, setLuck] = useState(null) /* the Luck Dragon is flying past (ui/luck.jsx) */, [opening, setOpening] = useState(() => INITIAL_PREFS.opening !== false), [minis, setMinis] = useState(() => INITIAL_PREFS.minis !== false), [drill, setDrill] = useState(null) /* the small game of a training (modals/drill.jsx) */;
  const [arrivalLeaving, setArrivalLeaving] = useState(false);
  function dismissArrival() {
    if (!arrival) return;
    setArrivalLeaving(true);
    setTimeout(() => { setArrival(null); setArrivalLeaving(false); }, 420);
  }
  const ripple = useRipple();
  const [themeId, setThemeId] = useState(() => INITIAL_PREFS.themeId || "deep");
  const [bgMode, setBgMode] = useState(() => INITIAL_PREFS.bgMode || "village");
  const [city, setCityLook] = useState(() => INITIAL_PREFS.city !== false); setCity(city); /* whether villages become cities in the New Era (core/building.js) */
  const [layout, setLayout] = useState(() => INITIAL_PREFS.layout || "stacked");
  /* which interface the game wears, not which colors it wears */
  const [ui, setUi] = useState(() => (INITIAL_PREFS.v13 ? INITIAL_PREFS.ui || "life" : "life"));
  /* How loud the touch effects are. This has been tuned by guesswork across
     three rounds of "still too big", so it is a setting now rather than a
     number I keep picking for somebody else's screen. */
  /* traits may rust and worsen, unless the player has switched that off */
  const [traitFade, setTraitFade] = useState(() => INITIAL_PREFS.traitFade !== false);
  RULES.fade = traitFade;
  const [touchFx, setTouchFx] = useState(() => INITIAL_PREFS.touchFx || "subtle");
  const fxMul = touchFx === "off" ? 0 : touchFx === "full" ? 2 : 1;
  /* pictures look at the page when they appear, and that is before the effect below runs for the first time */ const [motion, setMotion] = useState(() => { const m = INITIAL_PREFS.motion || "full"; if (typeof document !== "undefined" && document.body) document.body.classList.toggle("sl-motion-off", m === "reduced"); return m; });
  const [cinema, setCinema] = useState(() => INITIAL_PREFS.cinema || "off");
  const [engineMode, setEngineMode] = useState(() => INITIAL_PREFS.engineMode || "off");
  const [engineFailed, setEngineFailed] = useState(false);
  const [textSize, setTextSize] = useState(() => INITIAL_PREFS.textSize || "1");
  const [startAge, setStartAge] = useState(() => INITIAL_PREFS.startAge || "0");
  const [mate, setMate] = useState(null); /* the teammate whose window is open */
  /* the announcement of a kill goes away by itself, wherever it came from, and is never there when a life is opened again */
  const flash = c && c.killFlash ? c.killFlash.name + c.killFlash.count : null;
  useEffect(() => { if (!flash) return undefined; const t = setTimeout(() => setC((p) => (p && p.killFlash ? { ...p, killFlash: null } : p)), 3400); return () => clearTimeout(t); }, [flash]); // eslint-disable-line
  const [tourAsk, setTourAsk] = useState(() => INITIAL_PREFS.tourAsk || "ask"); /* "ask" or "never": whether a new life offers the tutorial */
  const [longNotes, setLongNotes] = useState(() => !!INITIAL_PREFS.longNotes);
  const [warnAttack, setWarnAttack] = useState(() => INITIAL_PREFS.warnAttack !== false);
  /* hand seals: "auto", the character forms them, or "hand", you do. sealFull: every seal, even the ones they know by heart */
  const [sealMode, setSealMode] = useState(() => (INITIAL_PREFS.sealMode === "hand" ? "hand" : "auto"));
  const [sealFull, setSealFull] = useState(() => !!INITIAL_PREFS.sealFull);
  useEffect(() => { document.documentElement.style.setProperty("--zoom", textSize); document.body.style.zoom = textSize === "1" ? "" : textSize; }, [textSize]);
  /* the new look is what everybody sees on a screen that is wide enough for it */
  const [next, setNext] = useState(() => (INITIAL_PREFS.next === undefined ? typeof window !== "undefined" && (window.NEW_FRONT !== undefined ? !!window.NEW_FRONT : (window.innerWidth || 0) >= 900) : !!INITIAL_PREFS.next)); const [bare, setBare] = useState(() => INITIAL_PREFS.bare || {}); const [dress, setDress] = useState(() => (SKINS.some((s) => s[0] === INITIAL_PREFS.dress) ? INITIAL_PREFS.dress : "roll")); setFront(next && screen === "play", dress); const [you, setYou] = useState(null);
  const [paper, setPaper] = useState(() => (PAPERS[INITIAL_PREFS.paper] ? INITIAL_PREFS.paper : PAPER)); usePaper(paper); /* what the pages of the day are written on (next/papers.js) */
  const theme = applyTheme(next ? themeOf(dress) : themeId);
  useEffect(() => { document.body.classList.toggle("sl-motion-off", motion === "reduced"); }, [motion]);
  /* sounds: a tap for everything that is pressed, and something of its own when the life itself changes */
  useEffect(() => listen(document), []); const heardOf = useRef(null); useEffect(() => { const k = heard(heardOf.current, c); heardOf.current = c; if (k) sound(k); }, [c]); useEffect(() => entered(modal), [modal]);
  useEffect(() => { document.body.classList.toggle("sl-cinema", cinema === "max"); }, [cinema]);
  /* the save slot: every action writes the whole character back out, and losing your character
     (death screen's "start a brand new life") clears the slot the same way losing c does anything else */
  const hadLife = useRef(false);
  useEffect(() => {
    if (c) { hadLife.current = true; writeSave(c, log); }
    else if (hadLife.current) { hadLife.current = false; clearSave(); } /* only a life that was let go of; never a save that failed to open */
  }, [c, log]);
  /* the battle menu: which category is open, and which nature inside it */
  const [btCat, setBtCat] = useState(null);
  const [armTab, setArmTab] = useState("worn");
  const [btNat, setBtNat] = useState(null);
  /* who the inspect window is about, and where it goes back to */
  const [inspect, setInspect] = useState(null);
  const [famTab, setFamTab] = useState(null), toLove = () => { setFamTab("match"); setModal("family"); }; /* the page about love, from wherever somebody is mentioned (modals/courting.jsx) */
  const look = (o) => { setInspect({ ...o, back: modal === "inspect" ? (inspect || {}).back || null : modal }); setModal("inspect"); };
  const [saveTrouble, setSaveTrouble] = useState(null);
  useEffect(() => onSaveTrouble(setSaveTrouble), []);
  /* leave this life where it is and open another, or start one in an empty slot */
  function openSlot(n, save) {
    if (!save) return;
    hadLife.current = false; useSlot(n); cRef.current = save.c;
    setC(save.c); setLog(save.log || []); setBt(null); setQuest(null); setModal(null); setPreview(null); setWatchOut(null); setReview(null); setDest("home");
    setScreen(save.c.alive === false ? "dead" : "play");
  }
  function newLifeIn(n) {
    hadLife.current = false; useSlot(n); cRef.current = null;
    setC(null); setLog([]); setBt(null); setQuest(null); setModal(null); setPreview(null); setWatchOut(null); setSetupStep(0); setScreen("intro");
  }
  /* the front page. The life stays loaded, so going back to it is immediate */
  const toTitle = () => { setModal(null); setBt(null); setQuest(null); setPreview(null); setScreen("title"); try { window.scrollTo(0, 0); } catch (e) { /* nothing to scroll */ } };
  const resume = () => { if (c) setScreen(c.alive === false ? "dead" : "play"); };
  const dropLife = () => { hadLife.current = false; cRef.current = null; setC(null); setLog([]); setBt(null); setQuest(null); };
  useEffect(() => { setInLife(screen === "play" || screen === "dead"); }, [screen]);

  useEffect(() => { writePrefs({ next, dress, paper, bare, themeId, bgMode, layout, ui, touchFx, traitFade, motion, cinema, engineMode, textSize, startAge, longNotes, warnAttack, tourAsk, sealMode, sealFull, city, opening, minis, v13: true }); },
    [next, dress, paper, bare, themeId, bgMode, layout, ui, touchFx, traitFade, motion, cinema, engineMode, textSize, startAge, longNotes, warnAttack, tourAsk, sealMode, sealFull, city, opening, minis]);
  const [setupStep, setSetupStep] = useState(0);
  const [benchCase, setBenchCase] = useState(null);
  const [benchRiders, setBenchRiders] = useState([]);
  const [ironCase, setIronCase] = useState(null);
  const [ironTab, setIronTab] = useState("hall");
  const [ironStance, setIronStance] = useState(null);
  const [ironProv, setIronProv] = useState([]);
  const [amnestyFor, setAmnestyFor] = useState(null);
  const [chronTab, setChronTab] = useState("chron");
  const [chronFilter, setChronFilter] = useState("all");
  const [chronOpen, setChronOpen] = useState(null);
  const [chronLimit, setChronLimit] = useState(120);
  const [landsTab, setLandsTab] = useState("lands");
  const [lifeTab, setLifeTab] = useState("body");
  /* V11 */
  const [hub, setHub] = useState("life");
  const [chronBrowse, setChronBrowse] = useState({ k: "cat" , id: null });
  const [landPick, setLandPick] = useState(null);
  const [fileTab, setFileTab] = useState("file");
  const [watchOut, setWatchOut] = useState(null);
  const [timesSec, setTimesSec] = useState("front");
  /* 11.1 */
  const [eventId, setEventId] = useState(null); const [affair, setAffair] = useState(null);
  const [whyOpen, setWhyOpen] = useState(null);
  const [mapMode, setMapMode] = useState("political");
  const [placeId, setPlaceId] = useState(null);
  const [watchSkip, setWatchSkip] = useState(false);
  const [seatOpen, setSeatOpen] = useState(null);
  const [planOpen, setPlanOpen] = useState(null);
  const [watchAll, setWatchAll] = useState(false);
  /* 11.2 */
  const [warTab, setWarTab] = useState("fronts");
  const [wrFront, setWrFront] = useState(null);
  const [peaceSel, setPeaceSel] = useState({});
  const [bvFront, setBvFront] = useState(null);
  const [indict, setIndict] = useState({ scope: null, vid: null, sel: null, tier: "A", charge: 0, warrant: "capture" });
  const [ruleSec, setRuleSec] = useState(null);
  const ironKeys = useRef("");
  const ironTaps = useRef({ n: 0, t: 0 });
  const [summitPick, setSummitPick] = useState([]);
  const [summitAgenda, setSummitAgenda] = useState("alliance");
  const [quest, setQuest] = useState(null);
  const [bt, setBt] = useState(null);
  const [sealQTE, setSealQTE] = useState(null);
  const sealQTETimer = useRef(null);
  const [vName, setVName] = useState("");
  /* five quick taps on the headband, and not five in a whole evening */
  const taps = useRef({ n: 0, t: 0 });
  const [owner, setOwner] = useState(false);
  const feedRef = useRef(null);
  const btRef = useRef(null);
  useEffect(() => { if (feedRef.current) feedRef.current.scrollTop = feedRef.current.scrollHeight; }, [log, screen]);
  useEffect(() => { setBtCat(null); setBtNat(null); }, [!!bt]);
  useEffect(() => { if (btRef.current) btRef.current.scrollTop = btRef.current.scrollHeight; }, [bt]);
  useEffect(() => {
    if (c && c.pendingAmbush && !bt && screen === "play") {
      const id = c.pendingAmbush;
      setC((prev) => ({ ...prev, pendingAmbush: null, ...(holds(prev, "life") ? { spareThem: true } : {}) }));
      BattleA.startBattle(game, id, { type: "named", id }, 0, NAMED[id].name + " was waiting on the road out.");
    }
  }, [c, bt, screen]);

  /* a moment holds the screen for a breath and then gives it back */
  useEffect(() => {
    if (!c || !c.moment) return undefined;
    /* a notice is not shown while a window is open (.v13-toast-wrap in ui/atmosphere.jsx), so its time begins when the window is closed */
    let t = null; const wait = () => { t = document.querySelector('[role="dialog"]') ? setTimeout(wait, 500) : setTimeout(() => setC((prev) => (prev && prev.moment ? { ...prev, moment: null } : prev)), 3400); };
    wait(); return () => clearTimeout(t);
  }, [c && c.moment && c.moment.t + c.moment.y]); /* by what it says: every other change to a life makes a new object of it, and would start the time again */
  const V = c ? VILLAGES.find((v) => v.id === c.village) : VILLAGES.find((v) => v.id === draft.village);
  const skin = setSkin(c);
  const accent = c ? (c.rogue ? T.blood : c.founded ? T.gold : skin.key) : ERA_SKIN.naruto.key;

  /* ---------- the chakra engine: a real WebGL surface under the whole game ---------- */
  const glCanvas = useRef(null);
  const engineRef = useRef(null);
  const engineOn = engineMode === "on" && motion !== "reduced";
  /* `screen` is in here on purpose: intro, play and the death screen are three separate
     returns, so changing screen unmounts one canvas and mounts a brand new one. Without
     rebinding, the engine keeps drawing into the old detached node and the visible one
     stays blank. Screens change twice a lifetime, so rebuilding the context is free. */
  useEffect(() => {
    if (!engineOn) {
      if (engineRef.current) { engineRef.current.destroy(); engineRef.current = null; }
      return undefined;
    }
    const eng = createChakraEngine(glCanvas.current);
    engineRef.current = eng;
    /* no WebGL on this machine is not an error — the game just looks like it always did */
    if (!eng) setEngineFailed(true);
    else eng.tone(skin.key, accent);
    return () => { if (engineRef.current) { engineRef.current.destroy(); engineRef.current = null; } };
  }, [engineOn, screen]);
  /* it is painted in whatever colors the life you are living is painted in */
  useEffect(() => { if (engineRef.current) engineRef.current.tone(skin.key, accent); }, [skin.key, accent]);
  /* and it leans forward when you are in a fight */
  useEffect(() => {
    if (!engineRef.current) return;
    engineRef.current.heat(bt ? (bt.legendTier >= 3 ? 1 : bt.legendTier >= 1 ? 0.8 : 0.55) : 0);
  }, [bt && bt.legendTier, !!bt]);
  /* and it is the state of your body, not just the state of the fight: low chakra
     thins it, near death makes it shake, sage mode stills it, a transformation
     makes it breathe */
  const bodyP = bt && bt.p;
  const bodyLow = bodyP ? Math.max(0, (0.25 - bodyP.ck / Math.max(1, bodyP.ckMax)) / 0.25) : 0;
  const bodyDying = bodyP ? Math.max(0, (0.3 - bodyP.hp / Math.max(1, bodyP.max)) / 0.3) : c && c.health < 20 ? (20 - c.health) / 30 : 0;
  const bodyForm = bodyP && bodyP.form;
  useEffect(() => {
    if (!engineRef.current || !engineRef.current.body) return;
    engineRef.current.body({ low: bodyLow, dying: bodyDying, sage: bodyForm === "sage" ? 1 : 0, surge: bodyForm && bodyForm !== "sage" ? 1 : 0 });
  }, [Math.round(bodyLow * 10), Math.round(bodyDying * 10), bodyForm, screen]);
  /* every hit landed, either way, throws a ring out of the middle */
  useEffect(() => { if (fxMul > 0 && engineRef.current && bt && bt.shake) engineRef.current.burst((bt.crit ? 1.15 : 0.7) * fxMul); }, [bt && bt.shake]);
  useEffect(() => { if (fxMul > 0 && engineRef.current && bt && bt.shakeP) engineRef.current.burst((bt.critP ? 1 : 0.6) * fxMul); }, [bt && bt.shakeP]);
  /* so does a year turning over */
  /* No burst on the year turn. It fired at full strength from dead center and
     washed the whole page every single time you aged up, which is once a turn
     for the entire game. The band and the odometer already mark the moment. */
  /* ---------- the drop layer: struck-water rings over the whole interface ----------
     Separate from the field on purpose. The field lives behind the cards, so a press
     landing on a solid panel would never show there — this sheet sits above everything
     and washes the wave straight across the buttons. It is on unless motion is off,
     whether or not the engine behind it is running, and it draws literally nothing
     between drops. */
  const dropCanvas = useRef(null);
  const dropRef = useRef(null);
  /* the drop belongs to the engine — switching the engine off takes it with it */
  const dropOn = engineOn && touchFx !== "off";
  /* read inside the pointer handler, which is registered once and must not go
     stale every time the setting changes */
  const cinemaRef = useRef(false);
  cinemaRef.current = cinema === "max" && motion !== "reduced";
  useEffect(() => {
    if (!dropOn) {
      if (dropRef.current) { dropRef.current.destroy(); dropRef.current = null; }
      return undefined;
    }
    const layer = createDropLayer(dropCanvas.current);
    dropRef.current = layer;
    if (layer) layer.tint(accent);
    return () => { if (dropRef.current) { dropRef.current.destroy(); dropRef.current = null; } };
  }, [dropOn, screen]);
  useEffect(() => { if (dropRef.current) dropRef.current.tint(accent); }, [accent]);

  /* every single press anywhere in the game, at the exact point of contact —
     one listener rather than a call on every button in the file */
  useEffect(() => {
    if (!engineOn && !dropOn) return undefined;
    const onDown = (ev) => {
      const w = window.innerWidth || 1, h = window.innerHeight || 1;
      const x = ev.clientX / w, y = ev.clientY / h;
      const tgt = ev.target;
      const hard = !!(tgt && tgt.closest && tgt.closest("button"));
      if (fxMul > 0 && engineRef.current) engineRef.current.ripple(x, y, (hard ? 0.5 : 0.26) * fxMul);
      if (dropRef.current) dropRef.current.drop(x, y, (hard ? 0.75 : 0.45) * fxMul);
      /* Cinema Mode's press has to outlive the press. :active only lasts while the
         button is physically held, which is about a tenth of a second and is why
         none of this was visible before — so stamp a class on and take it off on a
         timer instead, and let the animation play out properly. */
      if (hard && cinemaRef.current) {
        const el = tgt.closest("button");
        if (el) {
          el.classList.remove("sl-punch");
          /* reading offsetWidth forces the style recalc that restarts the animation
             when the same button is hit twice in a row */
          void el.offsetWidth;
          el.classList.add("sl-punch");
          setTimeout(() => { try { el.classList.remove("sl-punch"); } catch (e2) { /* gone from the DOM */ } }, 620);
        }
      }
    };
    /* Hold and drag and you trail your hand through it. Each step of the drag
       lays down its own small drop, spaced by distance so a slow careful drag
       draws a continuous line and a fast flick throws a sparser, harder one.
       Gated on distance rather than on a timer, or standing still with the
       button held would pile drops on one spot and burn through every slot. */
    let held = false, lx = 0, ly = 0, lt = 0;
    const onMove = (ev) => {
      if (!held) return;
      const w = window.innerWidth || 1, h = window.innerHeight || 1;
      const dx = ev.clientX - lx, dy = ev.clientY - ly;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 22) return;
      const dt = Math.max(16, ev.timeStamp - lt);
      lx = ev.clientX; ly = ev.clientY; lt = ev.timeStamp;
      /* speed in px/ms, mapped to a gentle range — the trail is never as loud
         as the press that started it */
      const spd = Math.min(1, (dist / dt) / 1.6);
      if (dropRef.current) dropRef.current.drop(ev.clientX / w, ev.clientY / h, (0.24 + spd * 0.3) * fxMul);
    };
    const onUp = () => { held = false; };
    const startDrag = (ev) => { held = true; lx = ev.clientX; ly = ev.clientY; lt = ev.timeStamp; };

    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerdown", startDrag, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerdown", startDrag);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [engineOn, dropOn, fxMul]);

  /* z-index above every modal, battle screen and cinematic in the game, and
     pointer-events none so it can never swallow the press that created it */
  const dropSheet = dropOn ? (
    <canvas ref={dropCanvas} aria-hidden style={{ position: "fixed", inset: 0, width: "100%", height: "100%", zIndex: 200, pointerEvents: "none", display: "block" }} />
  ) : null;

  const chakraCanvas = engineOn ? (
    <>
      <canvas ref={glCanvas} aria-hidden style={{ position: "fixed", inset: 0, width: "100%", height: "100%", zIndex: 0, pointerEvents: "none", display: "block" }} />
      <div aria-hidden style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none",
        background: THEME.light
          ? "linear-gradient(180deg, rgba(221,210,182,.50), rgba(221,210,182,.68))"
          : "linear-gradient(180deg, rgba(4,5,10,.30) 0%, rgba(4,5,10,.42) 58%, rgba(4,5,10,.56) 100%)" }} />
    </>
  ) : null;

  const push = (L, age, turned) => { if (!L.length) return; const l = L.map(({ seen, ...e }) => ({ ...e, txt: softGains(own(cRef.current, early(cRef.current, tidy(e.txt)))), age })); setLog((p) => [...p, ...l]); /* what a scene has just told in its own window is not told a second time on the page behind it */ tellWindow(l.filter((_, i) => !L[i].seen), turned); };
  /* A commit must clone the character as it is *now*. Using the closure meant a commit
     that ran later — from a timeout or a callback — wrote back the character as it was
     when the handler was created, silently undoing everything since. */
  const cRef = useRef(c);
  cRef.current = c;
  function commit(fn) {
    const base = cRef.current;
    if (!base) return;
    const nc = clone(base);
    const L = [];
    /* everything happens to a copy, so an action that breaks halfway leaves the life untouched */
    try { fn(nc, L); if (nc.alive !== false) { after(base, nc, L); ask("offices", nc, L); ask("bandNow", base, nc); ask("leftNow", base, nc, L); ask("eyeFelt", base, nc, L); ask("milestones", base, nc); ask("points", nc, L); bountyTick(nc, L, false); } else ask("note", base, nc); ask("introduce", base, nc, L); }
    catch (err) { console.error("action failed", err); setSaveTrouble({ k: "act", t: "That did not work, and nothing was changed. You can go on playing." }); return; }
    cRef.current = nc;
    setC(nc);
    push(L, nc.age, nc.year !== base.year);
  }
  const spend = (nc, kind) => { if (!nc.cheats) nc.cheats = { god: false, infActions: false, oneShot: false }; if (nc.cheats.infActions) return true; const had = hasTime(nc, "own"), ok = spendTime(nc, kind); if (!ok && kind) nudge("No Training actions left this year. You get more when the year turns."); else tellTime(nc, had); return ok; };
  function cheat(fn) {
    const base = cRef.current;
    if (!base) return;
    const nc = clone(base);
    if (!nc.cheats) nc.cheats = { god: false, infActions: false, oneShot: false };
    const L = [];
    nc.cheated = true;
    fn(nc, L);
    cRef.current = nc;
    setC(nc);
    push(L, nc.age);
  }

  /* ---------- creation ---------- */
  const clanOptions = [{ n: "__random", d: "Chosen for you." }, ...clansIn(draft.village, true).filter((x) => !x.celestial), CLANS.find((x) => x.n === "Civilian-born")];
  function rollPreview() { const p2 = newChar(draft.name.trim(), draft.gender, draft.village, draft.clan, draft.era, draft.otsuEye); p2.clanChoice = draft.clan; p2.otsuEyeChoice = draft.otsuEye; setPreview(p2); }
  function begin(...a) { return LifecycleA.begin(game, ...a); }
  function ageUp(...a) { return LifecycleA.ageUp(game, ...a); }
  function die(...a) { return LifecycleA.die(game, ...a); }
  provide("dieOf", (c2, L2, cause) => die(c2, L2, cause));
  /* a training with its small game, if there is one and they are switched on */ function train(reg) { if (minis && gameOf(reg, c.drills) && hasTime(c, "own")) { setDrill({ id: reg.id }); setModal(null); } else doTrain(reg); }
  function doTrain(...a) { return TrainingA.doTrain(game, ...a); }
  function doDuty(...a) { return TrainingA.doDuty(game, ...a); }
  function buy(...a) { return TrainingA.buy(game, ...a); }
  function buyScroll(...a) { return TrainingA.buyScroll(game, ...a); }
  function availableJutsu(...a) { return TrainingA.availableJutsu(game, ...a); }
  function studyPick(...a) { return TrainingA.studyPick(game, ...a); }
  function artDo(...a) { return TrainingA.artDo(game, ...a); }
  function studyJutsu() { setModal("study"); }


  function settle(...a) { return TrainingA.settle(game, ...a); }
  function answerBroadcast(...a) { return TrainingA.answerBroadcast(game, ...a); }
  function endWar(...a) { return WarA.endWar(game, ...a); }
  function warAct(...a) { return WarA.warAct(game, ...a); }

  /* how the world writes you up when you put somebody down */
  const killedBy = (cc) => {
    if (cc.akatsuki) return cc.name + (cc.epithet ? " " + cc.epithet : "") + ", " + (cc.bingo === "S" ? "S-rank operative of the Akatsuki" : "an operative of the Akatsuki");
    if (cc.rogue) return cc.name + (cc.epithet ? " " + cc.epithet : "") + ", " + (cc.bingo ? cc.bingo + "-rank missing-nin" : "a missing-nin");
    if (cc.daimyoSeat) return cc.name + ", the daimyo of the " + cc.daimyoSeat.land; return cc.name + (cc.epithet ? " " + cc.epithet : "") + (cc.rankName ? ", " + cc.rankName + " of " + (cc.founded ? cc.founded.name : vName2(cc.village)) : "");
  };
  function kageJutsu(...a) { return TrainingA.kageJutsu(game, ...a); }
  function learnForbidden(...a) { return TrainingA.learnForbidden(game, ...a); }
  function beastAct(...a) { return TrainingA.beastAct(game, ...a); }
  /* a Ninja Way is only ever broken on purpose: say what this would break, ask, and only then do it */
  /* somebody chooses to leave their village: first the headband (modals/cut.jsx). go makes it happen, on the moment the line is across. then: what comes when the window is closed. Without a plate it happens at once */
  const [cut, setCut] = useState(null), askLeave = (go, then) => { const c0 = cRef.current; if (!c0 || c0.rogue || !hasPlate(c0)) { go(); if (then) then(); return; } setCut({ mode: "choice", go, then }); };
  const [wayAsk, setWayAsk] = useState(null);
  const guard = (id, go) => { if (!holds(cRef.current, id)) { go(); return; } setWayAsk({ id, go }); };
  const answerWay = (yes) => { const a = wayAsk; setWayAsk(null); if (!yes || !a) return; commit((c2, L) => { breakWay(c2, L); }); setTimeout(a.go, 0); };
  /* somebody from the Bingo Book: k is kill, take, spare or duel. Whoever does not have a page there as a rogue or an enemy in a war is only attacked after a warning */
  const [attackAsk, setAttackAsk] = useState(null);
  function goAfter(e, k) { const c0 = cRef.current; if (warnAttack && k !== "duel" && blowOf(c0, e, k)) { setAttackAsk({ e, how: k }); return; } attack(e, k); }
  const answerAttack = (yes) => { const a = attackAsk; setAttackAsk(null); if (yes && a) setTimeout(() => attack(a.e, a.how), 0); };
  /* a hunt in steps (systems/hunt.js). A duel is agreed on, and nobody has to be found for it */
  function hunt(e) { commit((c2, L) => { if (startHunt(c2, e)) game.spend(c2); }); setModal(null); }
  function attack(e, k) {
    if (k !== "duel") { const p = e.p || {}; hunt({ n: e.n, id: e.id, vid: e.vid, g: e.id ? (isWoman(e.n) ? "f" : "m") : p.g, lvl: e.lvl, st: e.st, why: e.why, age: p.age || (p.b ? c.year - p.b : undefined), src: "book" }); return; }
    if (e.id) { commit((c2) => { c2.bookHow = k; }); huntNamed(e.id, k === "take" ? "capture" : k === "spare" || k === "duel"); return; }
    const p = e.p, lvl = Math.round(e.lvl), key = lvl >= 66 ? "missing" : lvl >= 48 ? "jonin" : lvl >= 34 ? "hunter" : "chunin"; commit((c2, L) => { game.spend(c2); }); startBattle(key, { type: "book", who: e.n, st: e.st, how: k, vid: e.vid || undefined, lvl, ...(k === "duel" ? { sworn: true } : {}) }, 0, e.n + (e.title ? ", " + e.title.charAt(0).toLowerCase() + e.title.slice(1) : "") + ". " + (k === "duel" ? "You have agreed on a place and a time." : "You have found " + (p.g === "f" ? "her" : "him") + " after nine days on the road."), { name: e.n, title: e.st === "rogue" ? "Wanted" : e.p.ep || "Known beyond the border", same: p.fights || null, look: p.look || null }); setModal(null);
  }
  function huntNamed(id, spare) {
    /* spare === "capture": take them alive, for the Iron Vault */
    commit((c2) => { c2.spareThem = spare === true; c2.captureThem = spare === "capture"; });
    startBattle(id, { type: "named", id, mean: !spare, ...(cRef.current.bookHow === "duel" ? { duel: 1 } : {}) }, 0, NAMED[id].name + ": " + NAMED[id].title + ". " + NAMED[id].desc + (spare ? " You have decided that you will not kill this one." : ""));
    setModal(null);
  }

  /* ---------- council & succession ---------- */
  function heirName(c) {
    if (c.rule.successor) return c.rule.successor;
    if (c.rule.apprentice) return c.rule.apprentice.name;
    const liveKid = c.kids.find((k) => !k.dead);
    if (liveKid) return liveKid.name;
    return givenName(roll(50) ? "m" : "f") + " " + familyName(c);
  }
  /* somebody you actually chose, trained or raised — not a name off the rolls */
  function namedHeir(c) {
    if (c.rule && c.rule.successor) return { name: c.rule.successor, how: "the successor you named" };
    if (c.rule && c.rule.apprentice) return { name: c.rule.apprentice.name, how: "the apprentice you trained" };
    const grown = (c.kids || []).filter((k) => k.age >= 16 && !k.dead);
    if (grown.length) return { name: grown[0].name, how: "your own child, grown and serving" };
    return null;
  }
  function council(...a) { return VillageA.council(game, ...a); }
  function huntRemnant(clan) {
    const n = (c.hunted[clan] || 0);
    startBattle(n >= 2 ? "hunter" : "chunin", { type: "remnant", clan }, 0,
      "You found what is left of the " + clan + " in the hills. They do not surrender.",
      { name: givenName(roll(50) ? "m" : "f") + " " + clan, title: "the last of the " + clan });
    setModal(null);
  }
  function duelClanHead() {
    const w = c.war;
    startBattle("kage", { type: "war", headDuel: true }, 0,
      "You called " + w.leaderName + " to a duel in front of both armies, and they accepted. If you lose, they will kill you.",
      { name: w.leaderName, title: "head of the " + w.foeClan });
    setModal(null);
  }
  function resolveSpoils(...a) { return ClansA.resolveSpoils(game, ...a); }
  function stepDown(...a) { return LifecycleA.stepDown(game, ...a); }
  function nextGeneration(...a) { return LifecycleA.nextGeneration(game, ...a); }
  function stageInvestiture(...a) { return LifecycleA.stageInvestiture(game, ...a); }
  function reclaimSeat(...a) { return LifecycleA.reclaimSeat(game, ...a); }
  function joinAnbu(...a) { return ClansA.joinAnbu(game, ...a); }
  function secretWork(i) { startOp({ ...game, c: cRef.current }, i); }
  function foundClan(...a) { return ClansA.foundClan(game, ...a); }
  function landAct(...a) { return ClansA.landAct(game, ...a); }
  function clanDo(...a) { return ClansA.clanDo(game, ...a); }
  function clanRaid(...a) { return ClansA.clanRaid(game, ...a); }
  function familyDo(...a) { return ClansA.familyDo(game, ...a); }
  /* ---------- running the house ---------- */
  const CLAN_DOCTRINES = [
    { id: "war", n: "A war house", d: "Every child learns to fight. The clan becomes stronger, but more of you are killed, and the village does not trust you as much.", e: "+combat, -standing" },
    { id: "seal", n: "A house of scholars", d: "The clan collects techniques, seals and records. It is not good at fighting, but nobody else knows so much.", e: "+intellect, +income" },
    { id: "merchant", n: "A merchant house", d: "The clan makes money with contracts, escorts and land. It is rich, and others are jealous.", e: "+income, -reputation in war" },
    { id: "service", n: "A house in service", d: "The clan does what the village needs. The village trusts it, and it cannot refuse anything.", e: "+standing, -independence" },
  ];
  function bornClanAct(...a) { return ClansA.bornClanAct(game, ...a); }
  function clanAct(...a) { return ClansA.clanAct(game, ...a); }
  function studentAct(...a) { return PeopleA.studentAct(game, ...a); }
  /* ---------- the court, and the seat above the village ---------- */
  /* ---------- what a missing-nin can actually do ---------- */
  function summitAct(...a) { return LawA.summitAct(game, ...a); }
  function akaPol(...a) { return RogueA.akaPol(game, ...a); }
  function lifeUi(...a) { return WorldA.lifeUi(game, ...a); }
  function v12Act(...a) { return WorldA.v12Act(game, ...a); }
  function v11Act(...a) { return WorldA.v11Act(game, ...a); }
  function feudDo(...a) { return WorldA.feudDo({ ...game, c: cRef.current }, ...a); }
  function partyDo(kind, name, arg, to) { PeopleA.partyDo({ ...game, c: cRef.current }, kind, name, arg, to); }
  function mindDo(k, w) { commit((c2, L) => { if (k === "begin") MindSys.begin(c2, L, w); else MindSys.stop(c2, L); }); }
  function meetPeers() { socialize("peers"); }
  function squadDo(kind, name, arg) { PeopleA.squadDo({ ...game, c: cRef.current }, kind, name, arg); }
  function affairDo(...a) { return WorldA.affairDo(game, ...a); }
  function goTo(...a) { return WorldA.goTo(game, ...a); }
  function openWarRoom(tab) {
    if (!c || !c.war) { setModal("warroom"); return; }
    if (!c.war.room) commit((c2) => { warRoomInit(c2); });
    if (tab) setWarTab(tab);
    setModal("warroom");
  }
  function warRoomAct(...a) { return WorldA.warRoomAct(game, ...a); }
  function whyEl(...a) { return WorldA.whyEl(game, ...a); }
  function cityEl(...a) { return WorldA.cityEl(game, ...a); }
  function prisonersEl(...a) { return WorldA.prisonersEl(game, ...a); }
  function softEl(...a) { return WorldA.softEl(game, ...a); }
  function fileBody(...a) { return WorldA.fileBody(game, ...a); }
  function fightFront(...a) { return WorldA.fightFront(game, ...a); }
  function occUi(key, mode) { commit((c2, L) => occDecide(c2, L, key, mode, true)); }
  function watchTheWorld(years) {
    const out = watchWorld(c, years);
    setWatchOut(out);
  }
  function playRelative() {
    const g = roll(50) ? "m" : "f";
    const rel = { name: givenName(g) + " " + famName(c), gender: g, age: rr(15, 21), pw: rr(8, 18), bond: 40, trained: 0, relative: g === "f" ? "niece" : "nephew" };
    const idx = (c.kids || []).length;
    setC((prev) => ({ ...prev, kids: (prev.kids || []).concat([rel]) }));
    nextGeneration(rel.name, idx);
  }
  function orgUi(kind, id, val) { commit((c2, L) => { if (kind !== "stance" && kind !== "join") spend(c2); else if (kind === "join") spend(c2); orgAct(c2, L, kind, id, val); }); }
  function clearUi(how) {
    if (how === "hunt" && c.wrongful) {
      setModal(null);
      setTimeout(() => startBattle("missing", { type: "clearname" }, 0, "You have found the one who did it. Nobody else had been looking.", { name: c.wrongful.real, title: "The one who did it" }), 120);
      return;
    }
    commit((c2, L) => { spend(c2); clearName(c2, L, how); });
  }
  function akatsukiAct(...a) { return RogueA.akatsukiAct(game, ...a); }
  /* ---------- the Iron Vault, the book, and the indictments ---------- */
  const INDICT_CHARGES = ["crimes against the five nations", "treason against their own village", "war crimes", "the murder of civilians",
    "desertion with village secrets", "collaboration with the Akatsuki", "abuse of a Kage's office"];
  /* who may put a name in the book: the Arbiter for all five, a judge for their own village */
  const indictScopeOf = (cc) => (cc.iron && cc.iron.seated ? "world" : cc.bench && (cc.bench.seat === "tribunal" || cc.bench.seat === "high") ? "home" : null);
  function openVault() {
    commit((c2) => { if (!c2.vault) c2.vault = vaultInit(c2); c2.vault.known = true; });
    setModal("vault");
  }
  function openIndict() {
    const sc = indictScopeOf(c); if (!sc) return;
    setIndict({ scope: sc, vid: sc === "world" ? (ironNations(c)[0] || c.village) : c.village, sel: null, tier: "A", charge: 0, warrant: "capture" });
    setModal("indict");
  }
  function vaultAct(...a) { return LawA.vaultAct(game, ...a); }
  function indictAct(...a) { return LawA.indictAct(game, ...a); }
  function bookAct(...a) { return LawA.bookAct(game, ...a); }

  /* ---------- the hall under Tetsu ---------- */
  function openIron() {
    /* read the live character: the key listener that calls this was registered
       on the title screen, where the render-time c is still null */
    if (!cRef.current || bt) return;
    commit((c2) => { if (!c2.iron) c2.iron = ironInit(c2); ironFix(c2.iron); if (!c2.iron.found) c2.iron.found = c2.year; if (c2.iron.seated) ironCandidates(c2); });
    setIronCase(null);
    setModal("iron");
  }
  function ironAct(...a) { return LawA.ironAct(game, ...a); }
  function benchAct(...a) { return LawA.benchAct(game, ...a); }
  function freshBench() {
    return { seat: null, years: 0, heard: 0, convicted: 0, acquitted: 0, executed: 0, exiled: 0,
             fair: 50, fear: 0, docket: [], prison: [], precedents: [], caseNo: 0 };
  }
  function removeFromRoll(...a) { return LawA.removeFromRoll(game, ...a); }
  function demoteOnRoll(c, cs) {
    if (cs.cast) ask("castFate", c, cs.cast, "lower"); /* systems/cast.js: somebody whom you know */
    if (!cs.rollId || !c.roll || !c.roll[c.village]) return;
    const r = c.roll[c.village].find((x) => x.id === cs.rollId);
    if (!r) return;
    const i = ROLL_RANKS.indexOf(r.rank);
    if (i > 0) r.rank = ROLL_RANKS[i - 1];
  }
  function kageCrisis(...a) { return LawA.kageCrisis(game, ...a); }
  function regAct(...a) { return LawA.regAct(game, ...a); }
  function courtAct(...a) { return LawA.courtAct(game, ...a); }
  function daimyoAct(...a) { return LawA.daimyoAct(game, ...a); }
  function officeAct(...a) { return LawA.officeAct(game, ...a); }
  function leaveAnbu(...a) { return VillageA.leaveAnbu(game, ...a); }
  function anbuPromote(...a) { return VillageA.anbuPromote(game, ...a); }

  /* ---------- edo tensei ---------- */
  /* upkeep is paid in chakra, per soul, every turn of every battle — no cap on how many */
  const reanimUpkeep = (cc) => (cc.reanimated || []).reduce((a, id) => a + Math.max(3, Math.round(NAMED[id].lvl / 14)), 0);
  function reanimPool(...a) { return VillageA.reanimPool(game, ...a); }
  function reanimate(...a) { return VillageA.reanimate(game, ...a); }
  function releaseSoul(id) {
    commit((c, L) => {
      c.reanimated = c.reanimated.filter((x) => x !== id);
      P(L, "You released " + NAMED[id].name + ". The body crumbled where it stood.", "n");
    });
  }
  function terrorStrike(vid, ...a) { if (c && vid === c.village) guard("village", () => RogueA.terrorStrike({ ...game, c: cRef.current }, vid, ...a)); else RogueA.terrorStrike(game, vid, ...a); }
  function huntBounty(i) {
    const b = c.bounties[i]; if (b && b.why) { hunt({ n: b.name, vid: b.vid, g: b.g, lvl: b.lvl, why: b.why, pay: b.pay, rank: b.rank, key: b.who ? undefined : b.key, src: "board" }); return; }
    startBattle(b.key, { type: "bounty", i, ...(b.why ? { lvl: b.lvl } : {}) }, 0, b.name + ", " + b.rank + "-rank, once of " + b.from + ". " + (b.why ? b.why + " " : "") + "The bounty is " + money(b.pay) + ".", { name: b.name, title: b.rank + "-rank missing-nin", ...(b.g ? { g: b.g } : {}), ...(b.who ? ask("foeFight", c, b.name) || {} : {}) });
    setModal(null);
  }
  function huntOrg(id) {
    const org = orgNow(c); if (NAMED[id]) { hunt({ n: NAMED[id].name, id, vid: namedVillage(id), g: isWoman(NAMED[id].name) ? "f" : "m", lvl: lvlOf(c, id), why: (org ? "Seen with " + org.n + ". " : "") + NAMED[id].title, src: "org" }); return; }
    startBattle(id, { type: "named", id, org: true, mean: true }, 0, NAMED[id].name + (org ? " of " + org.n : "") + ". " + NAMED[id].desc);
    setModal(null);
  }
  function razeVillage(...a) { return RogueA.razeVillage(game, ...a); }

  /* ---------- rule ---------- */
  const CLAN_BUILDS = [
    { id: "academy", n: "Open a Training Yard", d: "The children train every morning, and do not have to work in the fields.", cost: 90000, e: "Your own yearly stat growth rises." },
    { id: "hospital", n: "Keep a Healer's Hall", d: "A house with healers for everybody in the clan.", cost: 110000, e: "+4 health recovered every year." },
    { id: "walls", n: "Fortify the Compound", d: "Ditches, a fence and a strong gate around your homes.", cost: 140000, e: "Your line gives less ground during a war." },
    { id: "anbu", n: "Raise a Hidden Blade Cadre", d: "A few people who do secret work for the clan.", cost: 170000, e: "+40,000 a year and enemies find you harder to reach." },
    { id: "face", n: "Raise a Stone to Your Name", d: "A large stone with your name on it. Some people think that it is vain.", cost: 260000, e: "+15 standing, permanently." },
  ];
  const BUILDS = [
    { id: "academy", n: "Expand the Academy", d: "More students and better teachers", cost: 150000, e: "+1 to the growth of your skills every year." },
    { id: "hospital", n: "Build a Medical Corps", d: "A hospital and a school for medics", cost: 180000, e: "+4 health recovered every year." },
    { id: "walls", n: "Fortify the Walls", d: "Walls with barrier seals, and towers", cost: 220000, e: "The front line gives less ground during war." },
    { id: "anbu", n: "Found a Black Ops Division", d: "ANBU squads that do secret work", cost: 260000, e: "+40,000 a year and enemies find you harder to reach." },
    { id: "face", n: "Carve the Faces Into the Cliff", d: "The faces of all your Kage in the rock above the village", cost: 400000, e: "+15 standing, permanently." },
  ];
  const isLeader = (cc) => (cc.rank >= 6 || !!cc.founded) && !cc.retired;
  function chooseEpithet(...a) { return VillageA.chooseEpithet(game, ...a); }
  /* the same figure the promotion roll uses, so the panel can show it honestly */
  const joninOdds = (cc) => cl(26 + (power(cc) - 52) * 1.9 + cc.standing * 0.22 + (cc.jutsu.length - 10) * 0.6 + commandShare(cc), 6, 88);
  /* an ANBU operative doesn't have to announce it — most of the time the hat just
     needs a new head by morning. the rest of the time the kage wakes up first. */
  const shadowKillOdds = (cc) => cl(58 + (power(cc) - 70) * 0.8 + ((cc.stats.spd || 0) + (cc.stats.gen || 0) - 40) * 0.25, 20, 85);
  const buildList = (cc) => (eraOf(cc).hideVillages ? CLAN_BUILDS : BUILDS);
  /* moving against the seat of your own village */
  function rule(...a) { if (["coup", "kill", "shadow"].includes(a[0])) { guard("village", () => (a[0] === "shadow" ? guard("life", () => VillageA.rule({ ...game, c: cRef.current }, ...a)) : VillageA.rule({ ...game, c: cRef.current }, ...a))); return undefined; } return VillageA.rule(game, ...a); }
  function pursue(...a) { return RogueA.pursue(game, ...a); }

  /* ---------- village raids ---------- */
  function raidStage(c, vid, stage) {
    const km = c.kages[vid] ? c.kages[vid].named : null;
    if (stage === 0) return { key: "hunter", n: "The Gate Guard", d: "Two Chunin and a Jonin guard the gate." };
    if (stage === 1) { const r = c.roster.filter((x) => NAMED[x] && !c.dead.includes(x) && NAMED[x].lvl < 95 && namedVillage(x) === vid); const eid = r.length ? pick(r) : "missing"; return { key: eid, id: NAMED[eid] ? eid : null, n: "The Village Elite", d: "Before you can reach the Kage, you have to beat their best fighter." }; }
    const K = c.kages[vid];
    return { key: km || "kage", n: K.title, d: K.name + " comes out to meet you personally.", forced: km ? null : { name: K.name, title: K.title } };
  }
  function startRaid(vid) { if (c && vid === c.village) guard("village", () => RogueA.startRaid({ ...game, c: cRef.current }, vid)); else RogueA.startRaid(game, vid); }
  function raidFight() {
    const st = raidStage(c, c.raid.vid, c.raid.stage);
    const v = VILLAGES.find((x) => x.id === c.raid.vid);
    const dmg = c.vdamage[c.raid.vid] || 0;
    startBattle(st.key, { type: "raid", vid: c.raid.vid, stage: c.raid.stage, id: st.id }, dmg >= 40 ? 1 : 0, st.n + " of " + v.name + ". " + st.d + (dmg >= 40 ? " They are weaker because of your earlier attacks." : ""), st.forced);
  }
  /* ---------- strikes: a person, a person and their people, a group ---------- */
  function strikeGo(kind, key, how) {
    commit((c2, L) => { hitStart(c2, L, kind, key, how); });
    setStrikeSel(null);
    setModal("hit");
  }
  function hitFight() {
    const H = c.hit; if (!H || H.done) return;
    const s2 = H.stages[H.i]; if (!s2) return;
    const adv = H.all || (H.i === 0 ? H.first : 0);
    startBattle(s2.key, { type: "hit", i: H.i, id: s2.id || null }, adv, hitOpener(c, H), s2.id ? null : s2.forced);
    setModal(null);
  }
  function ownerTap() { if (owner) { setModal("owner"); return true; } const now = Date.now(), q = taps.current; q.n = now - q.t < 700 ? q.n + 1 : 1; q.t = now; if (q.n < 5) return false; q.n = 0; setOwner(true); setModal("owner"); return true; }
  /* The Road's actions: allowed, then paid for, then done */
  function roadDo(k, arg) {
    commit((c2, L) => {
      const a = ROAD_ACTS[k];
      if (!a || !a.can(c2, arg)) return;
      if (a.cost) { if (c2.actions < 1 && !(c2.cheats && c2.cheats.infActions)) return; spend(c2); }
      a.go(c2, L, arg);
    });
  }
  /* in the new interface the war and the War Room are one screen with two views */
  const warSwitch = (here) => (ui === "life" && c && c.war ? (
    <div className="v13-switch" role="tablist" aria-label="The war">
      {[["war", "Your part in it"], ["warroom", "The War Room"]].map(([k, n]) => (
        <button key={k} role="tab" aria-selected={here === k} onClick={() => { if (here !== k) { if (k === "warroom") openWarRoom(); else setModal("war"); } }}
          style={{ background: here === k ? T.blood : "transparent", color: here === k ? "#fff" : T.soft, borderColor: here === k ? T.blood : T.line }}
          className="v13-switch-b">{n}</button>
      ))}
    </div>
  ) : null);
  function fieldUi(...a) { return WarA.fieldUi(game, ...a); }
  function patrolUi(...a) { return WarA.patrolUi(game, ...a); }
  function folkUi(...a) { return WarA.folkUi(game, ...a); }
  function startCanonMission(...a) { return MissionsA.startCanonMission(game, ...a); }
  function canonBeat(...a) { return MissionsA.canonBeat(game, ...a); }
  function startMission(...a) { return MissionsA.startMission(game, ...a); }
  function startCrime(key) {
    const c0 = cRef.current, job = pickCrime(c0, key); setModal(null);
    setQuest(job.x ? openCase(c0, job.id) : { type: "crime", key, story: job.s, phase: "brief" });
  }
  function choose(idx) {
    const st = quest.story; const opt = st.c.a[idx];
    const ok = roll(cl(50 + (c.stats[opt.stat] - opt.dc) * 2.2, 15, 92));
    startBattle(st.e, { type: quest.type, key: quest.key, story: st }, ok ? 1 : -1, ok ? opt.g : opt.b);
  }
  function startBattle(...a) { return BattleA.startBattle(game, ...a); }
  function otsuAct(...a) { return PowersA.otsuAct(game, ...a); }
  function ritual(...a) { return PowersA.ritual(game, ...a); }
  function enterForm(...a) { return BattleA.enterForm(game, ...a); }
  /* ============================ HAND-SEAL COMBAT ============================
     You do not spend turns weaving while the enemy gets free hits on you. Picking a
     technique that needs seals opens the seal panel: form its seals with your hands, in
     order, from the twelve. There is no clock. Each technique always takes the same seals;
     and that is only for people who like it: the character forms them otherwise, as well as
     somebody like that would (core/seals.js). Instant techniques skip the panel. */
  function sealsNeeded(m) {
    if (!m) return 0;
    const t = m.tier || 2;
    const base = m.seals !== undefined ? m.seals : t <= 2 ? 0 : t === 3 ? 3 : t === 4 ? 4 : t === 5 ? 5 : 6;
    /* a technique the histories give a sequence to takes that sequence */
    const nm = m.base || m.name, canon = base > 0 ? canonSeals(nm) : null;
    return sealsLeft(c, nm, canon ? canon.length : base);
  }
  function sealGlyphs(n, done) {
    const total = Math.max(1, n);
    let s = "";
    for (let i = 0; i < total; i++) s += i < done ? "●" : "○";
    return s;
  }
  function playerMoves(...a) { return BattleA.playerMoves(game, ...a); }
  const ITEM_DEF = ITEMS;

  /* leaning on the same evasion costs more chakra each time */
  const evadeCost = (f, base) => Math.round(base * (1 + (f.evadeUses || 0) * 0.7));
  function castMove(m) { BattleA.cast(game, m); }
  function openSealQTE(...a) { return BattleA.openSealQTE(game, ...a); }
  function closeSealQTE() {
    if (sealQTETimer.current) { clearTimeout(sealQTETimer.current); sealQTETimer.current = null; }
    setSealQTE(null);
  }
  function answerSealQTE(...a) { return BattleA.answerSealQTE(game, ...a); }
  /* ---- an old word for a hall nobody advertises ----
     Type it anywhere outside a text box and the door is there. */
  useEffect(() => {
    const onKey = (ev) => {
      const el = document.activeElement;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable)) return;
      if (!ev.key || ev.key.length !== 1) return;
      ironKeys.current = (ironKeys.current + ev.key.toLowerCase()).slice(-5);
      if (ironKeys.current === "tetsu") { ironKeys.current = ""; if (cRef.current && !bt) openIron(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bt]);
  /* no clock: the keyboard is a shortcut to the twelve seals, in their order */
  useEffect(() => {
    if (!sealQTE || sealQTE.done) return;
    const onKey = (ev) => {
      const el = document.activeElement;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA")) return;
      if (ev.key === "Escape") { closeSealQTE(); return; }
      const n = SEAL_KEYS.indexOf(ev.key);
      if (n < 0 || !HAND_SEALS[n]) return;
      answerSealQTE(HAND_SEALS[n].id);
    };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sealQTE]);
  useEffect(() => { if (!bt) closeSealQTE(); }, [bt]);
  function orderAlly(...a) { return BattleA.orderAlly(game, ...a); }
  function startProving(...a) { return ProvingS.startProving(game, ...a); }
  function act(...a) { return BattleA.act(game, ...a); }
  function flee(...a) { return BattleA.flee(game, ...a); }
  function surrender(...a) { return BattleA.surrender(game, ...a); }
  function finishBattle(...a) { return BattleOutcomeA.finishBattle(game, ...a); }

  /* ---------- exams ---------- */
  /* the Chunin Exams are in systems/chuninExam.js. The other three days on which somebody becomes more than they were are in systems/trials.js */
  function openExam(kind) { setModal(null); commit((c2) => { const day = trialFor(c2, kind); if (day) beginTrial(c2, day); else beginExam(c2); }); }
  function finishExam(...a) { return ExamsA.finishExam(game, ...a); }
  function promote(...a) { return VillageA.promote(game, ...a); }
  function defect(...a) { guard("village", () => RogueA.defect(game, ...a)); }
  function emigrate(...a) { guard("village", () => RogueA.emigrate(game, ...a)); }
  function seekPardon(...a) { return RogueA.seekPardon(game, ...a); }
  function foundVillage(...a) { return VillageA.foundVillage(game, ...a); }
  function akHunt(...a) { return PowersA.akHunt(game, ...a); }
  function madaraChoose(...a) { return PowersA.madaraChoose(game, ...a); }
  function madaraSleep(...a) { return PowersA.madaraSleep(game, ...a); }
  /* the top of a Way */
  function wayFight(kind, id, vid) {
    if (!NAMED[id]) return;
    setModal(null);
    setTimeout(() => startBattle(id, { type: kind === "top" ? "waytop" : "waykage", id, vid }, 0,
      kind === "top" ? "Many people have come to watch. " + NAMED[id].name + " knows why you have come, and accepts the fight."
        : "You have passed the gate and two guards. " + NAMED[id].name + " is behind the desk."), 120);
  }
  function wayUi(kind, arg) { commit((c2, L) => { if (kind === "choose") wayChoose(c2, L, arg); if (kind === "leave") { c2.way = null; P(L, "You have given up your path.", "n"); } if (kind === "claim" && c2.way && wayReady(c2) && !strongestAlive(c2)) { c2.way.top = { id: null, name: null, y: c2.year }; wayFinish(c2, L, "strongest", null); } }); }
  function totaUi(name) { commit((c2, L) => { if (!spend(c2, "own")) { P(L, "You have no training left this year.", "n"); return; } totaForge(c2, L, name); }); setModal(null); }
  function fightHost(...a) { return PowersA.fightHost(game, ...a); }
  function eyeAction(...a) { return PowersA.eyeAction(game, ...a); }
  function socialize(...a) { return PeopleA.socialize(game, ...a); }
  function chooseSpecialty(id) {
    commit((c, L) => { const sp = SPECIALTIES.find((s) => s.id === id); c.specialty = id; Object.keys(sp.g).forEach((k) => (c.stats[k] = cl(c.stats[k] + sp.g[k] * 2))); c.pending = null; P(L, "You have chosen your specialty: " + sp.n + ".", "e"); if (id === "sum" && !c.summon) { c.summon = pick(SUMMONS); P(L, "You have signed the contract of the " + c.summon + ".", "e"); } });
  }

  /* ============================ RENDER ============================ */
  /* whose mark is on a headband when a picture does not say where somebody is from */
  speakOf(c); /* in which words the pages speak */
  world(c || { cult: { vid: draft.village }, art: ART }); /* what strangers look like. Before a life begins, as they will look in it */
  wearFaces(c);
  setHome(c ? bandOf(c) : eraOf({ era: draft.era }).hideVillages ? "blank" : draft.village);
  function Headband({ size = 40, slashed }) {
    if (c && yearsOf(c) === "camp") return <ClanCloth n={c.clan} size={size} col={builtOf(c).flag} slashed={slashed} />;
    const founded = c && c.founded;
    const vv = VILLAGES.find((x) => x.id === (c ? c.village : draft.village));
    return (
      <svg width={size * 1.9} height={size} viewBox="0 0 76 40" style={{ display: "block", flexShrink: 0 }}>
        <rect x="0" y="12" width="76" height="16" rx="2" fill="#191d24" />
        <rect x="14" y="4" width="48" height="32" rx="5" fill={founded ? "#b59a5c" : "#878d96"} />
        <rect x="16" y="6" width="44" height="28" rx="4" fill={founded ? "#dcc489" : "#a9aeb7"} />
        <g transform="translate(38,20) scale(11)"><Mark band={c ? bandOf(c) : vv.id} color="#1a1e25" /></g>
        <circle cx="19" cy="9" r="1.5" fill="#5f646c" /><circle cx="57" cy="9" r="1.5" fill="#5f646c" />
        <circle cx="19" cy="31" r="1.5" fill="#5f646c" /><circle cx="57" cy="31" r="1.5" fill="#5f646c" />
        {slashed && !(c && c.cutAsk) && (c && c.cut ? asLines(c.cut, 38, 20, 48, 32).map((l, i) => <path key={i} d={l.d} fill="none" stroke={T.blood} strokeWidth={l.w} strokeLinecap="round" strokeLinejoin="round" />) : <line x1="12" y1="34" x2="64" y2="6" stroke={T.blood} strokeWidth="3.5" strokeLinecap="round" />)}
      </svg>
    );
  }

  /* ---------- INTRO ---------- */
  Object.assign(game, {
    begin, preview, 
    draft, setC, setLog, setScreen, setModal, setArrival, setArrivalLeaving, ageUp, c, setYearFlash, commit, 
    stageInvestiture, V, isLeader, endWar, EVENTS, die, cRef, setReview, ui, setDest, doTrain, spend, doDuty, 
    buy, availableJutsu, buyScroll, scrollTab, studyPick, artDo, settle, answerBroadcast, startBattle, warAct, 
    kageJutsu, learnForbidden, beastAct, council, resolveSpoils, stepDown, heirName, nextGeneration, 
    setWatchOut, reclaimSeat, joinAnbu, foundClan, landAct, clanDo, clanRaid, familyDo, famTab, setFamTab, toLove, bornClanAct, clanAct, CLAN_DOCTRINES, 
    studentAct, summitAct, akaPol, lifeUi, v12Act, v11Act, goTo, affair, setAffair, affairDo, feudDo, partyDo, squadDo, mindDo, meetPeers, mate, setMate, setEventId, openIron, 
    setHub, setLifeTab, setLandsTab, setLandPick, openWarRoom, warRoomAct, whyEl, whyOpen, setWhyOpen, 
    cityEl, accent, prisonersEl, softEl, fileBody, setFileTab, fileTab, fightFront, akatsukiAct, vaultAct, 
    setAmnestyFor, indictAct, indict, INDICT_CHARGES, setIndict, bookAct, ironAct, setIronStance, 
    setIronCase, setIronTab, setIronProv, ironCase, ironStance, ironProv, benchAct, setBenchRiders, 
    setBenchCase, freshBench, benchCase, benchRiders, removeFromRoll, kageCrisis, demoteOnRoll, courtAct, regAct, 
    daimyoAct, officeAct, leaveAnbu, anbuPromote, reanimPool, reanimate, terrorStrike, razeVillage, chooseEpithet, rule, 
    shadowKillOdds, buildList, pursue, startRaid, fieldUi, patrolUi, folkUi, startCanonMission, canonBeat, 
    startMission, setQuest, cinema, setBt, otsuAct, ritual, enterForm, playerMoves, 
    sealsNeeded, orderAlly, startProving, armTab, setArmTab, reanimUpkeep, openSealQTE, bt, sealQTE, evadeCost, 
    setSealQTE, answerSealQTE, sealQTETimer, guard, wayAsk, answerWay, surrender, takeWay, charTab, setCharTab, textSize, setTextSize, startAge, setStartAge, longNotes, setLongNotes, warnAttack, setWarnAttack, goAfter, attackAsk, answerAttack, tourAsk, setTourAsk, act, setTsukuFx, ITEM_DEF, flee, finishBattle, 
    killedBy, finishExam, quest, promote, joninOdds, defect, emigrate, seekPardon, 
    foundVillage, vName, setVName, akHunt, madaraChoose, 
    madaraSleep, eyeAction, socialize, setupStep, chakraCanvas, dropSheet, engineOn, setSetupStep, 
    setDraft, setPreview, clanOptions, rollPreview, Headband, skin, watchOut, namedHeir, setWatchSkip, 
    motion, watchTheWorld, watchSkip, setWatchAll, watchAll, playRelative, studyJutsu, bgMode, city, setCityLook, theme, 
    arrival, arrivalLeaving, dismissArrival, film, setFilm, cut, setCut, askLeave, luck, setLuck, opening, setOpening, minis, setMinis, drill, setDrill, train, screen, yearFlash, owner, ownerTap, setOwner, ironTaps, ripple, 
    feedRef, setStrikeSel, openExam, log, review, huntBounty, inl, setInl, dest, openPlace, setOpenPlace, seenPlace, setSeenPlace,
    startCrime, roadDo, setChronTab, btRef, closeSealQTE, castMove, sealMode, setSealMode, sealFull, setSealFull, choose, modal, totaUi, 
    setScrollTab, setEyeReplay, fightHost, wayUi, wayFight, raidStage, raidFight, cheat, 
    warSwitch, duelClanHead, clearUi, indictScopeOf, openIndict, openVault, amnestyFor, huntNamed, 
    setOpenFile, openFile, huntRemnant, secretWork, eventId, setChronBrowse, placeId, setPlaceId, setMapMode, 
    mapMode, wrFront, setWarTab, warTab, setBvFront, bvFront, setWrFront, peaceSel, setPeaceSel, hub, 
    planOpen, setPlanOpen, occUi, seatOpen, setSeatOpen, setRuleSec, timesSec, setTimesSec, lifeTab, 
    landsTab, landPick, setChronLimit, orgUi, chronFilter, chronBrowse, 
    setChronOpen, chronLimit, chronTab, setChronFilter, chronOpen, setHistTab, histTab, setHistVid, histVid, 
    next, setNext, dress, setDress, paper, setPaper, bare, setBare, you, setYou, setModal0, themeId, setThemeId, setUi, layout, setLayout, setBgMode, setMotion, setCinema, engineFailed, engineMode, 
    setEngineFailed, setEngineMode, touchFx, setTouchFx, traitFade, setTraitFade, 
    releaseSoul, huntOrg, 
    ruleSec, ironTab, summitAgenda, 
    setSummitAgenda, summitPick, setSummitPick, warPick, setWarPick, strikeSel, strikeGo, strikeTab, 
    setStrikeTab, hitFight, saveTrouble, setSaveTrouble, openSlot, newLifeIn, toTitle, resume, dropLife, slotNow: slotNow(), btCat, setBtCat, inspect, look, btNat, setBtNat,
  });

  now.game = game; /* for a report (ui/report.jsx) */
  const page = pagesOf(game); /* a window that cannot be drawn says so, and nothing else stops (ui/guard.jsx) */
  const FLY = luck ? <LuckFlight done={() => SystemS.luckLands(game)} /> : null;
  if (screen === "title") return <>{TitleS.titleScreen(game)}{FLY}</>;
  if (screen === "intro") return IntroS.introScreen(game);

  /* ---------- DEATH ---------- */
  if (screen === "dead" && c) return <>{DeathS.deadScreen(game)}{page(BeastFilmS.beastFilm, DROP.films9)}</>;
  if (!c) return null;

  /* ---------- PLAY ---------- */
  const ATMOS = AtmosphereS.atmosphere(game);
  const pw = power(c);
  Object.assign(game, { pw });
  const canAcademy = c.rank === 1 && c.age >= ownGradAge(c) && c.gradTry !== c.year;
  Object.assign(game, { canAcademy });
  const canExam = c.rank === 2 && c.age >= chuninAge(c) && c.examCooldown === 0 && !c.rogue && !c.founded;
  Object.assign(game, { canExam });
  const canJonin = c.rank === 3 && c.chuninYears >= 1 && !c.rogue && !c.founded;
  Object.assign(game, { canJonin });
  const canAnbu = canMask(c);
  Object.assign(game, { canAnbu });
  const anbuCapt = c.anbu && !c.anbu.captain && c.anbu.missions >= 3 && (pw >= 66 || postBar(c, "anbu").low);
  Object.assign(game, { anbuCapt });
  const anbuComm = c.anbu && c.anbu.captain && !c.anbu.commander && c.anbu.missions >= 8 && postBar(c, "head").ok;
  Object.assign(game, { anbuComm });
  const canElite = c.rank === 4 && c.joninYears >= 2 && !c.rogue && !c.founded && !mayTake(c, "head").no && headOdds(c) > 0;
  Object.assign(game, { canElite });
  const canKage = c.rank >= 4 && c.age >= 22 && c.standing >= 65 && !c.rogue && c.rank < 6 && !c.founded && !mayTake(c, "kage").no;
  Object.assign(game, { canKage });
  const hasPowers = c.beast || c.eye || c.summon || c.curse || c.specialty === "tai" || c.gates > 0 || pw >= 70;
  Object.assign(game, { hasPowers });
  const recent = ownLog(log).filter((e) => e.age >= c.age - 1);
  Object.assign(game, { recent });
  const itemCount = Object.values(c.items).reduce((a, b) => a + b, 0);
  Object.assign(game, { itemCount });

  /* the life thread: one spine down the years, every event hanging off the year it happened in */
  const feed = (arr) => {
    const out = []; let last = null;
    arr.forEach((e, i) => {
      if (e.age !== last) {
        last = e.age;
        out.push(
          <div key={"y" + i} className="flex items-center gap-2 pt-4 pb-1.5 sl-in" style={{ position: "relative" }}>
            <span style={{ width: 9, height: 9, borderRadius: 99, background: accent, boxShadow: "0 0 0 3px " + T.ink + ", 0 0 12px " + skin.glow, marginLeft: -4, flexShrink: 0 }} />
            <span style={{ color: accent, fontSize: 12, letterSpacing: ".22em", fontWeight: 800 }}>AGE {e.age}</span>
            <span style={{ color: T.dim, fontSize: 12, letterSpacing: ".14em" }}>{AH((c.birthYear || 0) + e.age)}</span>
            <span style={{ flex: 1, height: 1, background: "linear-gradient(90deg," + T.line + ",transparent)" }} />
          </div>
        );
      }
      const col = e.k === "g" ? T.good : e.k === "b" ? T.bad : e.k === "e" ? T.epic : T.text;
      const loud = e.k === "e";
      out.push(
        <div key={i} className="sl-in" style={{ position: "relative", paddingLeft: 14 }}>
          <span style={{ position: "absolute", left: 0, top: 10, width: 7, height: 1, background: loud ? col : T.line }} />
          <div style={{
            fontFamily: SERIF, color: col, fontSize: loud ? 15 : 14, lineHeight: 1.45,
            fontStyle: e.k === "n" ? "normal" : "normal", fontWeight: loud ? 600 : 400,
            padding: loud ? "5px 9px" : "3px 0", marginBottom: loud ? 3 : 0,
            background: loud ? "linear-gradient(90deg," + skin.glow + ",transparent)" : "none",
            borderLeft: loud ? "2px solid " + col : "none", borderRadius: loud ? 3 : 0,
          }}>{named(e.txt)}</div>
        </div>
      );
    });
    return out;
  };
  Object.assign(game, { feed });
  /* The houses, for both places that show them: the Records panel off the deck
     and the Histories panel off the life log. One definition, because two
     copies of a list this long drift apart the first time one is edited. */
  const Houses = () => {
    const state = (n2) => (c.extinct || []).includes(n2) ? "extinct"
      : (c.broken || []).includes(n2) ? "broken"
      : (c.myClan && c.myClan.name === n2) ? "yours"
      : n2 === c.clan ? "yours" : "standing";
    const order = { yours: 0, standing: 1, broken: 2, extinct: 3 };
    const list = Object.keys(CLAN_LORE)
      .map((n2) => ({ n: n2, st: state(n2) }))
      .sort((a2, b2) => order[a2.st] - order[b2.st] || a2.n.localeCompare(b2.n));
    return (
      <>
        <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-3">
          Where each house holds ground, how it got there, and the names the histories actually kept.
          {c.clan && CLAN_LORE[c.clan] ? " Yours is at the top." : ""}
        </div>
        {list.map(({ n: cn, st }) => {
          const lore = CLAN_LORE[cn];
          const cd = CLANS.find((x) => x.n === cn);
          const open = histClan === cn;
          const tone = st === "yours" ? T.gold : st === "extinct" ? T.blood : st === "broken" ? T.bad : accent;
          return (
            <div key={cn} className="mb-2" style={{ background: T.s0, border: "1px solid " + (open ? tone + "66" : T.line), borderRadius: 10, overflow: "hidden" }}>
              <button onClick={(e) => { ripple(e); setHistClan(open ? null : cn); }}
                style={{ width: "100%", textAlign: "left", background: "none", border: 0, cursor: "pointer", padding: "10px 12px" }}>
                <div className="flex justify-between items-baseline gap-2 flex-wrap">
                  <span style={{ fontFamily: SERIF, fontSize: 14, color: open ? tone : T.text }} className="font-bold">
                    The {cn}
                    {st === "yours" ? <span style={{ color: T.gold, fontSize: 12, letterSpacing: ".14em" }}> · YOURS</span> : null}
                    {st === "broken" ? <span style={{ color: T.bad, fontSize: 12, letterSpacing: ".14em" }}> · BROKEN</span> : null}
                    {st === "extinct" ? <span style={{ color: T.blood, fontSize: 12, letterSpacing: ".14em" }}> · GONE</span> : null}
                  </span>
                  <span style={{ color: T.dim, fontSize: 12 }}>
                    {cd && cd.kg ? cd.kg : "no bloodline"}{lore.names && lore.names.length ? " \u00b7 " + lore.names.length + " names" : ""} {open ? "\u2212" : "+"}
                  </span>
                </div>
                {!open && <div style={{ color: T.dim, fontSize: 12, marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{lore.seat}</div>}
              </button>
              {open && (
                <div style={{ padding: "0 12px 12px" }}>
                  <div style={{ color: T.gold, fontSize: 12 }} className="mb-2">{lore.seat}</div>
                  <div style={{ fontFamily: SERIF, fontSize: 12.5, lineHeight: 1.5, color: T.soft }}>{lore.past}</div>
                  {lore.names && lore.names.length ? (
                    <>
                      <div style={{ borderTop: "1px solid " + T.line, margin: "10px 0 8px" }} />
                      <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mb-2">THE NAMES THE HISTORIES KEPT</div>
                      {lore.names.map(([nm2, what], i) => (
                        <div key={i} className="mb-2" style={{ paddingLeft: 9, borderLeft: "2px solid " + tone + "55" }}>
                          <span style={{ fontFamily: SERIF, fontSize: 12.5, color: T.text }} className="font-bold">{nm2}</span>
                          <span style={{ color: T.dim, fontSize: 12, lineHeight: 1.45 }}> — {what}.</span>
                        </div>
                      ))}
                    </>
                  ) : null}
                </div>
              )}
            </div>
          );
        })}
      </>
    );
  };
  Object.assign(game, { Houses });

  const AB = ({ label, sub, onClick, disabled, badge, mark, tone, icon }) => {
    const key = tone || accent;
    return (
      <button onClick={(e) => { if (!disabled) { ripple(e); onClick && onClick(e); } }} disabled={disabled}
        className={"sl-ab text-left" + (disabled ? "" : " sl-card3")}
        style={{
          position: "relative", overflow: "hidden", color: key,
          background: disabled
            ? "linear-gradient(158deg, rgba(255,255,255,.02), rgba(0,0,0,.3))"
            : "linear-gradient(158deg," + T.s2 + " 0%," + T.s0 + " 34%, rgba(0,0,0,.34) 100%)",
          border: "1px solid " + (disabled ? "rgba(255,255,255,.05)" : key + "40"),
          boxShadow: disabled ? "none"
            : "inset 0 1px 0 " + T.edgeHi + ", inset 0 -2px 0 rgba(0,0,0,.55), 0 6px 18px " + T.shadow,
          opacity: disabled ? .5 : 1, borderRadius: 16,
          padding: "14px 13px 13px", cursor: disabled ? "not-allowed" : "pointer", minHeight: 86,
        }}>
        <span aria-hidden style={{ position: "absolute", inset: 0, borderRadius: 16, pointerEvents: "none",
          background: disabled ? "none" : "radial-gradient(130% 90% at 0% 0%, " + key + "22, transparent 62%)" }} />
        <span className="sl-mark" style={{ position: "absolute", right: 8, bottom: 6, opacity: disabled ? .05 : .18, pointerEvents: "none", transform: "translateZ(12px)" }}>
          <Icon name={icon || "records"} size={44} color={key} w={1.25} />
        </span>
        <span style={{ position: "relative", display: "flex", alignItems: "center", gap: 9 }}>
          <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 30, height: 30, borderRadius: 9,
            background: disabled ? "rgba(255,255,255,.04)" : key + "24",
            border: "1px solid " + (disabled ? "transparent" : key + "55"),
            boxShadow: disabled ? "none" : "inset 0 1px 0 rgba(255,255,255,.18), 0 0 14px " + key + "33" }}>
            <Icon name={icon || "records"} size={16} color={disabled ? T.dim : key} />
          </span>
          <span className="font-bold tracking-tight" style={{ color: disabled ? T.dim : T.text, fontSize: FS(13, 15), lineHeight: 1.18 }}>{label}</span>
        </span>
        <span style={{ color: disabled ? T.dim : T.soft, lineHeight: 1.32, position: "relative", display: "block", fontSize: FS(12, 12.5), overflowWrap: "anywhere" }} className="mt-1.5">{sub}</span>
        {badge ? <span style={{ position: "absolute", top: 9, right: 9, background: key, color: ON(), fontSize: 12, fontWeight: 800, borderRadius: 99, padding: "1px 7px", boxShadow: "0 0 14px " + key + "88" }}>{badge}</span> : null}
      </button>
    );
  };
  Object.assign(game, { AB });

  /* Every action in the game, as data rather than as markup. Two interfaces
     render this list in completely different shapes, and neither should be the
     place where "can I take students yet" is decided. */
  const acts = DeckS.deckActions(game);
  Object.assign(game, { acts });

  return (
    <div className={"sl-scale lay-" + layout} style={{ background: bgMode === "none" && !THEME.light ? "linear-gradient(180deg,#04050a 0%," + T.bg + " 42%,#030409 100%)" : T.bg, backgroundAttachment: "fixed", color: T.text, minHeight: "100dvh", fontFamily: UI, position: "relative" }}>
      {ATMOS}
      <NewStyles accent={accent} />
      <NextNav.Provider value={setModal}>
      <YearCtx.Provider value={{ c, turn: () => { setModal(null); ageUp(); } }}>
      {next && screen === "play" ? <NextHints bt={bt} /> : <HintLayer bt={bt} />}
      <NudgeLayer />
      {c && screen === "play" && !bt && <NameLayer game={game} />}
      <HintPop c={c} modal={modal} dest={dest} bt={bt} busy={!!(sealQTE || arrival || film || yearFlash || eyeReplay || tsukuFx || review || (bt && bt.showIntro))} />
      {page(SavesS.saveBanner)}
      {page(SavesS.savesModal)}
      {page(CutsS.cutsModal, DROP.cuts)}
      {page(HuntS.huntModal, DROP.hunt)}
      {page(SceneS.sceneModal, DROP.scene)}
      {page(WaysS.waysOverlay)}
      {page(CultureS.cultureModal)}
      {page(TreesS.treesModal)}
      {page(MindS.mindModal)}
      {page(PeersS.peersModal)}
      {page(LandsS.landsModal)}
      {page(BingoS.warnModal)}
      {page(ContractS.contractModal)}
      {page(DiscoverS.discoverModal)}
      {page(SquadS.mateModal)}
      {page(PartyS.partyModal)}
      {page(PartyS.kitModal)}
      {page(FeudsS.feudsModal)}
      <TourS.Tour game={game} />
      <LeadS.Lead game={game} />
      {page(TourS.tourModal)}
      {page(LeadS.timeModal)}
      {page(ChuninS.chuninModal, DROP.chunin)}
      {chakraCanvas}
        {dropSheet}
      {page(OverlaysS.bgModeOverlay)}
      {bgMode !== "none" && !theme.flat && (
      <div className="sl-atmos" style={{ position: "fixed", inset: "-8%", pointerEvents: "none", zIndex: 0,
        background: "radial-gradient(1200px 560px at 50% -10%," + skin.glow + ", transparent 62%), radial-gradient(760px 440px at 92% 104%," + skin.glow + ", transparent 70%), radial-gradient(600px 380px at 4% 40%," + skin.key2 + "22, transparent 68%)" }} />
      )}
      {!theme.flat && <div className="sl-grain" style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, opacity: .5 }} />}
      {!theme.flat && <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
        background: THEME.light ? "radial-gradient(120% 90% at 50% 45%, transparent 60%, rgba(90,70,40,.20) 100%)" : "radial-gradient(120% 90% at 50% 45%, transparent 55%, rgba(0,0,0,.55) 100%)" }} />}
      {page(OverlaysS.investitureOverlay, DROP.investiture)}
      {page(OverlaysS.eyeFlashOverlay)}
      {c.scene && c.scene.beat && <MadaraScene key={c.scene.beat + c.scene.y} s={c.scene} c={c} onChoose={madaraChoose} />}
      {c.tsuku && <TsukuyomiScene full onDone={() => commit((c2, L) => { c2.tsuku = null; P(L, "Everybody in the world is asleep under a red moon. Only you are awake, and somebody is standing behind you.", "e"); madaraTick(c2, L); })} />}
      {tsukuFx && !c.tsuku && <TsukuyomiScene key={tsukuFx} />}
      {(c.eyeAwake || eyeReplay) && (
        <EyeAwakening key={(c.eyeAwake || eyeReplay).stage + "-" + (c.eyeAwake || eyeReplay).y + (eyeReplay && !c.eyeAwake ? "r" : "")} a={c.eyeAwake || eyeReplay} c={c}
          onChoose={(side) => { if (!c.eyeAwake) { setEyeReplay(null); return; } commit((c2, L) => { eyeChoose(c2, L, side); madaraTick(c2, L); }); }} />
      )}
      {page(OverlaysS.momentOverlay)}
      {/* in the new interface a small thing gets a small notice; only the biggest kills still take the screen */}
      {page(OverlaysS.uiOverlay)}
      <PageSaid />
      {page(OverlaysS.killFlashOverlay)}
      {page(OverlaysS.arrivalOverlay, DROP.arrival)}{page(VillageFilmS.villageFilm, DROP.film)}{page(DrillS.drillPage, DROP.drill)}{page(CutS.cutOverlay, DROP.cut)}{page(LastS.lastOverlay, DROP.last)}{page(BeastFilmS.beastFilm, DROP.films9)}{FLY}
      {page(OverlaysS.yearFlashOverlay)}
      <div style={{ position: "relative", zIndex: 1 }}>
      <div style={{ height: 2, background: "linear-gradient(90deg," + accent + "," + skin.key2 + " 45%, transparent 78%)" }} />
      {DossierS.dossierPart(game)}

      {/* ---------- V13: A LIFE WORTH LIVING ----------
           Five destinations instead of a header with forty things in it. Home answers who you
           are, what matters and what to do next; the other four hold everything else, and
           every button opens the same screen, or runs the same action, it always did. */}
      {LifeS.lifeScreen(game)}

      {/* ---------- THE SCROLL ----------
           A different interface, not a different coat of paint. No dossier card,
           no two-across labeled tiles, no four-slot dock: one continuous column,
           the actions as a dense grid of seals you read by their mark, the life
           running underneath it as an unbroken record, and the year turned by a
           seal that floats over the whole thing wherever you have scrolled to. */}
      {ScrollS.scrollScreen(game)}

      {/* ---------- BATTLE ---------- */}
      {BattleS.battleScreen(game)}

      {/* ---------- QUEST BRIEF ---------- */}
      {page(QuestS.questModal, DROP.quest)}

      {/* ---------- EXAM ---------- */}
      {page(TrialS.trialModal, DROP.trial)}

      {/* ---------- SPECIALTY ---------- */}
      {c.pending === "specialty" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3" style={{ background: "rgba(4,5,8,.93)" }}>
          <div style={{ background: T.ink, border: "1px solid " + T.line, borderRadius: 14, maxHeight: "86vh", overflowY: "auto" }} className="w-full max-w-lg p-4">
            <div style={{ color: accent, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mb-1">CHOOSE YOUR PATH</div>
            <p style={{ color: T.dim, fontFamily: SERIF }} className="text-sm mb-3">Your {TT(c, "sensei")} asks what kind of shinobi you intend to be. Choose once.</p>
            {SPECIALTIES.map((s) => <Row key={s.id} label={s.n} sub={s.d} onClick={() => chooseSpecialty(s.id)} />)}
          </div>
        </div>
      )}

      {/* ---------- MODALS ---------- */}
      {modal === "history" && <Modal wide title="FULL HISTORY" accent={accent} onClose={() => setModal(null)}>{feed(log)}</Modal>}

      {page(TrainingS.trainModal)}

      {page(MissionsS.missionModal)}

      {/* ---------- THE SUMMIT: a board of targets, not a single fight ---------- */}
      {page(LawS.summitraidModal)}

      {page(SystemS.shopModal)}

      {page(ArmoryS.armoryModal)}
      {page(ThingsS.thingsModal)}
      {page(roomModal)}
      {page(RegisterS.registerModal)}

      {page(ProvingS.provingModal)}
      {page(FightHelpS.fightHelpModal)}

      {page(LoadoutS.loadoutModal)}
      {page(InspectS.inspectModal)}
      {page(AffairS.affairModal)}
      {page(MirrorS.mirrorModal)}
      {page(theirLookModal)}

      {page(TrainingS.scrollsModal)}


      {page(BeastsS.nineModal)}

      {page(RogueS.madaraModal)}

      {page(MissionsS.akhuntModal)}

      {page(PeopleS.peopleModal)}

      {page(RuleS.allegianceModal)}
      {page(newHomeModal)}
      {page(RuleS.hostileModal)}
      {page(CharacterS.charModal)}
      {page(CharacterS.recordModal)}
      {page(CharacterS.bodyModal)}
      {page(CharacterS.casesModal)}
      {page(CharacterS.nindoModal)}
      {page(WaysS.guideModal)}


      {page(SystemS.ownerModal)}


      {page(WarS.warModal)}

      {page(WorldS.bingoModal)}

      {page(PeopleS.clansModal)}

      {page(WorldS.recordsModal)}

      {page(MissionsS.anbuModal)}
      {page(hunterModal)}

      {page(WorldS.eventModal)}

      {page(MissionsS.boardModal)}

      {page(WorldS.mapModal)}

      {page(WorldS.storyModal)}

      {page(WarS.warroomModal)}

      {page(WorldS.hubModal)}

      {page(WorldS.newsModal)}

      {/* its own id: this and the life-log feed were both keyed on "history",
           so opening either one rendered both of them on top of each other */}

      {page(WorldS.landsModal)}

      {page(WorldS.chronicleModal)}

      {page(WorldS.historiesModal)}



      {page(TrainingS.otsuModal)}

      {page(TrainingS.ritualsModal)}

      {page(SystemS.lookModal)}

      {page(SystemS.changelogModal)}

      {page(WorldS.reanimModal)}

      {page(MissionsS.terrorModal)}

      {page(MissionsS.bountyModal)}

      {page(RuleS.settlementModal)}

      {page(PeopleS.myclanModal)}

      {page(PeopleS.myclanModal2)}

      {page(ClanS.clanModal)}
      {page(RealmS.realmModal)}
      {page(FamilyS.familyModal)}

      {/* the floating one: always within reach, never covering the feed. The
           Scroll carries its own age-up seal, so this would be a second one
           sitting on top of it. */}
      {page(DossierS.dossierPart2)}

      {page(QuestS.dilemmaModal, DROP.dilemma)}

      {page(MissionsS.canonmissionModal)}

      {page(BeastsS.beastModal)}

      {page(RogueS.akatsukiModal)}

      {page(LawS.vaultModal)}

      {page(LawS.rulebookModal)}

      {page(LawS.indictModal)}

      {page(IronS.ironModal)}
      {page(PrisonS.prisonModal)}

      {page(BenchS.benchModal)}

      {page(LawS.courtModal)}

      {page(PeopleS.villagerollModal)}

      {page(StudentsS.studentsModal)}
      {page(schoolModal)}

      {page(TrainingS.studyModal)}
      {page(inventModal)}{page(handModal)}

      {page(LawS.summitModal)}

      {page(WorldS.broadcastModal, DROP.broadcast)}

      {page(WarS.spoilsModal)}

      {page(RuleS.ruleModal)}

      {page(WarS.fieldModal)}

      {page(MissionsS.patrolModal)}

      {page(WalkS.folkModal)}
      <TellerView game={game} />

      {/* ---------- MORE: every screen in the game, in one organized place ---------- */}
      {page(SystemS.moreModal)}

      {page(MissionsS.strikeModal)}

      {page(MissionsS.hitModal, DROP.hit)}
      {page(MissionsS.raidModal, DROP.raid)}

      {page(PeopleS.profileModal)}
      </div>
      </YearCtx.Provider>
      </NextNav.Provider>
    </div>
  );
}

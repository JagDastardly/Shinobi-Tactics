/* The guided tutorial. Chapters open as a life reaches them, and each is a few steps done by playing.
   A chapter: { id, n, when(g): may it start by itself, needs: said when it cannot be started by hand, can(g), steps }
   A step:    { at: a selector, or several, to point at.  t, d: what to say, or a function of g.  go(g): bring it on screen if it is not there
                done(g, was): true once the player has done it. Without done, the card has a Next button }
   g is the game; was is what start(g) saw when the step began. The card itself is ui/tour.jsx.
   40 steps is the limit for all of it. tests/v175.cjs counts them and plays every one. */
const tab = (g, k) => { g.setModal("char:" + k); };
const seen = (g) => ({ year: g.c.year, work: (g.c.yr || {}).work || 0, people: g.c.time ? g.c.time.people : 0, actions: g.c.actions, study: !!g.c.study, bt: !!g.bt, turn: g.bt ? g.bt.turn || 1 : 0 });
const home = (g) => { g.setModal(null); g.setDest("home"); };
export const start = seen;
export const TOUR = [
  { id: "you", n: "Your Shinobi", basic: true, when: () => true, can: () => true, steps: [
    { at: '[data-dest="character"]', t: "This is where you are", d: "Everything about you is on the Character page. Open it.", go: home, done: (g) => g.dest === "character" },
    { at: ".ch-traits", t: "Your traits", d: "Green helps you, red holds you back, and gold is your temperament. Point at one, or press and hold, to see what it does. They are always here.", go: (g) => tab(g, "overview") },
    { at: '[data-char-tab="skills"]', t: "Your skills", d: "Eight of them, graded from F to SSS. Open the Skills tab to see how far each has come.", go: (g) => tab(g, "overview"), done: (g) => g.dest === "character" && g.charTab === "skills" },
    { at: ".ch-nums", t: "Your numbers", d: "Health carries into fights, so going in hurt means starting hurt. Standing is what your village thinks of you. Any word here explains itself if you point at it.", go: (g) => tab(g, "overview") },
  ] },
  { id: "year", n: "A Year", basic: true, when: (g) => g.c.age >= 4 && g.c.actions > 0, can: (g) => g.c.age >= 4 && g.c.actions > 0, needs: "From four years old, with time left in the year.", steps: [
    { at: ".tb", t: "What a year is made of", d: "Each dot is one action. Use Training to improve a skill or study a technique, and People to spend time with somebody. You get new ones every year.", go: home },
    { at: '[data-do="train"]', t: "Train", d: "Open this to choose what to practise.", go: (g) => tab(g, "skills"), done: (g) => g.modal === "train" || !g.hasOwn },
    { at: ".sl-modal-sheet", t: "Choose one", d: "Each says which skills it raises. Pick whichever you like.", go: (g) => g.setModal("train"), done: (g, w) => ((g.c.yr || {}).work || 0) > w.work || !g.hasOwn },
    { at: '[data-row]', t: "Spend time with somebody", d: "Close bonds make training easier and steady you in a fight. Choose somebody. The first person is marked.", go: (g) => tab(g, "bonds"), done: (g, w) => g.c.actions < w.actions || g.c.actions < 1 || !g.canPeople },
    { at: ".v13-adv", t: "End the year", d: "When you have done what you want, advance the year. Time you did not use is gone.", go: home, done: (g, w) => g.c.year > w.year },
  ] },
  { id: "school", n: "The Academy", when: (g) => g.c.rank === 1 && !!g.hasOwn, can: (g) => g.c.rank >= 1 && !!g.hasOwn, needs: "Once you are at the Academy, with training left in the year.", steps: [
    { at: '[data-do="study"]', t: "Learn a technique", d: "Training raises skills. Studying teaches you techniques to use in a fight. Open it.", go: (g) => tab(g, "skills"), done: (g) => g.modal === "study" || !!g.c.study },
    { at: ".sl-modal-sheet", t: "Pick something to work on", d: "It can take more than one Training action. Your progress is kept.", go: (g) => g.setModal("study"), done: (g) => !!g.c.study || (g.c.jutsu || []).length > 0 || !g.hasOwn },
    { at: '[data-do="trees"]', t: "Your trees", d: "Missions, exams, training and people bring you skill points, and you spend them here. Each step gives you something new that you can do.", go: (g) => tab(g, "skills") },
    { at: "[data-wall]", t: "Limits", d: "The upright line on the bar is where training stops. Going past it takes a breakthrough, and those come from what you do: missions, exams and hard fights.", go: (g) => tab(g, "skills") },
    { at: '[data-term="natures"]', t: "Your releases", d: (g) => ((g.c.natures || []).length ? "These are the elements that your chakra can turn into. You were born with them. The wheel shows what each one beats." : "When you are eight, the chakra paper shows which elements your chakra can turn into. They will be shown here, on the Skills page."), go: (g) => tab(g, "skills") },
    { at: '[data-term="bond"]', t: "Close bonds", d: "People at 70 or more count as close. The more of them you have, the easier everything comes.", go: (g) => tab(g, "bonds") },
  ] },
  { id: "clan", n: "Your Clan", when: (g) => !!g.c.keep && g.c.age >= 8 && !g.c.rogue, can: (g) => !!g.c.keep, needs: "Once your clan has given you something to look after, at about eight.", steps: [
    { at: '[data-char-tab="clan"]', t: "Your clan", d: "Every clan has something of its own. Open the Clan tab.", go: (g) => tab(g, "overview"), done: (g) => g.dest === "character" && g.charTab === "clan" },
    { at: '[data-clan-card="year"]', t: "One decision a year", d: "Here is what you can do about your clan this year. You can choose one of them. What it costs is written next to it, and you can also let the year pass.", go: (g) => tab(g, "clan") },
    { at: '[data-clan-card="goal"]', t: "The Clan's Goal", d: "It takes several lives. Your children go on where you stop.", go: (g) => tab(g, "clan") },
  ] },
  { id: "fight", n: "First Fight", basic: true, when: (g) => g.c.rank >= 1 && g.c.age >= 8 && !g.c.pending && !g.c.nindoAsk, can: (g) => g.c.rank >= 1, needs: "From the Academy on.", steps: [
    { at: null, t: "A practice fight", d: "It costs nothing, and losing it does not hurt you.", act: ["Start the fight", (g) => g.startProving("practice", "classmate")], done: (g) => !!g.bt },
    { at: ".bt-intent, .tc-guess, .tc-top", t: "What they are about to do", d: (g) => (g.bt && g.bt.mode === "grid" ? "The faces along the top are the order everybody acts in. Point at an opponent on the field to see what they are preparing." : "Your opponent shows it before they do it. Guard against something heavy. Interrupt a technique while it is forming."), in: "fight" },
    { at: ".tc-canvas, .bt-cats", t: "Your turn", d: (g) => (g.bt && g.bt.mode === "grid" ? "Move and act once each, in either order. Blue tiles are where you can walk. Hits from behind land harder." : "Techniques are sorted by kind. Each says what it costs in chakra and what it does."), in: "fight" },
    { at: ".bt-cats, .bt-side, .tc-side", t: "Do something", d: "Take a turn: a strike, a technique, or a guard.", in: "fight", done: (g, w) => !g.bt || (g.bt.turn || 1) > w.turn },
    { at: ".bt-poise, .tc-nums", t: "Composure", d: "Every hit wears down how steady somebody is. When it breaks they lose a turn, and everything lands harder.", in: "fight" },
    { at: null, t: "Finish it", d: "Win, or withdraw if you have seen enough.", in: "fight", done: (g) => !g.bt },
  ] },
  { id: "genin", n: "Genin", when: (g) => g.c.rank >= 2 && !g.c.pending && !g.c.nindoAsk && !g.c.rogue, can: (g) => g.c.rank >= 2 && !g.c.rogue, needs: "Once you are a Genin.", steps: [
    { at: '[data-do="nindo"]', t: "Your Nindō", d: "Your Ninja Way is here, with what your life has been about so far and any long goal you set yourself.", go: (g) => tab(g, "overview") },
    { at: '[data-char-tab="bonds"]', t: "Your squad", d: "You are on a squad now. See who they are.", go: (g) => tab(g, "overview"), done: (g) => g.dest === "character" && g.charTab === "bonds" },
    { at: ".sq-m", t: "Trust and Respect", d: "Trust is whether they like you, and Respect is whether they would follow you. Together they decide who comes on missions. Press somebody to see what you can do.", go: (g) => tab(g, "bonds") },
    { at: ".ch-mir", t: "How you look", d: "Clothes, hair, and the headband of your village, which you can wear in six ways. Anything still locked says how to earn it.", go: (g) => tab(g, "overview") },
    { at: '[data-dest="explore"]', t: "Out into the village", d: "Explore is every place you can go.", go: home, done: (g) => g.dest === "explore" },
    { at: '[data-place="desk"]', t: "The Mission Desk", d: "Missions bring money, standing and breakthroughs. D-ranks are safe. From C up there is a fight at the end.", go: (g) => { g.setModal(null); g.setDest("explore"); } },
  ] },
  { id: "name", n: "Making a Name", when: (g) => g.c.rank >= 3 && !g.c.rogue && !g.c.pending, can: (g) => g.c.rank >= 3, needs: "Once you are a Chunin.", steps: [
    { at: ".self-top", t: "Breakthroughs", d: "You have earned some by now. Any skill standing at its limit has a button to break through it.", go: (g) => tab(g, "skills") },
    { at: '[data-char-tab="combat"]', t: "Battle techniques", d: "You will soon know more than you can bring to a fight. Choose which here.", go: (g) => tab(g, "skills"), done: (g) => g.dest === "character" && g.charTab === "combat" },
    { at: '[data-char-tab="arts"]', t: "Hidden Arts", d: "Rare powers have paths. Search for one here, and for a teacher. Follow one path at a time.", go: (g) => tab(g, "combat"), done: (g) => g.dest === "character" && g.charTab === "arts" },
    { at: '[data-do="study"]', t: "Create a jutsu", d: "You can make techniques of your own now. It is at the top of Study Techniques.", go: (g) => tab(g, "skills") },
    { at: '[data-char-tab="career"]', t: "Your career", d: "Promotions, the ANBU, duties and a profession are all here, with what each one needs.", go: (g) => tab(g, "combat"), done: (g) => g.dest === "character" && g.charTab === "career" },
  ] },
  { id: "world", n: "The Wider World", when: (g) => (!!g.c.war && g.c.rank >= 2) || g.c.rank >= 4, can: (g) => g.c.rank >= 2, needs: "Once you are a Genin.", steps: [
    { at: '[data-dest="world"]', t: "The world goes on without you", d: "Wars, Kage, clans and countries all move by themselves. Open World to see how it stands. The Times is the news, and ongoing matters lists the worst first.", go: home, done: (g) => g.dest === "world" },
    { at: '[data-do="allegiance"]', t: "Who you serve", d: "Allegiance is where you move village, leave, come back or found your own. None of it is hidden, and none of it is easy to undo.", go: (g) => tab(g, "career") },
  ] },
  { id: "line", n: "Your Line", when: (g) => (g.c.kids || []).some((k) => !k.dead), can: (g) => (g.c.kids || []).length > 0, needs: "Once you have a child.", steps: [
    { at: '[data-do="family"]', t: "Your family", d: "Open it to see your child, and to spend time bringing them up.", go: (g) => tab(g, "bonds"), done: (g) => g.modal === "family" },
    { at: ".sl-modal-sheet", t: "Raising a child", d: "What you teach them, and how, becomes part of who they are. You can go on as one of them when this life ends, or earlier, once they are grown.", go: (g) => g.setModal("family") },
    { at: '[data-do="line"]', t: "Lineage", d: "Everybody you have played is kept here. Deeds and family strengths stay for good, and legacy points are spent on the next life.", go: (g) => tab(g, "bonds") },
  ] },
];

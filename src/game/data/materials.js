/* What things are made of. `from` is a hint for the player; systems/spoils.js decides the odds. */
export const MATERIALS = {
  iron:    { n: "Iron Scrap", t: 1, d: "Bent kunai, broken plate.", from: "Anybody carrying steel" },
  hide:    { n: "Hide", t: 1, d: "Needs a week in salt.", from: "Beasts and bandits" },
  herb:    { n: "Mountain Herbs", t: 1, d: "Three kinds. One of them is a weed.", from: "Anywhere outdoors" },
  paper:   { n: "Seal Paper", t: 1, d: "It takes ink and does not let go.", from: "Shinobi with villages" },
  powder:  { n: "Black Powder", t: 1, d: "Keep it away from the stove.", from: "Bandits, missing-nin, bombers" },
  cedar:   { n: "Seasoned Cedar", t: 2, d: "Light, and it does not warp.", from: "Puppeteers and samurai" },
  silk:    { n: "Spider Silk", t: 2, d: "Stronger than the wire you were issued.", from: "Hunters and trackers" },
  gland:   { n: "Venom Gland", t: 2, d: "Do not press it.", from: "Beasts, puppeteers, poisoners" },
  steel:   { n: "Chakra Steel", t: 2, d: "It rings a half-tone higher when you hold it.", from: "Jonin and samurai" },
  ink:     { n: "Blood Ink", t: 3, d: "Nobody writes what kind of blood on the label.", from: "Sealing masters and ANBU" },
  core:    { n: "Nature Core", t: 3, d: "A stone that is still, very slightly, a storm.", from: "Kage-level opponents" },
  chain:   { n: "Adamantine Link", t: 4, d: "One link. It took a legend to break it off.", from: "Legends" },
};

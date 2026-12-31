/* What somebody does when the others have gone (systems/afterward.js). By what it is about, and by what they do with a feeling (MASKS in data/moods.js).
     picture | what comes next in it | the text      The picture is a line as in data/decisionPics.js, with q for the one it is about
   {F} is the first name, {D} the one who has died. {he} {him} {his} {He} {His} follow from {F}. Results first, plain words, and nothing that only hints at what happened */
const L = (t) => t.trim().split("\n").map((l) => { const i = l.indexOf(" :: "), j = l.indexOf(" :: ", i + 4); return { pic: l.slice(0, i), next: l.slice(i + 4, j), t: l.slice(j + 4) }; });
export const AFTER = {
  grief: {
    anger: L(`
land train|night||q 500 angry fists|||rain :: 2.8|q grief kneel knees :: At night {F} went to the training ground and hit the posts until {his} hands bled. Then {he} sat down between them and cried for {D}. Nobody saw it.
grave|dawn||q 390 angry fists| :: 3|q grief kneel brow :: {F} had shouted at the men who dug the grave, because it was not straight. When everybody had gone, {he} came back, and knelt at the grave of {D} until it was dark.`),
    cold: L(`
grave|dawn||q 390 guarded cross| :: 3.4|q grief low :: {F} had said that shinobi die, and had gone home. After dark {he} went back to the grave of {D}, and stayed there until the morning.
home|night||q 420 guarded cross|table 610 404 74 :: 3.2|q grief low :: {F} does not talk about it. {His} neighbor says that the light burned all night, and that there were two cups on the table. One of them was for {D}.`),
    smile: L(`
land village|evening||q 470 brave|||rain :: 2.6|q grief brow :: {F} had made everybody laugh on the way home. When {he} was alone {he} stopped, held on to a wall, and cried for {D}.
home|night||q 420 brave|table 610 404 74 :: 3|q grief wring :: At supper {F} told the story of how {D} fell into the river, and everybody laughed. Afterward {he} sat in the kitchen in the dark until the morning.`),
    duty: L(`
office|night||q 400 guarded back|desk 640 395 100,scroll 620 318 44 :: 3|q grief brow :: {F} wrote the report about the death of {D}, signed it, and locked the door. {He} did not come out again for an hour.
grave|dawn||q 390 guarded back| :: 3.2|q grief kneel brow :: {F} had stood straight until the last of the others was gone. Then {he} knelt down at the grave of {D} in the rain, and cried.`),
  },
  /* the same for you */
  yours: {
    anger: L(`land train|night||me 500 angry fists|||rain :: 2.8|me grief kneel knees :: At night you went to the training ground and hit the posts until your hands bled. Nobody was there, and you cried for {D} at last.`),
    cold: L(`home|night||me 420 guarded cross|table 610 404 74 :: 3|me grief low :: You had told everybody that you were fine. At home you put two cups on the table, and then you remembered that {D} is not coming anymore.`),
    smile: L(`land village|evening||me 470 brave|||rain :: 2.6|me grief brow :: You had made the others laugh on the way home. When you were alone, you sat down on the steps of somebody's house and cried for {D}.`),
    duty: L(`grave|dawn||me 390 guarded back| :: 3|me grief kneel brow :: You had written the letters, paid for the flowers and thanked everybody. When there was nothing left to do, you went back to the grave of {D} and cried.`),
  },
  joy: {
    anger: L(`land village|evening||q 480 guarded cross| :: 2.8|q glad hang :: {F} had said that it was nothing, and had walked off. Around the next corner {he} stopped, and smiled.`),
    cold: L(`land post|evening||q 480 guarded cross| :: 3|q content hang :: {F} had only nodded. The guard at the gate says that {he} was whistling on the way home, and that nobody has ever heard {him} do that.`),
    smile: L(`home|evening||q 430 content hang|table 610 404 74 :: 3|q relieved heart :: {F} had made a joke about it, as {he} always does. At home {he} sat down and cried a little, because it had meant more to {him} than {he} wanted to say.`),
    duty: L(`office|evening||q 400 guarded back|desk 640 395 100,scroll 620 318 44 :: 3|q glad heart :: {F} had thanked you and gone back to work. There are three mistakes in the report that {he} wrote that evening, and {he} has never made one before.`),
  },
  hurt: {
    open: L(`land village|evening||q 480 sad low| :: 3|q grief brow :: {F} cried on the way home, and did not care who saw it.`),
    anger: L(`land train|night||q 500 angry fists| :: 3|q sad hang :: {F} threw kunai at a post until there were none left. Then {he} went home without picking them up.`),
    cold: L(`home|night||q 430 guarded cross|table 610 404 74 :: 3.2|q sad low :: {F} had said that it did not matter. At home {he} put away everything that you had ever given {him}.`),
    smile: L(`land village|evening||q 480 brave|||rain :: 2.8|q sad low :: {F} had laughed about it in front of the others. On the way home {he} did not say a word to anybody.`),
    duty: L(`office|evening||q 400 guarded back|desk 640 395 100,scroll 620 318 44 :: 3|q sad low :: That evening {F} asked for the next mission, and for somebody else to go with.`),
  },
};

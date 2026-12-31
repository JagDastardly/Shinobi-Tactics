/* What a country does in its own way, so that the same event looks and reads differently in the Land of Wind and in the Land of Snow (core/where.js decides in which country something happens).
     RITE    where people marry: the words, and the picture (stage and place|time|things behind|things in front|weather)
     REST    where they bury their dead: the words, what the sky does on that day, and what is drawn in front of everybody
   Somebody who lives in a village that a player has made does it as the country does in which it lies */
export const RITE = {
  konoha: ["in the garden behind the shrine", "land shrine|evening|lamp 230 186 20,lamp 770 186 20||clear"],
  suna: ["beside the great well, after sunset, when the sand is cool", "land village|evening|lamp 210 186 20,lamp 500 170 18,lamp 790 186 20|well 366 392 92|clear"],
  kiri: ["at the shrine of the harbor, while the boats carry lanterns", "land harbor|evening|torii 530 394 300,lamp 180 190 20,lamp 830 190 20||fog"],
  kumo: ["on the highest terrace, above the clouds", "land pass|evening|torii 530 394 300,lamp 210 186 20,lamp 800 186 20||clear"],
  iwa: ["between the oldest stones of the country", "land gorge|evening|torii 530 394 300,lamp 210 186 20,lamp 800 186 20||clear"],
  ame: ["under a roof of paper umbrellas, because it is raining", "land village|evening|wagasa 500 150 420,lamp 160 196 18,lamp 850 196 18||rain"],
  taki: ["on the bank below the great falls", "land river|evening|torii 530 394 300,lamp 210 186 20,lamp 800 186 20||clear"],
  kusa: ["in a clearing between the bamboo", "land bamboo|evening|torii 530 394 300,lamp 210 186 20,lamp 800 186 20||clear"],
  yu: ["beside the springs, under a hundred paper lanterns", "land springs|night|lamp 150 186 20,lamp 330 172 20,lamp 670 172 20,lamp 860 186 20||clear"],
  oto: ["between the rice fields, with drums", "land fields|evening|torii 530 394 300,lamp 210 186 20,lamp 800 186 20||clear"],
  uzu: ["on the beach, when the tide is out", "land harbor|evening|torii 530 394 300,lamp 210 186 20,lamp 800 186 20||clear"],
  yuki: ["in the snow, between two large fires", "land snow|evening|torii 530 394 300|fire 180 404 74,fire 840 404 74|snow"],
  iron: ["in the yard of the castle, in the snow", "land snow|evening|torii 530 394 300|fire 180 404 74,fire 840 404 74|snow"],
};
export const REST = {
  konoha: ["on the hill behind the shrine", "it has been raining since the morning", "rain"],
  suna: ["at the foot of the cliffs, where the sand does not reach", "the wind has not stopped since the morning", "sand"],
  kiri: ["on the island across from the harbor", "the fog has not lifted all day", "fog"],
  kumo: ["on a ledge above the clouds", "it is very cold", "fog"],
  iwa: ["between the standing stones outside the gate", "the wind is full of dust", "sand"],
  ame: ["beside the lake", "it is raining, as it does on most days", "rain"],
  taki: ["on the bank below the falls", "it has been raining since the morning", "rain"],
  kusa: ["at the edge of the tall grass", "the wind goes through it without a pause", "leaves"],
  yu: ["under the red maples above the springs", "their leaves are falling", "leaves"],
  oto: ["on the hill behind the rice fields", "it has been raining since the morning", "rain"],
  uzu: ["on the cliff above the sea", "a storm is coming in", "rain"],
  yuki: ["under the pines, where fires had to thaw the ground first", "it is snowing", "snow"],
  iron: ["behind the castle, where fires had to thaw the ground first", "it is snowing", "snow"],
};
/* A place that a country does not have. Something that happens at sea stays at sea if the text says so (WORDS) */
export const INSTEAD = {
  suna: { forest: "dunes", bamboo: "dunes", marsh: "dunes", snow: "dunes", harbor: "dunes" }, iwa: { forest: "pass", bamboo: "pass", marsh: "gorge", harbor: "river", dunes: "gorge" }, yuki: { forest: "snow", bamboo: "snow", marsh: "snow", fields: "snow", dunes: "snow" }, iron: { forest: "snow", bamboo: "snow", marsh: "snow", fields: "snow", harbor: "river" },
  ame: { forest: "marsh", bamboo: "marsh", harbor: "marsh", dunes: "marsh" }, kusa: { forest: "bamboo", harbor: "river", dunes: "bamboo" }, taki: { harbor: "river", dunes: "gorge" }, kumo: { marsh: "pass", dunes: "pass" }, kiri: { dunes: "marsh" }, oto: { dunes: "fields" }, konoha: { dunes: "wild" },
};
export const WORDS = { forest: /\b(forest|woods?|trees?|branch)\b/i, harbor: /\b(harbors?|ships?|boats?|sea|sail\w*|islands?|docks?|pier|beach|port|water|coast)\b/i, marsh: /\b(marsh|swamp|reeds?|mud)\b/i, fields: /\b(fields?|rice|farm\w*|harvest)\b/i, bamboo: /\bbamboo\b/i, dunes: /\b(dunes?|desert|sand)\b/i, snow: /\bsnow\b/i, river: /\b(rivers?|bank|ford|ferry|bridge)\b/i };

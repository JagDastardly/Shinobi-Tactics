/* Who decides what happens next. Each of them looks at the same life and at the same list of things that could happen this year, and chooses differently (systems/storyteller.js).
   This is groundwork: "none" is what everybody plays with, and it changes nothing. There is no page for the others yet
     n, d     name and one line
     want     (x) => how much pressure this life should have this year, from 0 to 100. x: { y: years since it began, age, p: the pressure now, last: years since the last peak, r: a number from 0 to 1 that belongs to this year }
     room     [the fewest, the most] scenes in one year
     rest     after a year over 70 this many years are quiet, whatever is waiting
     mood     what each mood is worth        about    what each subject is worth
     same     how much more it counts if it is about somebody who was in a scene in the last years. Over 1 a story goes on, under 1 everybody gets a turn
     chance   how much is left to luck: 0 takes the best one, 1 takes any
     keep     for how many years something that was not chosen stays on the list
   To add one: an entry here */
const wave = (y, long, low, high) => low + (high - low) * Math.max(0, Math.sin(((y % long) / long) * Math.PI * 0.9));
export const TELLERS = {
  none: { n: "Nobody", d: "Whatever comes first happens first." },
  /* the pressure rises over five to seven years, breaks, and then everybody may rest */
  rising: { n: "The Dramatist", d: "It gets harder and harder until something breaks, and then there is peace for a while.", want: ({ y, last }) => (last < 2 ? 12 : wave(y, 7, 22, 84)), room: [0, 2], rest: 2, mood: { light: 1, warm: 1.1, tense: 1.2, dark: 1 }, same: 1.5, chance: 0.25, keep: 3 },
  /* long years of ordinary life. Something bad is rare, and it is announced */
  calm: { n: "The Grandmother", d: "Long quiet years with the people you know. Bad things are rare, and never two at a time.", want: ({ y }) => wave(y, 12, 10, 46), room: [0, 2], rest: 4, mood: { light: 1.5, warm: 1.6, tense: 0.7, dark: 0.35 }, about: { friends: 1.2, family: 1.3, child: 1.3, village: 1.3, love: 1.2, crime: 0.6, war: 0.6 }, same: 1.3, chance: 0.35, keep: 4 },
  /* anything, at any time. Three quiet years, or two disasters in one */
  wild: { n: "The Gambler", d: "Anything can happen at any time, and nothing has to happen at all.", want: ({ r }) => r * 100, room: [0, 2], rest: 0, mood: {}, same: 1, chance: 1, keep: 1 },
  /* one thread until it ends: the same people again and again */
  thread: { n: "The Letter Writer", d: "Few people, and everything that ever happened between you. What has begun is told to its end.", want: ({ y }) => wave(y, 9, 20, 66), room: [1, 2], rest: 1, mood: { warm: 1.3 }, about: { friends: 1.3, love: 1.2, enemy: 1.3, past: 1.4, family: 1.2 }, same: 3.2, chance: 0.15, keep: 6 },
};

# How the game talks

`npm run words` checks the rules a machine can check. The rest is judgement.

1. **Say what happened, in whole sentences.** A result line is: what was done, what came of it, and one detail if there is a good one. Then stop. A short last sentence that explains, sums up or lands a blow is where the trouble usually is.
2. **Do not tell the player what to feel, or what everybody thinks.** Who came, who left and what they carried will do it.
3. **Promise nothing the game does not remember.** "They will remember this" needs something that remembers it.
4. **Count people.** Use the living members of a squad by name. Do not write "the three of you" or "all three" unless the code has counted three.
5. **Different registers.** Training is short. Fights are physical. The Times is a newspaper. Court is formal. Interface text says what a button does and what it costs, and is never clever.
6. **People speak for themselves.** Scenes in `systems/arcs.js`, `childhood.js`, `family.js` and `rival.js` are the standard: somebody wants something, does something small and odd, and leaves. Jokes belong to people, not to the narrator.
7. **No em dashes.** A full stop, a comma or a colon.
8. **Cut before you rewrite.** Most lines were good one sentence earlier.
9. **A description says what the thing is.** The first sentence of a trait, a Deed, a habit or an item has to make sense to somebody who cannot see the name. A second sentence gives a use, a cost or a fact about it, or is left out.
10. **A heading is the name of the thing.** One to three words, a noun: Type, Release, Effects, Form, Material, Color, Size, Name. Never a question or a clause ("What it is made of", "How big a show"). The same goes for the choices under it: Small, Medium, Large. If a player would have to click it to find out what it is, it has the wrong name. Jokes are for events, not for controls.
11. **Hints are clear sentences about the thing they hint at.** A riddle nobody can use is not a hint.
12. **Leave nothing for the reader to complete.** "From forty paces" is not a sentence. "Fights from a distance with Fire Release" is.
13. **Say what a fact means when it is not obvious.** "Shows unusual mercy toward weaker opponents" comes first, and the example follows.
14. **Use the ordinary words for a thing.** People go missing in action during an ambush. They do not "not report".
15. **Join sentences that belong together,** with because, but, so, when or after. A line cut short to sound heavy is still drama.
16. **Check the logic.** Who knows this, how do they know it, and does the next sentence contradict it?
17. **Every fact in a line comes from something the game has recorded,** or is something that nothing later can contradict.
18. **Call people and places what they are.** The Hokage, the council, the mission desk. "The tower" meant all three, and nobody who had not written it could know. The game no longer uses it.
19. **A summary stands by itself.** Whoever reads one line in the log, a year later and without the window it came from, can tell who it was, what the problem was, what you did and how it ended. Not: "The village is still there." But: "You talked the owner of the dam into opening it, and the village has water again." If the interesting part is a small detail, it comes after the facts and never instead of them.
20. **Names are written like titles.** Techniques, skills, traits, steps, projects and terms: every word begins with a capital, apart from small joining words in the middle (a, an, the, and, or, but, of, to, in, on, at, by, for, as, from, with, into, over, near). "Will of Fire", "Spar with Your Squad", "Bone Under the Skin". A small word that belongs to the verb is not small: "Take Over an Injury", "Pass On a Favor". Sentences, buttons and pieces of clothing stay as they are. `npm run words` checks the lists that hold names.
21. **A detail that means something says what it means.** "His hands are very clean" leaves the player to guess. "He has a knife under his coat" does not. The same goes for "something dark", "for now", "or so it seems" and every line that only suggests.
22. **The cause comes first, then the result.** "The money arrives a day too late, and Riku is killed." Not the death first and the reason afterwards.
23. **Say who does it, and to whom.** In a scene with two sides, every sentence names the side. "They lose you in the dark" is wrong as soon as you play the other side.
24. **No person is summed up in a feeling.** Not "nobody notices how quiet he is alone". Say what somebody does: "He cheers the other two up on the way back."
25. **A button says what you do, and its note says what it costs and what it can bring.** What happens if it fails belongs there too, when that is a choice somebody would regret. A choice whose result cannot be guessed is a coin, not a choice.
26. **Two choices are rarely enough,** and none of them is only there to be wrong. If one answer is always right, the others need something of their own.
27. **People talk like people.** One thought, in the words of somebody of their age and temperament. A speech that explains the scene is not something a person says. Nobody speaks in proverbs.
28. **A joke may happen once.** A line that is funny is not funny the third time, and the log is read again. If a line can come up often, it is plain, or there are several.
29. **The same thing has the same name everywhere:** on the button, in the log, in the guide and in the changelog.

30. **What people say sounds spoken.** People say "don't", "I'll" and "can't". Somebody who speaks formally has a reason for it, such as a rank or a report. The narrator does not use short forms.
31. **Nobody says the name of a button.** The button is called A Second Cart. The student says "I'll drive the empty cart if you want."
32. **Say only what is known.** If the game has recorded that an attack failed and not why, the sentence says that it failed. A guess belongs to somebody: "Rei thinks that the driver warned them."
33. **A kindness is not a loan.** Not everybody whom you helped comes back to repay you. Often it is enough that somebody remembers, and sometimes nothing comes of it.
34. **Not every custom has to prove a point.** A village that is dangerous may still have an ordinary lunch.
35. **What happened is decided first and written down as a fact, and the sentence is made from it.** No rule may ever look into a sentence to find out what happened.

36. **The last sentence says what came of it, or there is no last sentence.** The usual slip is one funny or wise remark at the end: "They know how to throw now, and you know how to duck." It reads well once and is tiring the second time. Look at the last sentence of every new line. If it is only there to be charming, it goes. If the result is missing, that is what belongs there.
37. **Do not explain a person by an odd detail.** A goose that is angry, a cat under a warm stone, somebody who sleeps with open eyes: one such detail in a whole life is charming, one in every line is a machine talking.
38. **A cause is named, not hinted at.** "The Nara and the Kamizuru have been in a feud since 981, because of a border fight, and they have recognized you." Whoever reads it knows who, why and since when.

**Before a text goes in,** read it once as somebody who sees only this line and has never played. Who is it about? What happened? Why? What can I do now? If one of these has no answer, the line is not finished. Then read it for sound: if it would fit on a film poster, take that sentence out.

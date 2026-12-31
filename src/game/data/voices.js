/* What people say in the moments that matter between you and them: after a fight, when they come back, when they change their mind. One voice for each kind of temperament.
   {why} is their reason in their own words, {pl} the place where it began, {n} the number of years since then. Rules for the lines: docs/WRITING.md */
export const VOICE_OF = { blunt: "hard", reckless: "hard", jealous: "sharp", greedy: "sharp", suspicious: "sharp", patient: "calm", stubborn: "calm", loyal: "warm", gentle: "warm", merciful: "warm", curious: "bright", charming: "bright" };
export const SAYS = {
  /* beaten, and still alive */
  down: {
    hard: ["“Well? Get on with it.”", "“You won. Do you want me to clap?”", "“If you want me to beg, you'll have to wait.”"],
    sharp: ["“What do you want for it? Everybody wants something.”", "“You were lucky. We both know that.”", "“Let me live and I'll give you names. You'll want them.”"],
    calm: ["“I have nothing left. Decide.”", "“I knew that it could end like this.”", "“My knife is in the left boot. I'm telling you so that you don't get hurt when you search me.”"],
    warm: ["“I won't run anymore. Please make it quick.”", "“If you see my sister, tell her that it was quick.”", "“If this is the end, please send my knife home to my family.”"],
    bright: ["“How did you do that, at the end? I've never seen it before.”", "“I'd offer you a drink, but I can't stand up.”", "“I had a very good plan for this evening, you know.”"],
  },
  /* asked why they keep coming */
  why: {
    hard: ["“{why}. Did you think that I'd forget it?”", "“You know exactly why. {why}.”"], sharp: ["“{why}. And afterward nobody even said your name to me without laughing.”", "“{why}. Do you know what it cost me? You've never asked.”"], calm: ["“{why}. I've thought about it every day since then.”", "“{why}. I gave my word that I'd answer for it.”"],
    warm: ["“{why}. There were people who counted on me, and I had to go home and tell them.”", "“{why}. I've tried to let it go. I have really tried.”"], bright: ["“{why}. It sounds small when I say it out loud, doesn't it?”", "“{why}. And then it became a habit, looking for you. I don't know what I'd do on Sundays without it.”"],
  },
  /* let go, and grateful enough to stop */
  thanks: {
    hard: ["“I don't like you. But I won't come after you again.”", "“Fine. We're even. Don't talk to me if you see me.”"], sharp: ["“I owe you something now. I hate that. I'll pay it back.”", "“There's a man in the next town who sells your name for money. Now you know. That's all I have.”"], calm: ["“Then we're finished with each other. I give you my word.”", "“I'll tell my children about this, if I have any.”"],
    warm: ["“You didn't have to do that. I won't forget it.”", "“I've done nothing to deserve it. Thank you.”"], bright: ["“If you're ever in my part of the world, I'll cook for you.”", "“You're strange. I like that. Goodbye.”"],
  },
  /* somebody whom you have helped once pulls you out of a fight */
  even: {
    hard: ["“Get up. I'm not carrying you the whole way.”", "“That's it, then. We're even.”"], sharp: ["“Don't thank me. I don't like owing people.”", "“Now you can't say that I never paid.”"], calm: ["“I said that I'd pay it back. It took a while.”", "“Don't talk. It isn't far.”"],
    warm: ["“You'd have done the same for me. You did.”", "“I've got you. You'll be all right.”"], bright: ["“You looked as if you could use somebody.”", "“I was only here for the noodles.”"],
  },
  /* let go, and ashamed of it */
  shame: {
    hard: ["“You should have killed me. I'd have killed you.”", "“Next time I won't talk first.”"], sharp: ["“Don't look at me like that. I didn't ask you for anything.”", "“You want me to be grateful. That's what this is.”"], calm: ["“You'll be sorry for that. I'm not finished.”", "“I didn't ask you to spare me. We'll meet again.”"],
    warm: ["“How am I supposed to go home now, after you let me go like a child?”", "“They'll ask me at home why I'm still alive. What do I say?”"], bright: ["“Everybody will know about this by tomorrow, and it'll be a very funny story. For them.”", "“Pity? From you? I'd have preferred the sword.”"],
  },
  /* a change of heart */
  heart: {
    hard: ["“I'm tired of it. I've been tired of it for years.”", "“Everybody else has only ever shouted at me. You talked to me. Fine, I'll stop.”"], sharp: ["“And if I stop, what do I have then? No, wait. I want to find out.”", "“I've counted up a hundred times what people owe me, and it has never made me any happier. I'll stop.”"], calm: ["“You're the first one who has asked me what I want instead.”", "“I've been walking in one direction for so long that I forgot I could stop.”"],
    warm: ["“My mother said the same thing to me. I didn't listen to her.”", "“My sister still sets a place for me at the table. I could be there on Thursday.”"], bright: ["“I've always wondered what else I'd be good at.”", "“There's a boat builder at the harbor who once said that I have good hands.”"],
  },
  /* nothing will change their mind */
  no: {
    hard: ["“Save it. I've heard speeches before.”", "“You have your life and I have mine. Leave it.”"], sharp: ["“You only talk like that because you're the one who's standing.”", "“And who gives me back the years I've lost? You?”"], calm: ["“I've made up my mind. Yours won't change it.”", "“If I stop now, it was all for nothing.”"],
    warm: ["“You may be right. But I've lived like this for too long to stop.”", "“I wish that I could believe you.”"], bright: ["“That was a good speech. Really. No.”", "“Ask me again when I'm old.”"],
  },
  /* they have found you again */
  back: {
    hard: ["“There you are. {n}.”", "“No talking today. You know what this is about.”"], sharp: ["“You didn't even check who was walking behind you. You've become careless.”", "“I've been paying a boy to tell me where you eat. He's very reliable.”"], calm: ["“I said that I wasn't finished.”", "“I've come a long way. I'd like to do this properly.”"],
    warm: ["“I hoped that I wouldn't find you. But I have.”", "“I'm sorry that it has to be here. It's a beautiful road.”"], bright: ["“You look older. So do I. Shall we?”", "“I had a speech for this, and now I've forgotten it.”"],
  },
  /* somebody who wants to be better than you */
  race: {
    hard: ["“You're good. I'm going to be better.”", "“You, me, every week, until one of us gives up.”"], sharp: ["“Everybody talks about you. I'd like to know why.”", "“I keep a list. You're at the top of it, for now.”"], calm: ["“I'll catch up with you. It may take a while.”", "“I'm slower than you. I don't stop, though.”"],
    warm: ["“You make me work harder. I mean that as a compliment. Mostly.”", "“If I have to lose against somebody, I'd like it to be you. But I don't want to lose.”"], bright: ["“Let's make it interesting. Whoever loses pays for dinner.”", "“What do you do before breakfast? No, don't tell me. I'll find out.”"],
  },
};
export const says = (temper, k, x) => { const l = (SAYS[k] || {})[VOICE_OF[temper] || "calm"] || [""], t = l[Math.floor(Math.random() * l.length)]; return Object.entries(x || {}).reduce((a, [q, v]) => a.split("{" + q + "}").join(v), t); };

/* Given names that are more usual in one village than in others. All of them are ordinary names, and none belongs to somebody from the story.
   F_BY is also what tells a woman's name from a man's for these (data/looks.js) */
const L = (t) => t.trim().split(/\s+/);
export const M_BY = {
  konoha: L("Shun Haruto Yuto Sota Kosuke Ryota Shinta Daiki Midori Yusei Koharu Tomoya"), suna: L("Rashad Karim Jabari Tariq Hakan Samir Idris Yunus Kadir Omar Nadim Zafer"),
  kiri: L("Nagi Shizuku Kasumu Ushio Minato2 Isao Tetsuo Shiro Kagero Rentaro Mizuo Samon"), kumo: L("Jomo Kofi Tendai Bakari Malik Desta Obi Sefu Tafari Zuberi Kwame Amari"),
  iwa: L("Dogan Tomaz Goran Petar Ivo Boran Stanko Radek Tavit Aram Kiro Vasil"), ame: L("Amon Kirill Tokio Senri Itsuki Shigure Kazuo Mitsuru Haruki Shinobu Yasu Kenzo"),
  taki: L("Taiga Nalu Koa Makani Keoni Hoku Kaleo Tane Manu Ikaika Rangi Lono"), kusa: L("Tenzin Bataar Temur Dorji Pema Norbu Altan Sukh Jamyang Karma Ganzorig Dawa"),
  yu: L("Ginjiro Tomio Kansuke Eikichi Heiji Yasuke Sanpei Umeji Seizo Matsuo Kyubei Torakichi"), oto: L("Otoya Hibiki Kanata Ryohei Shoma Ritsu Utah Gaku Kyoya Nagare Tsuzumi Rokuya"),
  uzu: L("Uzuhiko Nagisa Shiomi Kaiji Akira Masato Hayase Tokiya Morihiko Asahi Kenshin Senzo"), yuki: L("Einar Leif Halvard Sigurd Torsten Rune Yukihiko Fuyuki Setsuo Shimon Hyoma Toji"),
};
export const F_BY = {
  konoha: L("Honoka Sakiko Misaki Futaba Kaho Wakaba Momoka Tomoe Akari Hinako Minori Koyomi"), suna: L("Samira Layla Nura Farah Zahra Amina Dalia Yasmin Rania Safiya Inaya Selma"),
  kiri: L("Shizuka Namiko Minamo Kagari Sayo Tomie Fumina Yukari Kasane Midori2 Setsuna Uruka"), kumo: L("Amara Nia Zola Imani Sanaa Ayana Thandi Zuri Makeda Neema Adia Kaya"),
  iwa: L("Mira Tamar Vesna Danica Zora Milena Anush Ilka Petra Ruza Sevda Jana"), ame: L("Ameri Shizune2 Rika2 Mitsuki Hisui Tokiko Kiyoko Satsuki Yumeko Nagomi Isora Senna"),
  taki: L("Leilani Kalani Moana Nohea Hina2 Mahina Aroha Kailani Alana Tiare Malia Noelani"), kusa: L("Tsering Sarnai Oyuna Yangchen Altani Dolma Nomin Lhamo Saran Khulan Dekyi Pasang"),
  yu: L("Omitsu Kosome Okiku Hanako Otsuru Yaeko Komachi Osen Umeka Sakuya Tamae Orin"), oto: L("Kotori Utako Shirabe Ririka Otoha Suzuka Kanon Hibari Nene Ritsuko Aria Koto"),
  uzu: L("Uzume Nagisako Shiori2 Mitsue Akemi Beniko Kurena Umi Hisana Toshiko Akeno Marina"), yuki: L("Astrid Freya Ingrid Sigrid Eira Runa Yukina Fuyumi Setsuko Tsurara Yukiho Shirane"),
};
/* a 2 marks a name that is taken somewhere else already */
[M_BY, F_BY].forEach((T) => Object.keys(T).forEach((k) => { T[k] = T[k].filter((n) => !/\d/.test(n)); }));
export const F_ALL = new Set(Object.values(F_BY).flat());

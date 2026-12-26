// Knowledge & research: the Timeline of the awakened.
//
// One connected data set. A life names its tradition (`l`), the places and
// temples that hold its memory (`at` → PLACES) and the practices it taught or
// is remembered for (`t` → PRACTICES). The coming Knowledge apps (temples,
// meditation techniques, sacred places) read the same ids, so every app links
// to every other through them.
//
// Copy rules: "awakened" means remembered so by their own tradition, never a
// judgement between traditions. Dates are approximate where marked (k 1/2).
// Legendary figures say so in their text. No superlatives.

import EXTRA from "./lives-extra.generated.json" with { type: "json" };

export type Lane = { k: string; n: string; c: string; about: string };
export type Life = {
  /** name */ n: string;
  /** tradition key */ l: string;
  /** born / died (negative = BC) */ b: number; d: number;
  /** 0 well dated · 1 approximate · 2 uncertain, traditional or legendary · 3 living */ k: 0 | 1 | 2 | 3;
  /** where they lived */ p: string;
  /** who they were */ s: string;
  /** how they saw the Creator, or ultimate reality */ w: string;
  /** where their influence was greatest */ m: string;
  /** places and temples (PLACES ids) */ at?: string[];
  /** practices (PRACTICES ids) */ t?: string[];
  /** English Wikipedia title, when it differs from the name */ wiki?: string;
  /** a woman (for the "women sages" lens) */ f?: 1;
};
export type Place = {
  n: string;
  kind: "temple" | "monastery" | "shrine" | "city" | "mountain" | "river" | "site" | "region" | "cave";
  country: string;
  wiki?: string;
  /** a Luxor Rising experience slug that visits this place */
  exp?: string;
  /** a Luxor Rising experience that visits somewhere close by */
  near?: { exp: string; label: string };
};
export type Practice = { n: string; l: string; s: string; wiki?: string; living?: 1 };

export const LANES: Lane[] = [
  { k: "eg", n: "Ancient Egypt", c: "#86dccd", about: "Thousands of years of temple wisdom on the Nile: Maat, the order of truth and balance, creation rising from the primeval waters, and sages later revered as gods." },
  { k: "he", n: "Judaism", c: "#a9c8f5", about: "The one God of Abraham, Moses and the prophets, Creator of heaven and earth, who speaks, makes covenant and calls for justice." },
  { k: "zo", n: "Zoroastrianism", c: "#f4a57c", about: "Ahura Mazda, the Wise Lord, and the choice every person makes between truth (asha) and the lie." },
  { k: "hi", n: "Hinduism", c: "#f3b766", about: "Brahman, the one reality, known as the Self within and loved as a personal God: many paths of knowledge, devotion and yoga." },
  { k: "ja", n: "Jainism", c: "#ece39f", about: "An eternal universe without a creator, where every soul can become all-knowing and free through non-violence and self-discipline." },
  { k: "bu", n: "Buddhism", c: "#f5aebb", about: "The Buddha's Middle Way to the end of suffering; awakening to the nature of mind rather than worship of a creator." },
  { k: "cn", n: "Taoism and Confucianism", c: "#ade4b4", about: "The Tao, the nameless Way of heaven and earth, and Heaven (Tian) as a moral order lived out in right relationship." },
  { k: "gr", n: "Greek and Roman philosophy", c: "#dce2ee", about: "Philosophy as a way of life: the Logos, the Good, the One, and the soul's return to its source." },
  { k: "ch", n: "Christianity", c: "#f6d278", about: "One God, Father, Son and Holy Spirit; Christ the Word made flesh; saints, mystics and monks from Galilee and the Egyptian desert to the Americas." },
  { k: "is", n: "Islam and Sufism", c: "#7fd6c3", about: "God (Allah), One and Most Merciful, revealed in the Qur'an; the Sufi path of love, remembrance and the passing of the self in God." },
  { k: "in", n: "Indigenous traditions", c: "#e6c091", about: "Living traditions of the Americas and beyond: the Creator and the spirits of land, plants and sky, kept by healers, prophets and ceremony. Many teachers are never named in written history." },
  { k: "si", n: "Sikhism", c: "#c8b8f6", about: "Ik Onkar, the one Creator, remembered through the Name, honest work and sharing." },
  { k: "ba", n: "Bahá'í Faith", c: "#efcdf5", about: "One unknowable God revealed through a succession of messengers, and the oneness of humankind." },
  { k: "fr", n: "Independent teachers", c: "#d3dbe8", about: "Teachers who stood outside any single tradition." },
];

// The life of Christ, as the Gospels tell it, with the dates historians give.
export const EVENTS: [number, string, string][] = [
  [-6, "Birth in Bethlehem", "c. 6–4 BC, before the death of Herod the Great in 4 BC (Matthew 2, Luke 2)."],
  [-4, "Flight into Egypt", "The family shelters in Egypt until Herod dies (Matthew 2:13–23). Coptic tradition traces their route down the Nile valley."],
  [8, "In the Temple at twelve", "Found among the teachers in Jerusalem (Luke 2:41–52)."],
  [28.4, "Baptism in the Jordan", "By John, in the fifteenth year of Tiberius, AD 28/29 (Luke 3)."],
  [28.8, "Forty days in the desert", "Fasting and temptation in the wilderness (Matthew 4, Luke 4)."],
  [29.3, "Ministry in Galilee", "The Sermon on the Mount, the parables and the healings, about AD 28–30."],
  [30.2, "Crucifixion", "In Jerusalem under Pontius Pilate, prefect AD 26–36; AD 30 or 33."],
  [30.6, "Resurrection and Pentecost", "As the Gospels and Acts proclaim; the first church gathers in Jerusalem."],
];

export const VIEWS: Record<string, { n: string; r: [number, number] }> = {
  "all-of-history": { n: "All of history", r: [-10000, 2060] },
  "written-history": { n: "Written history", r: [-3000, 2060] },
  "ancient-wisdom": { n: "Ancient wisdom", r: [-2800, -600] },
  "axial-age": { n: "The Axial Age", r: [-900, -150] },
  "life-of-christ": { n: "Life of Christ", r: [-12, 60] },
  "early-church": { n: "Apostles and desert", r: [-20, 420] },
  mystics: { n: "Mystics' millennium", r: [600, 1650] },
  "modern-sages": { n: "Modern sages", r: [1780, 2035] },
};

const BASE_LIVES: Life[] = [
  // ---- Ancient Egypt ----
  { n: "Imhotep", l: "eg", b: -2650, d: -2600, k: 1, p: "Saqqara and Heliopolis", s: "Architect of Djoser's Step Pyramid, honoured for millennia afterwards as a sage of healing and wisdom.", w: "High priest of Heliopolis, city of the sun god Ra-Atum, who in Egyptian thought rose from the primeval waters and brought all things into being.", m: "Egypt for nearly three thousand years: deified as a god of medicine, and identified by the Greeks with Asclepius.", at: ["saqqara", "heliopolis", "deir-el-bahari"], t: ["temple-sleep"] },
  { n: "Ptahhotep", l: "eg", b: -2400, d: -2350, k: 1, p: "Memphis", s: "Vizier to whom the Maxims of Ptahhotep, among the oldest books of wisdom, are attributed.", w: "Spoke of ‘the god’ who upholds Maat, truth and balance, and favours the humble listener over the proud.", m: "Egyptian scribal schools for two thousand years; a founding text of wisdom literature.", at: ["saqqara"] },
  { n: "Amenhotep son of Hapu", l: "eg", b: -1425, d: -1357, k: 1, p: "Athribis and Thebes", s: "Scribe and architect of Amenhotep III, later revered at Thebes as a sage and healer who carried people's prayers to the gods.", w: "Served Amun, ‘the hidden one’, king of the gods at Karnak; his statues there promised to carry petitions to the god.", m: "Thebes, today's Luxor, for over a thousand years; deified beside Imhotep in the Ptolemaic period.", at: ["karnak", "medinet-habu", "deir-el-bahari"], t: ["temple-sleep"], wiki: "Amenhotep, son of Hapu" },
  { n: "Akhenaten", l: "eg", b: -1380, d: -1336, k: 1, p: "Thebes and Amarna", s: "Pharaoh who turned worship towards the Aten, the one light of the sun's disc, and built a new city for it.", w: "The Aten, sole creator, who in his Great Hymn ‘made the earth as you wished, when you were alone’.", m: "Egypt for a generation; his hymn is often compared with Psalm 104.", at: ["karnak", "amarna"] },
  { n: "Amenemope", l: "eg", b: -1200, d: -1100, k: 2, p: "Akhmim", s: "Scribe of the Instruction of Amenemope, wisdom on humility and the quiet heart.", w: "The god as builder of every life: ‘man is clay and straw, the god is his builder’.", m: "Egypt and, scholars note, the Book of Proverbs (22:17–24:22), which closely parallels it.", at: ["akhmim"], wiki: "Instruction of Amenemope" },
  { n: "Hermes Trismegistus", l: "eg", b: 100, d: 300, k: 2, p: "Roman Egypt", s: "Legendary sage, the Egyptian Thoth in Greek dress, to whom the Hermetic writings composed in Roman Egypt were attributed.", w: "God as Mind (Nous), the One who is all and in all; the human mind returns to it by knowing itself.", m: "Late antiquity, then Renaissance Europe after Ficino translated the Corpus Hermeticum in 1463.", at: ["hermopolis", "alexandria"] },

  // ---- Judaism ----
  { n: "Moses", l: "he", b: -1350, d: -1230, k: 2, p: "Egypt and Sinai", s: "Lawgiver of Israel who met God in the burning bush and on Sinai. Traditional dates; historicity debated.", w: "The one God who names himself ‘I am who I am’, Creator of heaven and earth and liberator of slaves.", m: "Judaism, Christianity and Islam; the Ten Commandments shaped law far beyond them.", at: ["sinai"] },
  { n: "Elijah", l: "he", b: -900, d: -850, k: 1, p: "Israel", s: "Prophet who heard God not in wind, quake or fire but in a still small voice.", w: "The Lord alone is God, met in ‘a still small voice’ on Mount Horeb.", m: "Judaism (his cup at Passover), Christianity, and Islam, where he is Ilyas.", at: ["carmel", "sinai"] },
  { n: "Isaiah", l: "he", b: -740, d: -681, k: 1, p: "Jerusalem", s: "Prophet of justice and of an age when swords become ploughshares.", w: "The Holy One of Israel, whose glory fills the whole earth, ‘the first and the last’.", m: "Judaism, and Christianity, whose New Testament quotes him among the prophets most often.", at: ["jerusalem"] },
  { n: "Hillel the Elder", l: "he", b: -110, d: 10, k: 1, p: "Babylon and Jerusalem", s: "Sage who summed up the Torah as not doing to another what is hateful to you.", w: "The whole Torah rests on love of neighbour: ‘the rest is commentary; go and learn’.", m: "Rabbinic Judaism, where the rulings of his school became the norm.", at: ["jerusalem"] },
  { n: "Philo of Alexandria", l: "he", b: -20, d: 50, k: 1, p: "Alexandria", s: "Jewish philosopher who read scripture through the Logos, the divine Word.", w: "God is utterly beyond, yet reaches the world through the Logos, his Word.", m: "Early Christian theology in Alexandria, through Clement and Origen.", at: ["alexandria"], wiki: "Philo" },
  { n: "Rabbi Akiva", l: "he", b: 50, d: 135, k: 1, p: "Judea", s: "Shepherd who began to learn at forty and became a founder of rabbinic Judaism; martyred under Hadrian.", w: "‘Love your neighbour as yourself’ is the great principle of the Torah; he died with the Shema, ‘God is One’, on his lips.", m: "Rabbinic Judaism: the Mishnah builds on his teaching." },
  { n: "Maimonides", l: "he", b: 1138, d: 1204, k: 0, p: "Córdoba and Cairo", s: "Philosopher, physician and codifier of Jewish law, who lived his later life in Fustat, old Cairo.", w: "God is one and beyond every attribute; we come nearest by saying what he is not.", m: "Judaism worldwide, and medieval Islamic and Christian philosophy.", at: ["cordoba", "cairo"] },
  { n: "Isaac Luria", l: "he", b: 1534, d: 1572, k: 0, p: "Safed", s: "Kabbalist of tikkun: mending the world by gathering scattered sparks of light.", w: "Ein Sof, the Infinite, withdrew to make room for the world; sparks of its light wait in all things to be raised.", m: "Kabbalah and Hasidism; ‘tikkun olam’, mending the world, became a Jewish watchword.", at: ["safed"] },
  { n: "Baal Shem Tov", l: "he", b: 1698, d: 1760, k: 1, p: "Podolia", s: "Founder of Hasidism: joy, heartfelt prayer and God present in every moment.", w: "‘No place is empty of him’: God fills every place and moment, and is served in joy.", m: "Eastern Europe, then Hasidic communities worldwide.", at: ["medzhybizh"] },

  // ---- Zoroastrianism ----
  { n: "Zoroaster", l: "zo", b: -1500, d: -500, k: 2, p: "Persia", s: "Prophet of Ahura Mazda: good thoughts, good words, good deeds. His dates are debated across a thousand years.", w: "Ahura Mazda, the Wise Lord, uncreated Creator of all that is good, whose truth each person freely chooses against the lie.", m: "Persia's empires; many scholars see his ideas of judgement and the end of time echoed in later faiths.", at: ["yazd"] },

  // ---- Hinduism ----
  { n: "Yajnavalkya", l: "hi", b: -800, d: -700, k: 2, p: "Videha", s: "Upanishadic sage who described the Self as ‘not this, not this’ (neti neti).", w: "Brahman, the one reality, is the Self within: the seer who cannot be seen.", m: "Indian philosophy through the Brihadaranyaka Upanishad, a root of Vedanta.", at: ["mithila"], t: ["neti-neti"] },
  { n: "Gargi Vachaknavi", l: "hi", b: -800, d: -700, k: 2, p: "Videha", s: "Philosopher who questioned Yajnavalkya on what all things are woven upon.", w: "Asked on what the worlds are woven, warp and weft, until the answer reached the imperishable.", m: "Indian tradition, remembered as a woman philosopher of the Upanishads.", at: ["mithila"], f: 1 },
  { n: "Patanjali", l: "hi", b: -200, d: 400, k: 2, p: "India", s: "Compiler of the Yoga Sutras: yoga as the stilling of the movements of the mind. Dates uncertain.", w: "Ishvara, a special Self untouched by affliction, whose sound is Om; devotion to Ishvara is one road to stillness.", m: "India, then the modern yoga practised worldwide.", t: ["ashtanga-yoga"] },
  { n: "Avvaiyar", l: "hi", b: 100, d: 300, k: 2, p: "Tamil country", s: "Tamil poet-sage of the Sangam age; the name was borne by several women poets, and the maxims children still learn come from a later, medieval Avvaiyar.", w: "Short maxims that bind devotion to plain virtue: give, learn, keep company with the good.", m: "Tamil Nadu, where her verses are learned in school.", f: 1 },
  { n: "Karaikkal Ammaiyar", l: "hi", b: 500, d: 560, k: 2, p: "Karaikal", s: "Tamil poet-saint who left home and beauty behind to sing of Shiva dancing in the cremation ground.", w: "Shiva, the dancer whose dance creates and dissolves the worlds.", m: "Tamil Shaiva devotion; one of the sixty-three Nayanar saints.", wiki: "Karaikal Ammaiyar", f: 1, t: ["bhakti"] },
  { n: "Adi Shankara", l: "hi", b: 700, d: 750, k: 1, p: "Kerala, then all India", s: "Teacher of Advaita Vedanta: the Self and Brahman are not two. Traditional dates 788–820.", w: "Brahman alone is real; the world is appearance, and the Self is that Brahman: ‘you are that’.", m: "All of India: monasteries at its four corners still teach in his line.", at: ["kalady", "sringeri", "varanasi", "kedarnath"], t: ["neti-neti"] },
  { n: "Andal", l: "hi", b: 700, d: 730, k: 2, p: "Srivilliputhur", s: "The one woman among the twelve Tamil Alvar saints, whose Tiruppavai is sung each winter month of Margazhi.", w: "Vishnu as the beloved she longed to marry.", m: "South India, sung in Vaishnava temples daily.", at: ["srivilliputhur", "srirangam"], f: 1, t: ["bhakti"] },
  { n: "Ramanuja", l: "hi", b: 1017, d: 1137, k: 1, p: "Tamil Nadu", s: "Teacher of devotion to God and of qualified non-dualism.", w: "One God, Vishnu-Narayana, with souls and world as his body: one, yet truly distinct.", m: "South India's Sri Vaishnava temples, above all Srirangam.", at: ["sriperumbudur", "srirangam"], t: ["bhakti"] },
  { n: "Akka Mahadevi", l: "hi", b: 1130, d: 1160, k: 1, p: "Karnataka", s: "Kannada poet-saint who left everything for Shiva, ‘lord white as jasmine’.", w: "Shiva, Chennamallikarjuna, her one true husband, present in all things.", m: "Karnataka, where her vachanas are classics of Kannada.", at: ["srisailam"], f: 1, t: ["bhakti"] },
  { n: "Lalla", l: "hi", b: 1320, d: 1392, k: 1, p: "Kashmir", s: "Shaiva mystic poet, Lal Ded, who sang of the divine found within.", w: "Shiva is everywhere; she found him in her own self.", m: "Kashmir, among Hindus and Muslims alike.", wiki: "Lalleshwari", f: 1 },
  { n: "Kabir", l: "hi", b: 1440, d: 1518, k: 1, p: "Varanasi", s: "Weaver-poet who sang of one God beyond temple and mosque.", w: "One God beyond Ram and Allah, found ‘in the breath within the breath’.", m: "North India; his verses are part of the Sikh Guru Granth Sahib.", at: ["varanasi"], t: ["naam-simran"] },
  { n: "Chaitanya", l: "hi", b: 1486, d: 1534, k: 0, p: "Bengal and Puri", s: "Mystic of ecstatic devotion to Krishna through singing the divine names.", w: "Krishna is God himself, met in love and in the singing of his names.", m: "Bengal and Odisha, then worldwide through the Hare Krishna movement from 1966.", at: ["nabadwip", "puri", "vrindavan"], t: ["kirtan"], wiki: "Chaitanya Mahaprabhu" },
  { n: "Mirabai", l: "hi", b: 1498, d: 1547, k: 1, p: "Rajasthan", s: "Princess who left the palace to sing her love for Krishna.", w: "Krishna, ‘the dark one’, her only lord.", m: "Across North India, in song.", at: ["chittorgarh", "vrindavan", "dwarka"], t: ["kirtan"], wiki: "Meera", f: 1 },
  { n: "Tukaram", l: "hi", b: 1608, d: 1650, k: 1, p: "Maharashtra", s: "Poet-saint of the Varkari path of devotion.", w: "Vithoba of Pandharpur, God near to the humble, sung in Marathi.", m: "Maharashtra, where the pilgrimage to Pandharpur still walks with his songs.", at: ["pandharpur"], t: ["kirtan"] },
  { n: "Ramakrishna", l: "hi", b: 1836, d: 1886, k: 0, p: "Bengal", s: "Mystic who walked many religious paths and found them meet in one God.", w: "God with form and without form are one: ‘as many faiths, so many paths’.", m: "Bengal, and worldwide through the Ramakrishna Mission.", at: ["dakshineswar"] },
  { n: "Sarada Devi", l: "hi", b: 1853, d: 1920, k: 0, p: "Bengal", s: "Wife and spiritual companion of Ramakrishna, revered as the Holy Mother.", w: "God as the Divine Mother; ‘learn to make the whole world your own’.", m: "Bengal and the Ramakrishna movement worldwide.", at: ["dakshineswar"], f: 1 },
  { n: "Swami Vivekananda", l: "hi", b: 1863, d: 1902, k: 0, p: "Kolkata", s: "Carried Vedanta and yoga to the West, beginning in Chicago in 1893.", w: "Each soul is potentially divine; serve God by serving people.", m: "India's renewal, and Vedanta and yoga in the West.", at: ["belur-math", "chicago"] },
  { n: "Mahatma Gandhi", l: "hi", b: 1869, d: 1948, k: 0, p: "Gujarat", s: "Lived non-violence and truth as a spiritual practice and a way to freedom.", w: "‘Truth is God’, and non-violence is the way to it.", m: "India's independence, then civil-rights movements worldwide.", at: ["sabarmati"] },
  { n: "Sri Aurobindo", l: "hi", b: 1872, d: 1950, k: 0, p: "Pondicherry", s: "Teacher of integral yoga and the evolution of consciousness.", w: "Sachchidananda, being-consciousness-bliss, descending into matter as evolution.", m: "Pondicherry and Auroville; integral yoga worldwide.", at: ["pondicherry"], t: ["integral-yoga"] },
  { n: "Ramana Maharshi", l: "hi", b: 1879, d: 1950, k: 0, p: "Tiruvannamalai", s: "Sage of Arunachala whose teaching is the question: who am I?", w: "The Self alone is; ask ‘Who am I?’ and the seeker dissolves into it.", m: "Worldwide, through visitors to Tiruvannamalai.", at: ["arunachala"], t: ["self-inquiry"] },
  { n: "Paramahansa Yogananda", l: "hi", b: 1893, d: 1952, k: 0, p: "Gorakhpur and Los Angeles", s: "Taught Kriya Yoga in the West; author of Autobiography of a Yogi.", w: "God as ever-new joy, reached in meditation; Christ and Krishna taught one truth.", m: "America and worldwide through Self-Realization Fellowship.", t: ["kriya-yoga"] },
  { n: "Anandamayi Ma", l: "hi", b: 1896, d: 1982, k: 0, p: "Bengal", s: "Saint remembered for a radiant, joyful presence.", w: "‘Only God exists’: every form is the one Self at play.", m: "North India, with ashrams from Varanasi to Dehradun.", at: ["varanasi"], f: 1 },
  { n: "Nisargadatta Maharaj", l: "hi", b: 1897, d: 1981, k: 0, p: "Mumbai", s: "Advaita teacher of the book I Am That, who taught from a small room in his Mumbai flat.", w: "Before every concept there is only the sense ‘I am’; go beyond even that.", m: "Worldwide, through I Am That (1973).", t: ["self-inquiry"] },
  { n: "Neem Karoli Baba", l: "hi", b: 1900, d: 1973, k: 1, p: "Uttar Pradesh", s: "Devotee of Hanuman whose teaching was to love, serve and remember God.", w: "Love everyone, serve everyone, remember God: Ram, through Hanuman.", m: "North India and, through Ram Dass, American spirituality.", at: ["vrindavan"] },
  { n: "Mata Amritanandamayi", l: "hi", b: 1953, d: 2026, k: 3, p: "Kerala", s: "Teacher known as Amma, ‘the hugging saint’, for embracing millions of people, and for her charities.", w: "Love is God; the divine is the inner Self of all.", m: "Kerala and worldwide.", at: ["amritapuri"], f: 1 },

  // ---- Jainism ----
  { n: "Parshvanatha", l: "ja", b: -877, d: -777, k: 2, p: "Varanasi", s: "Twenty-third Tirthankara of Jainism. Traditional dates.", w: "No creator: the universe is eternal, and every soul can become all-knowing and free by its own effort.", m: "Jain communities across India.", at: ["varanasi", "shikharji"], t: ["samayika"] },
  { n: "Mahavira", l: "ja", b: -599, d: -527, k: 1, p: "Bihar", s: "Twenty-fourth Tirthankara: non-violence, non-attachment and many-sided truth. Traditional dates; some scholars place him later.", w: "No creator god; each soul, freed from karma, shines in its own omniscience.", m: "India, especially Gujarat, Rajasthan and Karnataka; his non-violence shaped Gandhi.", at: ["vaishali", "pawapuri"], t: ["samayika"] },

  // ---- Buddhism ----
  { n: "Mahapajapati Gotami", l: "bu", b: -600, d: -490, k: 2, p: "Kapilavastu", s: "The Buddha's foster mother, who led the first women to ordination as nuns.", w: "Followed the Buddha's path to the end of craving; the Therigatha remembers her as fully awakened.", m: "Buddhist women's orders, from ancient India to today.", at: ["kapilavastu", "vaishali"], f: 1 },
  { n: "Siddhartha Gautama, the Buddha", l: "bu", b: -563, d: -483, k: 1, p: "Lumbini and Bodh Gaya", s: "Awakened beneath the Bodhi tree and taught the Middle Way to the end of suffering. Many scholars now place him about 480–400 BC.", w: "Set the question of a creator aside as not leading to freedom; pointed to nirvana, the unconditioned.", m: "Asia, from Sri Lanka to Japan, and worldwide today.", at: ["lumbini", "bodh-gaya", "sarnath", "kushinagar"], t: ["vipassana", "metta"], wiki: "The Buddha" },
  { n: "Nagarjuna", l: "bu", b: 150, d: 250, k: 1, p: "South India", s: "Philosopher of emptiness and the Middle Way.", w: "All things are empty of fixed self-nature; emptiness itself is the Middle Way.", m: "Mahayana Buddhism in Tibet, China, Korea and Japan.", at: ["nalanda"] },
  { n: "Bodhidharma", l: "bu", b: 440, d: 528, k: 2, p: "India and China", s: "Brought Chan, later called Zen, to China; said to have sat nine years facing a wall.", w: "Pointed straight to the mind: see your own nature and become Buddha.", m: "China and, through Zen, Japan, Korea and Vietnam.", at: ["shaolin"], t: ["zazen"] },
  { n: "Huineng", l: "bu", b: 638, d: 713, k: 0, p: "Guangdong", s: "Sixth Patriarch of Chan: sudden awakening to the original mind.", w: "Buddha-nature is pure in everyone from the beginning; awakening is sudden.", m: "Every later Chan and Zen line traces through him.", at: ["nanhua"], t: ["zazen"] },
  { n: "Padmasambhava", l: "bu", b: 717, d: 800, k: 2, p: "Oddiyana and Tibet", s: "Guru Rinpoche, who brought Vajrayana Buddhism to Tibet in the 8th century.", w: "The mind's own nature, empty and luminous, is the primordial Buddha.", m: "Tibet, Bhutan and the Himalaya.", at: ["samye", "paro-taktsang"], t: ["dzogchen"] },
  { n: "Yeshe Tsogyal", l: "bu", b: 757, d: 817, k: 2, p: "Tibet", s: "Tibetan yogini, foremost disciple of Padmasambhava, who recorded and hid his teachings.", w: "The same luminous nature of mind; she is honoured as a female Buddha.", m: "Tibet and the Nyingma tradition.", at: ["samye"], t: ["dzogchen"], f: 1 },
  { n: "Milarepa", l: "bu", b: 1052, d: 1135, k: 1, p: "Tibet", s: "Yogi-poet who reached awakening in one lifetime in mountain caves.", w: "Mind itself, realised in solitary meditation, is the Buddha.", m: "Tibet and the Kagyu schools worldwide.", at: ["kailash"], t: ["tummo"] },
  { n: "Machig Labdrön", l: "bu", b: 1055, d: 1149, k: 1, p: "Tibet", s: "Tibetan yogini who founded Chöd, the practice of cutting through attachment to self.", w: "Perfect wisdom: all things, the self included, are empty and luminous.", m: "Every school of Tibetan Buddhism.", t: ["chod"], f: 1 },
  { n: "Dogen", l: "bu", b: 1200, d: 1253, k: 0, p: "Japan", s: "Founder of Soto Zen: just sitting is itself awakening.", w: "All beings are Buddha-nature; sitting itself is enlightenment.", m: "Japan, and Soto Zen worldwide.", at: ["eiheiji"], t: ["zazen"], wiki: "Dōgen" },
  { n: "Hakuin Ekaku", l: "bu", b: 1686, d: 1769, k: 0, p: "Japan", s: "Reviver of Rinzai Zen, teacher of the sound of one hand.", w: "‘This very place is the Lotus Land, this very body the Buddha.’", m: "All Rinzai Zen today runs through his line.", t: ["koan"] },
  { n: "Shunryu Suzuki", l: "bu", b: 1904, d: 1971, k: 0, p: "Japan and San Francisco", s: "Zen teacher of beginner's mind.", w: "Big mind: the original nature in which everything is one.", m: "America: San Francisco Zen Center and Tassajara.", at: ["san-francisco"], t: ["zazen"] },
  { n: "Ajahn Chah", l: "bu", b: 1918, d: 1992, k: 0, p: "Thailand", s: "Forest monk who taught the art of letting go.", w: "Letting go, one sees the Dhamma: the way things are.", m: "Thailand and forest monasteries across the West.", at: ["wat-pah-pong"], t: ["vipassana"] },
  { n: "Thich Nhat Hanh", l: "bu", b: 1926, d: 2022, k: 0, p: "Vietnam and France", s: "Teacher of mindfulness and engaged Buddhism.", w: "Interbeing: nothing exists by itself alone; the ultimate is touched in the present moment.", m: "Vietnam, Plum Village in France, and the mindfulness movement.", at: ["plum-village"], t: ["mindfulness"] },
  { n: "The 14th Dalai Lama", l: "bu", b: 1935, d: 2026, k: 3, p: "Tibet and Dharamsala", s: "Tenzin Gyatso, teacher of compassion and inner peace.", w: "No creator god; mind is beginningless, and compassion is the root of the path.", m: "Tibetans in exile and a worldwide audience.", at: ["lhasa", "dharamsala"], t: ["tonglen"], wiki: "14th Dalai Lama" },

  // ---- Taoism and Confucianism ----
  { n: "Laozi", l: "cn", b: -600, d: -500, k: 2, p: "China", s: "Sage to whom the Tao Te Ching is attributed: the Way that cannot be named. Historicity debated.", w: "The Tao, nameless mother of the ten thousand things, which acts without forcing.", m: "China and East Asia; the Tao Te Ching is among the most translated books.", t: ["neidan"] },
  { n: "Confucius", l: "cn", b: -551, d: -479, k: 0, p: "Lu", s: "Teacher of humaneness (ren), virtue and right relationship.", w: "Heaven (Tian), a moral order that gave him his mission; reverence without speculation.", m: "China, Korea, Japan and Vietnam: family, school and state for two thousand years.", at: ["qufu"] },
  { n: "Zhuangzi", l: "cn", b: -369, d: -286, k: 1, p: "Song", s: "Taoist sage of the butterfly dream and free and easy wandering.", w: "The Tao is in everything, even the humblest; life and death are one transformation.", m: "Chinese art and poetry, and Chan Buddhism.", wiki: "Zhuang Zhou" },
  { n: "Sun Bu'er", l: "cn", b: 1119, d: 1182, k: 0, p: "Shandong", s: "Taoist master, one of the Seven Perfected of the Quanzhen school, who taught inner alchemy for women.", w: "Return to the Tao by refining body, breath and spirit.", m: "Quanzhen Taoism, China's monastic Taoism.", t: ["neidan"], f: 1 },
  { n: "Wang Yangming", l: "cn", b: 1472, d: 1529, k: 0, p: "Zhejiang", s: "Taught the unity of knowing and acting and the innate knowing of the good.", w: "Heaven's principle is not outside: it is the mind's innate knowing of the good.", m: "China, then Japan's Meiji reformers." },

  // ---- Greek and Roman philosophy ----
  { n: "Pythagoras", l: "gr", b: -570, d: -495, k: 1, p: "Samos and Croton", s: "Saw the cosmos as number and harmony and taught the soul's return.", w: "The cosmos is a divine order of number and harmony; the soul is immortal and returns.", m: "Plato, and the Western tradition of philosophy and mathematics.", at: ["samos", "croton"] },
  { n: "Heraclitus", l: "gr", b: -535, d: -475, k: 1, p: "Ephesus", s: "Everything flows; a hidden Logos orders all.", w: "A single Logos, an ever-living fire, steers all things through all.", m: "The Stoics, and the Logos of John's Gospel.", at: ["ephesus"] },
  { n: "Socrates", l: "gr", b: -470, d: -399, k: 0, p: "Athens", s: "Philosopher of the examined life: know yourself.", w: "Served the god of Delphi and followed an inner divine sign, his daimonion.", m: "All of Western philosophy.", at: ["athens", "delphi"] },
  { n: "Diotima", l: "gr", b: -450, d: -400, k: 2, p: "Mantinea", s: "Priestess who, in Plato's Symposium, teaches Socrates the ladder of love; she may be a literary figure.", w: "Love climbs from one beautiful body to Beauty itself, eternal and divine.", m: "Through Plato, Christian and Sufi mysticism of love.", wiki: "Diotima of Mantinea", f: 1 },
  { n: "Plato", l: "gr", b: -428, d: -348, k: 1, p: "Athens", s: "Wrote of the cave and the soul's ascent to the Good.", w: "The Good beyond being, and a divine craftsman who shapes the world after eternal forms.", m: "Western philosophy, and Christian, Jewish and Islamic theology.", at: ["athens"] },
  { n: "Diogenes", l: "gr", b: -412, d: -323, k: 1, p: "Sinope and Athens", s: "Cynic who owned almost nothing to show what freedom is.", w: "Lived ‘according to nature’ and mocked empty piety.", m: "The Cynics and, through them, the Stoics.", at: ["athens", "corinth"] },
  { n: "Apollonius of Tyana", l: "gr", b: 15, d: 100, k: 1, p: "Tyana", s: "Wandering Neopythagorean sage of the first century.", w: "One God above all, honoured in silence and pure thought rather than sacrifice.", m: "Late Roman paganism, which revered him as a holy man.", at: ["tyana"] },
  { n: "Epictetus", l: "gr", b: 50, d: 135, k: 1, p: "Hierapolis and Nicopolis", s: "Stoic, born a slave, who taught that freedom lies in what is up to us.", w: "God is the reason running through the cosmos; each of us carries a fragment of it.", m: "Roman Stoicism, Christian monks, and modern cognitive therapy.", at: ["nicopolis"], t: ["stoic-exercises"] },
  { n: "Marcus Aurelius", l: "gr", b: 121, d: 180, k: 0, p: "Rome", s: "Emperor who wrote his Meditations as private notes to himself.", w: "The universe is one living being with one soul; live in agreement with it.", m: "Rome, and generations of readers of the Meditations.", at: ["rome"], t: ["stoic-exercises"] },
  { n: "Plotinus", l: "gr", b: 204, d: 270, k: 0, p: "Lycopolis, Alexandria and Rome", s: "Philosopher of the One and the soul's flight back to it; born in Egypt.", w: "The One, beyond being and thought, from which all flows and to which the soul returns ‘alone to the alone’.", m: "Christian, Jewish and Islamic mysticism.", at: ["lycopolis", "alexandria", "rome"], t: ["contemplation-one"] },
  { n: "Hypatia", l: "gr", b: 355, d: 415, k: 1, p: "Alexandria", s: "Philosopher and mathematician, teacher of Neoplatonism.", w: "The One of the Neoplatonists, approached through mathematics and philosophy.", m: "Alexandria, and a lasting symbol of learning.", at: ["alexandria"], f: 1 },

  // ---- Christianity ----
  { n: "The Virgin Mary", l: "ch", b: -18, d: 45, k: 2, p: "Nazareth", s: "Mother of Jesus, who answered ‘let it be to me according to your word’; honoured by Christians as Mother of God, and by Muslims as Maryam, the one woman named in the Qur'an.", w: "Trusted the God of Israel, who ‘has brought down the mighty and lifted up the lowly’ (Luke 1).", m: "Christianity everywhere, and Islam.", at: ["nazareth", "bethlehem", "holy-family-egypt", "ephesus"], wiki: "Mary, mother of Jesus", f: 1 },
  { n: "John the Baptist", l: "ch", b: -5, d: 30, k: 1, p: "Judea", s: "Prophet of the wilderness who baptised Jesus in the Jordan.", w: "The God of Israel, whose coming kingdom calls for a change of heart.", m: "Christianity, Islam (Yahya) and the Mandaeans.", at: ["jordan-river"] },
  { n: "Jesus of Nazareth", l: "ch", b: -5, d: 31, k: 1, p: "Galilee and Jerusalem", s: "Teacher and healer of Galilee, crucified in Jerusalem; for Christians the Son of God, risen from the dead.", w: "God as ‘Abba’, Father, whose kingdom is at hand and within; love God and your neighbour.", m: "Worldwide: Christianity counts about a third of humankind.", at: ["bethlehem", "holy-family-egypt", "nazareth", "jordan-river", "galilee", "jerusalem"], wiki: "Jesus" },
  { n: "Peter", l: "ch", b: 1, d: 64, k: 1, p: "Galilee and Rome", s: "Fisherman of Galilee, the rock among the apostles, who denied Jesus and was forgiven; by tradition martyred in Rome.", w: "Confessed Jesus as ‘the Christ, the Son of the living God’.", m: "Rome: the papacy traces its line to him.", at: ["galilee", "jerusalem", "rome"], wiki: "Saint Peter" },
  { n: "Andrew", l: "ch", b: 5, d: 60, k: 1, p: "Galilee and Greece", s: "Brother of Peter and first called of the apostles; by tradition crucified at Patras.", w: "Followed John the Baptist, then Jesus, telling his brother ‘we have found the Messiah’.", m: "Greece, Russia and Scotland, which claim him as patron.", at: ["galilee", "patras"], wiki: "Andrew the Apostle" },
  { n: "James, son of Zebedee", l: "ch", b: 3, d: 44, k: 1, p: "Galilee and Jerusalem", s: "Apostle beheaded by Herod Agrippa in AD 44, the first of the twelve to die for the faith (Acts 12).", w: "Witnessed Jesus transfigured in light on the mountain, and followed him to death.", m: "Spain: the pilgrimage to Santiago de Compostela.", at: ["galilee", "santiago"], wiki: "James the Great" },
  { n: "John the Apostle", l: "ch", b: 6, d: 100, k: 1, p: "Galilee and Ephesus", s: "The beloved disciple; by tradition author of the Gospel of John, who lived to old age at Ephesus.", w: "‘God is love’; the Word was God, and the Word became flesh.", m: "Christian mysticism East and West.", at: ["galilee", "ephesus", "patmos"] },
  { n: "Thomas", l: "ch", b: 1, d: 72, k: 1, p: "Galilee and India", s: "Apostle who doubted, then said ‘my Lord and my God’; by tradition he carried the Gospel to India.", w: "Met the risen Christ and confessed him Lord and God.", m: "India's St Thomas Christians of Kerala.", at: ["galilee", "chennai"], wiki: "Thomas the Apostle" },
  { n: "Mary Magdalene", l: "ch", b: 0, d: 60, k: 2, p: "Magdala", s: "Follower of Jesus and, in the Gospels, the first witness of the resurrection.", w: "Saw the risen Jesus first and was sent to tell the others: ‘apostle to the apostles’.", m: "Christianity, especially Provence and the Orthodox East.", at: ["magdala", "jerusalem"], f: 1 },
  { n: "Mark the Evangelist", l: "ch", b: 5, d: 68, k: 1, p: "Jerusalem and Alexandria", s: "Writer of the earliest Gospel; by Coptic tradition founder of the Church of Alexandria and martyred there.", w: "‘The beginning of the good news of Jesus Christ, the Son of God.’", m: "Egypt's Coptic Church, whose patriarchs count from him, and Venice.", at: ["alexandria"] },
  { n: "Paul of Tarsus", l: "ch", b: 5, d: 64, k: 1, p: "Tarsus and Rome", s: "Apostle whose letters shaped the Christian faith.", w: "God, ‘in whom we live and move and have our being’; Christ living in him.", m: "The Roman world; his letters shaped all later Christianity.", at: ["tarsus", "damascus", "ephesus", "rome"], wiki: "Paul the Apostle" },
  { n: "Clement of Alexandria", l: "ch", b: 150, d: 215, k: 1, p: "Alexandria", s: "Teacher who saw Greek philosophy as a schoolmaster leading to Christ.", w: "The Logos, teacher of humankind, leads the soul to know God by love.", m: "Alexandrian theology and the Greek fathers.", at: ["alexandria"] },
  { n: "Origen", l: "ch", b: 185, d: 253, k: 1, p: "Alexandria", s: "Theologian of the soul's ascent to God.", w: "God, pure spirit, draws every soul back to himself through the Word.", m: "Greek Christian thought and the monks of the desert.", at: ["alexandria"] },
  { n: "Anthony the Great", l: "ch", b: 251, d: 356, k: 1, p: "Egyptian desert", s: "Desert Father of Egypt, remembered as the father of Christian monasticism.", w: "God met in silence and solitude, where the struggle with the self is fought.", m: "All Christian monasticism, East and West.", at: ["st-anthony"], t: ["hesychasm"] },
  { n: "Amma Syncletica", l: "ch", b: 270, d: 350, k: 1, p: "Alexandria", s: "Desert Mother whose sayings stand among those of the Desert Fathers.", w: "Struggle at first, then joy beyond words, ‘like those who light a fire: first the smoke, then the flame’.", m: "Christian women's monasticism.", at: ["alexandria"], wiki: "Syncletica of Alexandria", f: 1 },
  { n: "Pachomius", l: "ch", b: 292, d: 348, k: 0, p: "Tabennisi, Upper Egypt", s: "Egyptian soldier turned monk who founded the first communal monasteries, on the Nile near Dendera.", w: "God served in a shared life of prayer, work and obedience.", m: "Monastic rules East and West, through Basil and Benedict.", at: ["tabennisi"], wiki: "Pachomius the Great" },
  { n: "Macarius of Egypt", l: "ch", b: 300, d: 391, k: 1, p: "Scetis", s: "Desert Father of Scetis, today's Wadi el-Natrun, where monasteries still stand.", w: "‘Lord, as you will and as you know, have mercy’: God dwells in the heart.", m: "Coptic monasticism, and the monasteries of Wadi el-Natrun.", at: ["wadi-natrun"], t: ["hesychasm"] },
  { n: "Macrina the Younger", l: "ch", b: 327, d: 379, k: 1, p: "Pontus", s: "Ascetic and teacher whom her brother Gregory of Nyssa called ‘the teacher’.", w: "The soul, made for God, rises without end towards the infinite Good.", m: "Eastern monasticism, through Basil and Gregory.", f: 1 },
  { n: "Evagrius Ponticus", l: "ch", b: 345, d: 399, k: 0, p: "Egyptian desert", s: "Monk of the Egyptian desert and teacher of pure prayer.", w: "Prayer is the laying aside of thoughts; the pure mind sees its own light.", m: "Orthodox hesychasm and, through his eight thoughts, the West's seven deadly sins.", at: ["kellia"], t: ["hesychasm"] },
  { n: "Augustine of Hippo", l: "ch", b: 354, d: 430, k: 0, p: "Milan and Hippo", s: "Wrote that the heart is restless until it rests in God.", w: "‘You made us for yourself, and our heart is restless until it rests in you.’", m: "Western Christianity, Catholic and Protestant.", at: ["milan", "hippo"] },
  { n: "Brigid of Kildare", l: "ch", b: 451, d: 525, k: 1, p: "Kildare", s: "Abbess of Kildare and patron of Ireland, remembered for hospitality and a flame kept burning.", w: "Christ found in the guest, the poor and the hearth fire.", m: "Ireland.", at: ["kildare"], f: 1 },
  { n: "Benedict of Nursia", l: "ch", b: 480, d: 547, k: 1, p: "Subiaco and Monte Cassino", s: "Monk whose Rule ordered the day around prayer, work and reading.", w: "‘Prefer nothing to the love of Christ.’", m: "Western monasteries; patron of Europe.", at: ["monte-cassino"], t: ["lectio-divina"] },
  { n: "Symeon the New Theologian", l: "ch", b: 949, d: 1022, k: 0, p: "Constantinople", s: "Byzantine mystic of the vision of divine light.", w: "God seen as uncreated light, here and now.", m: "Orthodox mysticism.", at: ["constantinople"], t: ["hesychasm"] },
  { n: "Hildegard of Bingen", l: "ch", b: 1098, d: 1179, k: 0, p: "Rhineland", s: "Abbess, visionary, composer and healer.", w: "God as living light, and viriditas, the greening power in all creation.", m: "Germany; a Doctor of the Church since 2012.", at: ["bingen"], f: 1 },
  { n: "Francis of Assisi", l: "ch", b: 1181, d: 1226, k: 1, p: "Assisi", s: "Poverty, peace and kinship with all creatures.", w: "God the Most High, praised through Brother Sun and Sister Moon.", m: "Franciscans worldwide; patron of ecology.", at: ["assisi", "la-verna"] },
  { n: "Clare of Assisi", l: "ch", b: 1194, d: 1253, k: 0, p: "Assisi", s: "Founder of the Poor Clares, contemplative of the poor Christ.", w: "Gaze on the poor Christ as into a mirror.", m: "Poor Clare monasteries worldwide.", at: ["assisi"], f: 1 },
  { n: "Hadewijch", l: "ch", b: 1200, d: 1260, k: 2, p: "Brabant", s: "Flemish Beguine poet of love (minne).", w: "God is Love, to be loved with Love's own boundlessness.", m: "Dutch literature and mysticism.", f: 1 },
  { n: "Mechthild of Magdeburg", l: "ch", b: 1207, d: 1282, k: 1, p: "Magdeburg and Helfta", s: "Beguine who wrote The Flowing Light of the Godhead.", w: "God as a flowing light, and a lover seeking the soul.", m: "German mystical writing.", at: ["magdeburg"], f: 1 },
  { n: "Thomas Aquinas", l: "ch", b: 1225, d: 1274, k: 0, p: "Naples and Paris", s: "Theologian who, after an experience at Mass near the end of his life, called all he had written ‘straw’.", w: "God is Being itself, in whom all things share their existence.", m: "Catholic theology to this day.", at: ["naples"] },
  { n: "Meister Eckhart", l: "ch", b: 1260, d: 1328, k: 1, p: "Erfurt and Cologne", s: "Mystic of the birth of God in the ground of the soul.", w: "‘The eye with which I see God is the same eye with which God sees me.’", m: "German mysticism, and later Zen and modern readers.", at: ["erfurt", "cologne"] },
  { n: "Gregory Palamas", l: "ch", b: 1296, d: 1359, k: 0, p: "Athos and Thessaloniki", s: "Defender of hesychast prayer and the uncreated light.", w: "God, unknowable in essence, is truly shared in his uncreated energies, seen as light.", m: "Orthodox Christianity and Mount Athos.", at: ["mount-athos", "thessaloniki"], t: ["hesychasm"] },
  { n: "Julian of Norwich", l: "ch", b: 1343, d: 1416, k: 1, p: "Norwich", s: "Anchoress of the revelation that all shall be well.", w: "God is our Mother as truly as our Father; ‘all shall be well’.", m: "English mysticism; the first book in English known to be by a woman.", at: ["norwich"], f: 1 },
  { n: "Catherine of Siena", l: "ch", b: 1347, d: 1380, k: 0, p: "Siena", s: "Mystic, writer and peacemaker.", w: "God as ‘a deep sea’: the more she sought, the more she found.", m: "Italy; patron of Europe and a Doctor of the Church.", at: ["siena", "rome"], f: 1 },
  { n: "Juan Diego", l: "ch", b: 1474, d: 1548, k: 1, p: "Tepeyac", s: "Nahua farmer to whom, by tradition, the Virgin of Guadalupe appeared at Tepeyac in 1531.", w: "The Mother of God, appearing as one of his own people and speaking Nahuatl.", m: "Mexico: Guadalupe is among the most visited Marian shrines in the world.", at: ["tepeyac"] },
  { n: "Ignatius of Loyola", l: "ch", b: 1491, d: 1556, k: 0, p: "Loyola, Manresa and Rome", s: "Soldier turned pilgrim, founder of the Jesuits and author of the Spiritual Exercises.", w: "Find God in all things, ‘for the greater glory of God’.", m: "Worldwide, through Jesuit schools and retreats.", at: ["manresa", "rome"], t: ["spiritual-exercises"] },
  { n: "Teresa of Ávila", l: "ch", b: 1515, d: 1582, k: 0, p: "Ávila", s: "Mapped the soul as an interior castle of seven mansions.", w: "God dwells at the centre of the soul, the innermost room of an interior castle.", m: "Spain and the Carmelites worldwide; a Doctor of the Church.", at: ["avila"], t: ["contemplative-prayer"], f: 1 },
  { n: "John of the Cross", l: "ch", b: 1542, d: 1591, k: 0, p: "Castile", s: "Poet of the dark night of the soul.", w: "God is reached in darkness, beyond images, by love.", m: "Carmelites and later Christian contemplatives.", at: ["avila"], t: ["contemplative-prayer"] },
  { n: "Jakob Böhme", l: "ch", b: 1575, d: 1624, k: 0, p: "Görlitz", s: "Shoemaker-mystic of divine light and darkness.", w: "God the groundless abyss, who births himself in light and fire.", m: "German philosophy and English mysticism.", at: ["gorlitz"] },
  { n: "Martin de Porres", l: "ch", b: 1579, d: 1639, k: 0, p: "Lima", s: "Lima-born Dominican brother of African and Spanish descent, healer of the poor.", w: "Christ served in every sick person and animal, whatever their rank.", m: "Latin America; patron of social justice.", at: ["lima"] },
  { n: "Rose of Lima", l: "ch", b: 1586, d: 1617, k: 0, p: "Lima", s: "Dominican tertiary, the first saint of the Americas to be canonised.", w: "Christ found in hidden service to the poor and the sick.", m: "Peru and Latin America; patron of the Americas.", at: ["lima"], f: 1 },
  { n: "George Fox", l: "ch", b: 1624, d: 1691, k: 0, p: "England", s: "Founder of the Quakers: the inner light in every person.", w: "‘That of God in every one’: an inner light.", m: "Quakers worldwide, and the movement to end slavery.", t: ["silent-worship"] },
  { n: "Kateri Tekakwitha", l: "ch", b: 1656, d: 1680, k: 0, p: "Mohawk valley and Kahnawake", s: "Mohawk-Algonquin woman, the first Native American saint from the United States and Canada (2012).", w: "Christ loved in prayer, and in the woods and rivers she knew.", m: "Indigenous Catholics of North America.", at: ["kahnawake"], f: 1 },
  { n: "Kimpa Vita", l: "ch", b: 1684, d: 1706, k: 1, p: "Kingdom of Kongo", s: "Kongolese prophet who taught that Christ and the saints had lived in Kongo; burned at the stake aged about 22.", w: "A Christianity at home in Africa, through which, she said, Saint Anthony spoke.", m: "Kongo; remembered as a forerunner of African independent churches.", at: ["mbanza-kongo"], f: 1 },
  { n: "Emanuel Swedenborg", l: "ch", b: 1688, d: 1772, k: 0, p: "Stockholm", s: "Scientist turned visionary of heaven and the inner sense of scripture.", w: "God is Divine Love and Wisdom; heaven is a state of the soul.", m: "The New Church, and readers such as Blake and Emerson.", at: ["stockholm"] },
  { n: "Seraphim of Sarov", l: "ch", b: 1754, d: 1833, k: 1, p: "Sarov", s: "Acquire a peaceful spirit, he taught, and thousands around you will be saved.", w: "The aim of Christian life is the acquiring of the Holy Spirit.", m: "Russia.", at: ["sarov"], t: ["hesychasm"] },
  { n: "Thérèse of Lisieux", l: "ch", b: 1873, d: 1897, k: 0, p: "Lisieux", s: "The little way: great love in small things.", w: "God as merciful love, met by trusting one's smallness.", m: "Worldwide; a Doctor of the Church.", at: ["lisieux"], f: 1 },
  { n: "Edith Stein", l: "ch", b: 1891, d: 1942, k: 0, p: "Breslau and Cologne", s: "Jewish-born philosopher who became a Carmelite nun; murdered at Auschwitz.", w: "Whoever seeks the truth seeks God, whether they know it or not.", m: "Europe; one of its patron saints.", f: 1 },
  { n: "Simone Weil", l: "ch", b: 1909, d: 1943, k: 0, p: "Paris", s: "Philosopher of attention, affliction and grace.", w: "Attention, taken to its height, is prayer; God waits for us in affliction.", m: "Philosophy and spiritual writing in France and beyond.", f: 1 },
  { n: "Mother Teresa", l: "ch", b: 1910, d: 1997, k: 0, p: "Kolkata", s: "Skopje-born nun of an Albanian family who served the dying poor of Kolkata.", w: "Christ met ‘in the distressing disguise of the poorest of the poor’.", m: "India, and her Missionaries of Charity worldwide.", at: ["kolkata"], f: 1 },
  { n: "Thomas Merton", l: "ch", b: 1915, d: 1968, k: 0, p: "Kentucky", s: "Trappist monk who bridged contemplatives of East and West.", w: "God at the ‘point vierge’, the hidden centre of every person.", m: "America, and dialogue between East and West.", at: ["gethsemani"], t: ["contemplative-prayer"] },

  // ---- Islam and Sufism ----
  { n: "Muhammad", l: "is", b: 570, d: 632, k: 1, p: "Mecca and Medina", s: "Prophet of Islam, to whom Muslims believe the Qur'an was revealed.", w: "God (Allah) is One, without partner, Creator and Most Merciful.", m: "Islam, followed by about a quarter of humankind.", at: ["mecca", "medina"] },
  { n: "Rabia al-Adawiyya", l: "is", b: 714, d: 801, k: 1, p: "Basra", s: "Sufi saint of the love of God for God's sake alone.", w: "Love God not for fear of hell or hope of paradise, but for God alone.", m: "Sufism everywhere.", at: ["basra"], t: ["dhikr"], wiki: "Rabia of Basra", f: 1 },
  { n: "Dhul-Nun al-Misri", l: "is", b: 796, d: 859, k: 1, p: "Akhmim and Cairo", s: "Egyptian Sufi of Akhmim, said to read the old temple inscriptions, who taught ma'rifa, knowing God by the heart.", w: "God is known by the heart's gnosis, not by learning.", m: "Egypt and early Sufism.", at: ["akhmim", "cairo"] },
  { n: "Bayazid Bastami", l: "is", b: 804, d: 874, k: 1, p: "Bastam", s: "Sufi of fana, the passing away of the self in God.", w: "Passing away in God until the ‘I’ no longer remains.", m: "Persian Sufism.", at: ["bastam"] },
  { n: "Mansur al-Hallaj", l: "is", b: 858, d: 922, k: 0, p: "Baghdad", s: "Sufi martyr remembered for the cry: I am the Truth.", w: "God the Real (al-Haqq), so near that the lover's self disappears.", m: "Sufi poetry from Persia to India.", at: ["baghdad"] },
  { n: "Al-Ghazali", l: "is", b: 1058, d: 1111, k: 0, p: "Tus and Baghdad", s: "Theologian who left his chair and found certainty on the Sufi path.", w: "God, the Light of the heavens and the earth, tasted by the purified heart.", m: "Sunni Islam everywhere.", at: ["baghdad", "tus"], t: ["dhikr"] },
  { n: "Moinuddin Chishti", l: "is", b: 1143, d: 1236, k: 1, p: "Ajmer", s: "Sufi master who brought the Chishti order to India.", w: "Serve God with ‘generosity like a river, affection like the sun, hospitality like the earth’.", m: "South Asia: his shrine at Ajmer draws pilgrims of every faith.", at: ["ajmer"], t: ["sama"] },
  { n: "Ibn Arabi", l: "is", b: 1165, d: 1240, k: 0, p: "Murcia and Damascus", s: "Mystic of the unity of being and the heart open to every form.", w: "One Being shows itself in every form; ‘my heart can take on every form’.", m: "Sufism from Morocco to Indonesia.", at: ["murcia", "damascus"] },
  { n: "Shams Tabrizi", l: "is", b: 1185, d: 1248, k: 1, p: "Tabriz and Konya", s: "Wandering dervish whose friendship set Rumi on fire.", w: "God found in friendship and in the breaking of forms.", m: "Sufism everywhere, through Rumi.", at: ["tabriz", "konya"] },
  { n: "Rumi", l: "is", b: 1207, d: 1273, k: 0, p: "Balkh and Konya", s: "Poet of love, longing and the turning remembrance of God.", w: "God as the Beloved; all longing is the reed's longing to return to the reed bed.", m: "Turkey, Iran, Afghanistan, South Asia, and readers worldwide.", at: ["konya"], t: ["sama", "dhikr"] },
  { n: "Hafez", l: "is", b: 1315, d: 1390, k: 1, p: "Shiraz", s: "Poet of love, wine and the divine beloved.", w: "The divine Beloved, praised in images of wine and love.", m: "Iran, where his Divan is kept in many homes.", at: ["shiraz"] },
  { n: "Bulleh Shah", l: "is", b: 1680, d: 1757, k: 1, p: "Punjab", s: "Punjabi Sufi poet who sang past every division.", w: "God is not found in books or rituals but in the beloved within.", m: "Punjab, on both sides of today's border.", at: ["kasur"] },
  { n: "Amadou Bamba", l: "is", b: 1853, d: 1927, k: 0, p: "Senegal", s: "Sufi founder of the Mouride brotherhood, exiled by the French for his influence.", w: "God served through work, prayer and non-violent endurance.", m: "Senegal: the Grand Magal pilgrimage to Touba.", at: ["touba"], t: ["dhikr"] },

  // ---- Indigenous traditions ----
  { n: "Topiltzin Quetzalcoatl", l: "in", b: 895, d: 947, k: 2, p: "Tula", s: "Legendary Toltec priest-king of Tula, remembered in later chronicles as a teacher of the arts. Dates and deeds come from accounts written centuries later.", w: "Served the feathered serpent Quetzalcoatl and, in some accounts, the dual creator Ometeotl.", m: "Mesoamerican memory, from Tula to Cholula and the Aztec court.", at: ["tula", "cholula"], wiki: "Topiltzin Ce Acatl Quetzalcoatl" },
  { n: "Deganawida", l: "in", b: 1100, d: 1500, k: 2, p: "Haudenosaunee lands", s: "The Great Peacemaker, who brought the Great Law of Peace. His era is debated.", w: "The Creator's peace, planted as a great white pine with roots reaching in four directions.", m: "The Haudenosaunee (Iroquois) Confederacy, to this day.", at: ["onondaga"], wiki: "Great Peacemaker" },
  { n: "Nezahualcoyotl", l: "in", b: 1402, d: 1472, k: 0, p: "Texcoco", s: "Poet-king of Texcoco who sang of the brevity of life and of a god ‘by whom all live’.", w: "Tloque Nahuaque, ‘lord of the near and the nigh’, the unseen giver of life.", m: "Mexico, where his portrait has appeared on the 100-peso note.", at: ["texcoco"], wiki: "Nezahualcoyotl (tlatoani)" },
  { n: "Handsome Lake", l: "in", b: 1735, d: 1815, k: 1, p: "Seneca lands", s: "Seneca prophet whose visions became the Code of Handsome Lake, the Longhouse religion.", w: "The Creator, who gave the Haudenosaunee their ceremonies and asked them to turn from alcohol.", m: "Haudenosaunee communities today.", at: ["onondaga"] },
  { n: "Sitting Bull", l: "in", b: 1831, d: 1890, k: 1, p: "Lakota lands", s: "Hunkpapa Lakota holy man and leader, whose Sun Dance vision foretold victory at the Little Bighorn.", w: "Wakan Tanka, the Great Mystery, present in all things.", m: "The Lakota, and Indigenous resistance across North America.", at: ["standing-rock"], t: ["vision-quest"] },
  { n: "Wovoka", l: "in", b: 1856, d: 1932, k: 1, p: "Nevada", s: "Northern Paiute prophet of the Ghost Dance, who preached peace and a renewed earth.", w: "The Creator promised a renewed world to those who danced and lived in peace.", m: "Plains nations in 1889–90." },
  { n: "Black Elk", l: "in", b: 1863, d: 1950, k: 0, p: "Lakota lands", s: "Oglala Lakota holy man of the great vision of the sacred hoop.", w: "Wakan Tanka at the centre of the world, ‘and anywhere is the centre of the world’.", m: "Lakota spirituality, and readers of Black Elk Speaks worldwide.", at: ["black-hills"], t: ["vision-quest", "sweat-lodge"] },
  { n: "María Sabina", l: "in", b: 1894, d: 1985, k: 0, p: "Huautla de Jiménez", s: "Mazatec curandera of Oaxaca whose night healing ceremonies, the veladas, used sacred mushrooms.", w: "Healing through ‘the little ones’ and the Book of wisdom she said God showed her; she prayed to Christ and the saints.", m: "Mexico; her chants are studied as oral poetry.", at: ["huautla"], t: ["velada"], f: 1 },
  { n: "Pablo Amaringo", l: "in", b: 1938, d: 2009, k: 0, p: "Pucallpa", s: "Peruvian vegetalista healer and painter whose paintings show the visions of ayahuasca ceremonies.", w: "The rainforest alive with the spirits of plants, water and air.", m: "Peru, through his Usko-Ayar painting school in Pucallpa.", at: ["pucallpa"], t: ["ayahuasca-ceremony"] },
  { n: "Davi Kopenawa", l: "in", b: 1956, d: 2026, k: 3, p: "Yanomami territory", s: "Yanomami shaman and spokesman, author with Bruce Albert of The Falling Sky.", w: "Omama made the forest, and the xapiri spirits hold up the sky.", m: "Brazil's Amazon, and forest defence worldwide.", at: ["yanomami"], wiki: "Davi Kopenawa Yanomami" },

  // ---- Sikhism ----
  { n: "Guru Nanak", l: "si", b: 1469, d: 1539, k: 0, p: "Punjab", s: "First Sikh Guru: one God, honest work, remembrance and sharing.", w: "Ik Onkar: one Creator, whose name is truth, without fear or enmity, beyond time.", m: "Punjab and Sikhs worldwide.", at: ["nankana-sahib", "kartarpur"], t: ["naam-simran"] },
  { n: "Guru Arjan", l: "si", b: 1563, d: 1606, k: 0, p: "Amritsar", s: "Fifth Sikh Guru, who compiled the Adi Granth and completed the Harmandir Sahib, the Golden Temple.", w: "The One, whose will is sweet even in suffering.", m: "Sikhs everywhere.", at: ["amritsar"], t: ["naam-simran"] },

  // ---- Bahá'í Faith ----
  { n: "Bahá'u'lláh", l: "ba", b: 1817, d: 1892, k: 0, p: "Tehran and Acre", s: "Founder of the Bahá'í Faith: the oneness of God, of religion and of humankind.", w: "One unknowable God, revealed through a succession of messengers.", m: "Worldwide; the Bahá'í World Centre stands in Haifa and Acre.", at: ["tehran", "acre", "haifa"] },
  { n: "Táhirih", l: "ba", b: 1817, d: 1852, k: 1, p: "Qazvin and Tehran", s: "Persian poet and theologian who appeared unveiled at Badasht in 1848; executed in Tehran.", w: "A new age of revelation in which women and men stand equal.", m: "Iran and the Bahá'í world; a symbol of women's emancipation.", at: ["qazvin", "tehran"], f: 1 },
  { n: "The Báb", l: "ba", b: 1819, d: 1850, k: 0, p: "Shiraz", s: "Founder of the Bábí faith, whom Bahá'ís revere as the herald of their own.", w: "God sends a messenger in every age; he announced one still to come.", m: "Iran and, through the Bahá'í Faith, worldwide.", at: ["shiraz", "haifa"], wiki: "Báb" },

  // ---- Independent teachers ----
  { n: "Ralph Waldo Emerson", l: "fr", b: 1803, d: 1882, k: 0, p: "Concord, Massachusetts", s: "Essayist of the Over-Soul and self-reliance.", w: "The Over-Soul, one mind common to all, in which every person shares.", m: "American thought and literature." },
  { n: "Jiddu Krishnamurti", l: "fr", b: 1895, d: 1986, k: 0, p: "India and California", s: "Taught that truth is a pathless land, reached by no organisation.", w: "Truth is a pathless land; the observer is the observed.", m: "Schools in India, England and California.", at: ["ojai"] },
  { n: "Eduard Tomáš", l: "fr", b: 1908, d: 2002, k: 0, p: "Prague", s: "Czech lawyer, yogi and author, born in Przemyśl to Czech parents; he lectured on yoga at the Prague Unitarian church in the 1960s and openly after 1989.", w: "The Absolute, beyond any personal figure, is the one true teacher; he declined to act as a guru.", m: "Czech seekers, through his lectures in Prague and his many books on yoga and meditation.", at: ["prague"], t: ["self-inquiry","yoga-of-attention"], wiki: "cs:Eduard Tomáš" },
  { n: "Míla Tomášová", l: "fr", b: 1920, d: 2001, k: 0, p: "Prague", s: "Czech microbiologist and mystic, born Emilie Selingerová, wife of Eduard Tomáš; after 1989 she lectured with him and wrote books of her own.", w: "God in everything: a lasting experience of unity in which, she wrote, the separate self dissolved into divine being.", m: "Czech readers, through her books and the lectures she gave with her husband.", at: ["prague"], wiki: "cs:Míla Tomášová", f: 1 },
];
/** Lives added from later research (merge-now.mjs), merged into the same list. */
export const LIVES: Life[] = [...BASE_LIVES, ...(EXTRA.lives as unknown as Life[])];

const BASE_PLACES: Record<string, Place> = {
  // Egypt
  saqqara: { n: "Saqqara", kind: "site", country: "Egypt", wiki: "Saqqara" },
  heliopolis: { n: "Heliopolis", kind: "site", country: "Egypt", wiki: "Heliopolis (ancient Egypt)" },
  "deir-el-bahari": { n: "Deir el-Bahari", kind: "temple", country: "Egypt", wiki: "Deir el-Bahari", exp: "hatshepsut-temple" },
  karnak: { n: "Karnak", kind: "temple", country: "Egypt", wiki: "Karnak", exp: "karnak-at-dawn" },
  "medinet-habu": { n: "Medinet Habu", kind: "temple", country: "Egypt", wiki: "Medinet Habu", exp: "medinet-habu" },
  amarna: { n: "Amarna", kind: "site", country: "Egypt", wiki: "Amarna" },
  akhmim: { n: "Akhmim", kind: "city", country: "Egypt", wiki: "Akhmim" },
  hermopolis: { n: "Hermopolis", kind: "site", country: "Egypt", wiki: "Hermopolis" },
  alexandria: { n: "Alexandria", kind: "city", country: "Egypt", wiki: "Alexandria" },
  cairo: { n: "Cairo", kind: "city", country: "Egypt", wiki: "Cairo" },
  lycopolis: { n: "Lycopolis (Asyut)", kind: "city", country: "Egypt", wiki: "Asyut" },
  "holy-family-egypt": { n: "The Holy Family's route in Egypt", kind: "region", country: "Egypt", wiki: "Flight into Egypt" },
  "st-anthony": { n: "Monastery of Saint Anthony", kind: "monastery", country: "Egypt", wiki: "Monastery of Saint Anthony" },
  tabennisi: { n: "Tabennisi", kind: "monastery", country: "Egypt", wiki: "Tabenna", near: { exp: "dendera-abydos", label: "Dendera" } },
  "wadi-natrun": { n: "Wadi el-Natrun", kind: "monastery", country: "Egypt", wiki: "Wadi El Natrun" },
  kellia: { n: "Kellia", kind: "monastery", country: "Egypt", wiki: "Kellia" },
  sinai: { n: "Mount Sinai", kind: "mountain", country: "Egypt", wiki: "Mount Sinai" },
  // Holy Land and Near East
  jerusalem: { n: "Jerusalem", kind: "city", country: "Jerusalem", wiki: "Jerusalem" },
  bethlehem: { n: "Bethlehem", kind: "city", country: "Palestine", wiki: "Bethlehem" },
  nazareth: { n: "Nazareth", kind: "city", country: "Israel", wiki: "Nazareth" },
  galilee: { n: "Sea of Galilee", kind: "region", country: "Israel", wiki: "Sea of Galilee" },
  magdala: { n: "Magdala", kind: "site", country: "Israel", wiki: "Magdala" },
  "jordan-river": { n: "River Jordan", kind: "river", country: "Jordan and Israel", wiki: "Al-Maghtas" },
  carmel: { n: "Mount Carmel", kind: "mountain", country: "Israel", wiki: "Mount Carmel" },
  safed: { n: "Safed", kind: "city", country: "Israel", wiki: "Safed" },
  haifa: { n: "Haifa", kind: "city", country: "Israel", wiki: "Bahá'í World Centre buildings" },
  acre: { n: "Acre", kind: "city", country: "Israel", wiki: "Acre, Israel" },
  damascus: { n: "Damascus", kind: "city", country: "Syria", wiki: "Damascus" },
  mecca: { n: "Mecca", kind: "city", country: "Saudi Arabia", wiki: "Mecca" },
  medina: { n: "Medina", kind: "city", country: "Saudi Arabia", wiki: "Medina" },
  baghdad: { n: "Baghdad", kind: "city", country: "Iraq", wiki: "Baghdad" },
  basra: { n: "Basra", kind: "city", country: "Iraq", wiki: "Basra" },
  // Iran and Central Asia
  yazd: { n: "Yazd", kind: "city", country: "Iran", wiki: "Yazd Atash Behram" },
  bastam: { n: "Bastam", kind: "city", country: "Iran", wiki: "Bastam" },
  tus: { n: "Tus", kind: "city", country: "Iran", wiki: "Tus, Iran" },
  tabriz: { n: "Tabriz", kind: "city", country: "Iran", wiki: "Tabriz" },
  shiraz: { n: "Shiraz", kind: "city", country: "Iran", wiki: "Tomb of Hafez" },
  tehran: { n: "Tehran", kind: "city", country: "Iran", wiki: "Tehran" },
  qazvin: { n: "Qazvin", kind: "city", country: "Iran", wiki: "Qazvin" },
  // Anatolia, Greece, Italy
  konya: { n: "Konya", kind: "city", country: "Türkiye", wiki: "Mevlana Museum" },
  ephesus: { n: "Ephesus", kind: "site", country: "Türkiye", wiki: "Ephesus" },
  tarsus: { n: "Tarsus", kind: "city", country: "Türkiye", wiki: "Tarsus, Mersin" },
  tyana: { n: "Tyana", kind: "site", country: "Türkiye", wiki: "Tyana" },
  constantinople: { n: "Constantinople", kind: "city", country: "Türkiye", wiki: "Constantinople" },
  samos: { n: "Samos", kind: "region", country: "Greece", wiki: "Samos" },
  athens: { n: "Athens", kind: "city", country: "Greece", wiki: "Ancient Agora of Athens" },
  delphi: { n: "Delphi", kind: "temple", country: "Greece", wiki: "Delphi" },
  corinth: { n: "Corinth", kind: "city", country: "Greece", wiki: "Ancient Corinth" },
  patmos: { n: "Patmos", kind: "region", country: "Greece", wiki: "Patmos" },
  patras: { n: "Patras", kind: "city", country: "Greece", wiki: "Patras" },
  nicopolis: { n: "Nicopolis", kind: "site", country: "Greece", wiki: "Nicopolis" },
  "mount-athos": { n: "Mount Athos", kind: "monastery", country: "Greece", wiki: "Mount Athos" },
  thessaloniki: { n: "Thessaloniki", kind: "city", country: "Greece", wiki: "Thessaloniki" },
  croton: { n: "Croton", kind: "city", country: "Italy", wiki: "Crotone" },
  rome: { n: "Rome", kind: "city", country: "Italy", wiki: "Rome" },
  assisi: { n: "Assisi", kind: "city", country: "Italy", wiki: "Basilica of Saint Francis of Assisi" },
  "la-verna": { n: "La Verna", kind: "monastery", country: "Italy", wiki: "La Verna" },
  siena: { n: "Siena", kind: "city", country: "Italy", wiki: "Siena" },
  "monte-cassino": { n: "Monte Cassino", kind: "monastery", country: "Italy", wiki: "Monte Cassino" },
  naples: { n: "Naples", kind: "city", country: "Italy", wiki: "Naples" },
  milan: { n: "Milan", kind: "city", country: "Italy", wiki: "Milan" },
  // Western Europe and North Africa
  hippo: { n: "Hippo Regius", kind: "site", country: "Algeria", wiki: "Hippo Regius" },
  cordoba: { n: "Córdoba", kind: "city", country: "Spain", wiki: "Córdoba, Spain" },
  murcia: { n: "Murcia", kind: "city", country: "Spain", wiki: "Murcia" },
  avila: { n: "Ávila", kind: "city", country: "Spain", wiki: "Ávila, Spain" },
  manresa: { n: "Manresa", kind: "cave", country: "Spain", wiki: "Manresa" },
  santiago: { n: "Santiago de Compostela", kind: "shrine", country: "Spain", wiki: "Santiago de Compostela Cathedral" },
  lisieux: { n: "Lisieux", kind: "shrine", country: "France", wiki: "Basilica of St. Thérèse, Lisieux" },
  "plum-village": { n: "Plum Village", kind: "monastery", country: "France", wiki: "Plum Village Monastery" },
  norwich: { n: "Norwich", kind: "city", country: "England", wiki: "Norwich" },
  kildare: { n: "Kildare", kind: "shrine", country: "Ireland", wiki: "Kildare" },
  bingen: { n: "Bingen", kind: "city", country: "Germany", wiki: "Bingen am Rhein" },
  magdeburg: { n: "Magdeburg", kind: "city", country: "Germany", wiki: "Magdeburg" },
  erfurt: { n: "Erfurt", kind: "city", country: "Germany", wiki: "Erfurt" },
  cologne: { n: "Cologne", kind: "city", country: "Germany", wiki: "Cologne" },
  gorlitz: { n: "Görlitz", kind: "city", country: "Germany", wiki: "Görlitz" },
  stockholm: { n: "Stockholm", kind: "city", country: "Sweden", wiki: "Stockholm" },
  sarov: { n: "Sarov", kind: "monastery", country: "Russia", wiki: "Sarov Monastery" },
  medzhybizh: { n: "Medzhybizh", kind: "city", country: "Ukraine", wiki: "Medzhybizh" },
  // Africa
  touba: { n: "Touba", kind: "shrine", country: "Senegal", wiki: "Great Mosque of Touba" },
  "mbanza-kongo": { n: "Mbanza Kongo", kind: "city", country: "Angola", wiki: "Mbanza-Kongo" },
  // South Asia
  mithila: { n: "Mithila", kind: "region", country: "India and Nepal", wiki: "Mithila (region)" },
  varanasi: { n: "Varanasi", kind: "city", country: "India", wiki: "Varanasi" },
  kalady: { n: "Kalady", kind: "city", country: "India", wiki: "Kalady" },
  sringeri: { n: "Sringeri", kind: "monastery", country: "India", wiki: "Sringeri Sharada Peetham" },
  kedarnath: { n: "Kedarnath", kind: "temple", country: "India", wiki: "Kedarnath Temple" },
  srirangam: { n: "Srirangam", kind: "temple", country: "India", wiki: "Ranganathaswamy Temple, Srirangam" },
  sriperumbudur: { n: "Sriperumbudur", kind: "city", country: "India", wiki: "Sriperumbudur" },
  srivilliputhur: { n: "Srivilliputhur", kind: "temple", country: "India", wiki: "Srivilliputhur Andal Temple" },
  srisailam: { n: "Srisailam", kind: "temple", country: "India", wiki: "Mallikarjuna Temple, Srisailam" },
  nabadwip: { n: "Nabadwip", kind: "city", country: "India", wiki: "Nabadwip" },
  puri: { n: "Puri", kind: "temple", country: "India", wiki: "Jagannath Temple, Puri" },
  vrindavan: { n: "Vrindavan", kind: "city", country: "India", wiki: "Vrindavan" },
  chittorgarh: { n: "Chittorgarh", kind: "city", country: "India", wiki: "Chittor Fort" },
  dwarka: { n: "Dwarka", kind: "temple", country: "India", wiki: "Dwarkadhish Temple" },
  pandharpur: { n: "Pandharpur", kind: "temple", country: "India", wiki: "Vithoba Temple, Pandharpur" },
  dakshineswar: { n: "Dakshineswar", kind: "temple", country: "India", wiki: "Dakshineswar Kali Temple" },
  "belur-math": { n: "Belur Math", kind: "monastery", country: "India", wiki: "Belur Math" },
  kolkata: { n: "Kolkata", kind: "city", country: "India", wiki: "Kolkata" },
  sabarmati: { n: "Sabarmati Ashram", kind: "site", country: "India", wiki: "Sabarmati Ashram" },
  pondicherry: { n: "Pondicherry", kind: "city", country: "India", wiki: "Sri Aurobindo Ashram" },
  arunachala: { n: "Arunachala", kind: "mountain", country: "India", wiki: "Arunachala" },
  amritapuri: { n: "Amritapuri", kind: "site", country: "India", wiki: "Amritapuri" },
  chennai: { n: "Chennai (Mylapore)", kind: "shrine", country: "India", wiki: "San Thome Basilica" },
  ajmer: { n: "Ajmer", kind: "shrine", country: "India", wiki: "Ajmer Sharif Dargah" },
  amritsar: { n: "Amritsar", kind: "temple", country: "India", wiki: "Golden Temple" },
  dharamsala: { n: "Dharamsala", kind: "city", country: "India", wiki: "McLeod Ganj" },
  vaishali: { n: "Vaishali", kind: "site", country: "India", wiki: "Vaishali (ancient city)" },
  pawapuri: { n: "Pawapuri", kind: "temple", country: "India", wiki: "Pawapuri" },
  shikharji: { n: "Shikharji", kind: "mountain", country: "India", wiki: "Shikharji" },
  "bodh-gaya": { n: "Bodh Gaya", kind: "temple", country: "India", wiki: "Mahabodhi Temple" },
  sarnath: { n: "Sarnath", kind: "site", country: "India", wiki: "Sarnath" },
  kushinagar: { n: "Kushinagar", kind: "site", country: "India", wiki: "Kushinagar" },
  nalanda: { n: "Nalanda", kind: "site", country: "India", wiki: "Nalanda mahavihara" },
  lumbini: { n: "Lumbini", kind: "site", country: "Nepal", wiki: "Lumbini" },
  kapilavastu: { n: "Kapilavastu", kind: "site", country: "Nepal", wiki: "Kapilavastu (ancient city)" },
  "nankana-sahib": { n: "Nankana Sahib", kind: "temple", country: "Pakistan", wiki: "Gurdwara Janam Asthan" },
  kartarpur: { n: "Kartarpur", kind: "temple", country: "Pakistan", wiki: "Gurdwara Darbar Sahib Kartarpur" },
  kasur: { n: "Kasur", kind: "shrine", country: "Pakistan", wiki: "Kasur" },
  // Himalaya and East Asia
  kailash: { n: "Mount Kailash", kind: "mountain", country: "Tibet", wiki: "Mount Kailash" },
  samye: { n: "Samye", kind: "monastery", country: "Tibet", wiki: "Samye" },
  lhasa: { n: "Lhasa", kind: "city", country: "Tibet", wiki: "Potala Palace" },
  "paro-taktsang": { n: "Paro Taktsang", kind: "monastery", country: "Bhutan", wiki: "Paro Taktsang" },
  shaolin: { n: "Shaolin Monastery", kind: "monastery", country: "China", wiki: "Shaolin Monastery" },
  nanhua: { n: "Nanhua Temple", kind: "temple", country: "China", wiki: "Nanhua Temple" },
  qufu: { n: "Qufu", kind: "temple", country: "China", wiki: "Temple of Confucius, Qufu" },
  eiheiji: { n: "Eihei-ji", kind: "monastery", country: "Japan", wiki: "Eihei-ji" },
  "wat-pah-pong": { n: "Wat Nong Pah Pong", kind: "monastery", country: "Thailand", wiki: "Wat Nong Pah Pong" },
  // Americas
  "san-francisco": { n: "San Francisco", kind: "city", country: "United States", wiki: "San Francisco Zen Center" },
  chicago: { n: "Chicago", kind: "city", country: "United States", wiki: "Parliament of the World's Religions" },
  ojai: { n: "Ojai", kind: "city", country: "United States", wiki: "Ojai, California" },
  gethsemani: { n: "Abbey of Gethsemani", kind: "monastery", country: "United States", wiki: "Abbey of Our Lady of Gethsemani" },
  onondaga: { n: "Onondaga", kind: "region", country: "United States", wiki: "Onondaga Nation" },
  "standing-rock": { n: "Standing Rock", kind: "region", country: "United States", wiki: "Standing Rock Indian Reservation" },
  "black-hills": { n: "Black Hills", kind: "mountain", country: "United States", wiki: "Black Hills" },
  kahnawake: { n: "Kahnawake", kind: "shrine", country: "Canada", wiki: "Kahnawake" },
  tula: { n: "Tula", kind: "site", country: "Mexico", wiki: "Tula (Mesoamerican site)" },
  cholula: { n: "Cholula", kind: "temple", country: "Mexico", wiki: "Great Pyramid of Cholula" },
  texcoco: { n: "Texcoco", kind: "city", country: "Mexico", wiki: "Texcoco (altepetl)" },
  tepeyac: { n: "Tepeyac", kind: "shrine", country: "Mexico", wiki: "Basilica of Our Lady of Guadalupe" },
  huautla: { n: "Huautla de Jiménez", kind: "city", country: "Mexico", wiki: "Huautla de Jiménez" },
  lima: { n: "Lima", kind: "city", country: "Peru", wiki: "Lima" },
  pucallpa: { n: "Pucallpa", kind: "city", country: "Peru", wiki: "Pucallpa" },
  yanomami: { n: "Yanomami territory", kind: "region", country: "Brazil and Venezuela", wiki: "Yanomami" },
  prague: { n: "Prague", kind: "city", country: "Czech Republic", wiki: "Prague" },
};
/** Places added with new lives (merge-now.mjs). */
export const PLACES: Record<string, Place> = { ...BASE_PLACES, ...(EXTRA.places as unknown as Record<string, Place>) };

export const PRACTICES: Record<string, Practice> = {
  "temple-sleep": { n: "Temple sleep", l: "eg", s: "Sleeping in a sanctuary to receive a healing dream; practised at the Ptolemaic shrine of Imhotep and Amenhotep son of Hapu at Deir el-Bahari.", wiki: "Incubation (ritual)" },
  "neti-neti": { n: "Neti neti", l: "hi", s: "‘Not this, not this’: setting aside every object of experience until only the witness remains.", wiki: "Neti neti" },
  "ashtanga-yoga": { n: "Eight-limbed yoga", l: "hi", s: "Ethics, posture, breath, withdrawal of the senses, concentration, meditation and absorption.", wiki: "Ashtanga (eight limbs of yoga)" },
  bhakti: { n: "Bhakti, loving devotion", l: "hi", s: "Love of a personal God as the whole path: song, service, surrender.", wiki: "Bhakti" },
  kirtan: { n: "Kirtan", l: "hi", s: "Singing the divine names together, in call and response.", wiki: "Kirtan" },
  "yoga-of-attention": { n: "Yoga of attention", l: "fr", s: "Steady, watchful attention to the mind in daily life, as Eduard Tomáš set it out in Jóga pozornosti, drawing on Ramana Maharshi, Krishnamurti and Paul Brunton." },
  "self-inquiry": { n: "Self-inquiry", l: "hi", s: "Asking ‘Who am I?’ and tracing the sense of ‘I’ back to its source.", wiki: "Self-enquiry (Ramana Maharshi)" },
  "kriya-yoga": { n: "Kriya Yoga", l: "hi", s: "A breath and energy technique taught in the line of Lahiri Mahasaya and Yogananda.", wiki: "Kriya Yoga" },
  "integral-yoga": { n: "Integral yoga", l: "hi", s: "Aurobindo's yoga of surrender and transformation of the whole being.", wiki: "Integral yoga" },
  "naam-simran": { n: "Naam simran", l: "si", s: "Remembering the divine Name by repeating it, aloud or silently.", wiki: "Simran" },
  samayika: { n: "Samayika", l: "ja", s: "A Jain practice of forty-eight minutes of equanimity and meditation.", wiki: "Samayika" },
  vipassana: { n: "Insight meditation", l: "bu", s: "Watching sensations, feelings and thoughts arise and pass, seeing impermanence directly.", wiki: "Vipassanā" },
  metta: { n: "Loving-kindness", l: "bu", s: "Wishing well to oneself, to loved ones, to strangers and to all beings.", wiki: "Mettā" },
  zazen: { n: "Zazen", l: "bu", s: "Just sitting, upright and awake, the heart of Zen.", wiki: "Zazen" },
  koan: { n: "Koan practice", l: "bu", s: "Holding a question the thinking mind can't solve, such as the sound of one hand.", wiki: "Kōan" },
  dzogchen: { n: "Dzogchen", l: "bu", s: "Resting in the mind's own empty, luminous nature.", wiki: "Dzogchen" },
  tummo: { n: "Tummo, inner fire", l: "bu", s: "A Tibetan yoga of breath and visualisation that kindles inner heat.", wiki: "Tummo" },
  chod: { n: "Chöd", l: "bu", s: "Offering one's own body in visualisation to cut attachment to self.", wiki: "Chöd" },
  tonglen: { n: "Tonglen", l: "bu", s: "Breathing in the suffering of others, breathing out relief.", wiki: "Tonglen" },
  mindfulness: { n: "Mindfulness", l: "bu", s: "Coming home to the present moment through the breath, in sitting and in daily life.", wiki: "Mindfulness" },
  neidan: { n: "Neidan, inner alchemy", l: "cn", s: "Refining essence, breath and spirit to return to the Tao.", wiki: "Neidan" },
  "stoic-exercises": { n: "Stoic exercises", l: "gr", s: "The evening review, the view from above, and sorting what is up to us from what is not.", wiki: "Stoicism" },
  "contemplation-one": { n: "Neoplatonic contemplation", l: "gr", s: "Turning inward and upward, stripping away all things, towards the One.", wiki: "Henosis" },
  hesychasm: { n: "Hesychasm and the Jesus Prayer", l: "ch", s: "‘Lord Jesus Christ, Son of God, have mercy on me’, joined to the breath in stillness, a path rooted in the Egyptian desert.", wiki: "Hesychasm" },
  "lectio-divina": { n: "Lectio divina", l: "ch", s: "Reading, meditating, praying and resting in a sacred text.", wiki: "Lectio Divina" },
  "spiritual-exercises": { n: "The Spiritual Exercises", l: "ch", s: "Ignatius's four-week retreat of imaginative prayer and discernment.", wiki: "Spiritual Exercises of Ignatius of Loyola" },
  "contemplative-prayer": { n: "Contemplative prayer", l: "ch", s: "Wordless resting in God, as Teresa of Ávila and John of the Cross taught.", wiki: "Contemplative prayer" },
  "silent-worship": { n: "Silent worship", l: "ch", s: "The Quaker meeting: waiting together in silence until someone is moved to speak.", wiki: "Quaker worship" },
  dhikr: { n: "Dhikr, remembrance", l: "is", s: "Repeating the names of God, aloud or in the heart.", wiki: "Dhikr" },
  sama: { n: "Sama", l: "is", s: "Listening to music and poetry as prayer; among the Mevlevi, the turning ceremony.", wiki: "Sema" },
  "vision-quest": { n: "Vision quest", l: "in", s: "Fasting alone on a hill to pray for a vision, the Lakota hanbleceya.", wiki: "Vision quest" },
  "sweat-lodge": { n: "Sweat lodge", l: "in", s: "A ceremony of purification and prayer in a heated lodge, the Lakota inipi.", wiki: "Sweat lodge" },
  velada: { n: "Velada", l: "in", s: "The Mazatec night healing ceremony of chants and prayer.", wiki: "Psilocybin mushroom" },
  "ayahuasca-ceremony": { n: "Ayahuasca ceremony", l: "in", s: "Amazonian healing ceremony led by a curandero, guided by icaros, the songs of the plants.", wiki: "Ayahuasca", living: 1 },
  despacho: { n: "Despacho", l: "in", s: "The Andean offering bundle made by paqos, such as the Q'ero of Peru, for Pachamama and the mountain spirits.", wiki: "Despacho (ritual)", living: 1 },
  "wirikuta-pilgrimage": { n: "Pilgrimage to Wirikuta", l: "in", s: "The Wixárika (Huichol) journey led by a mara'akame to the sacred desert of Wirikuta.", wiki: "Wirikuta", living: 1 },
};

// ---- helpers shared by the server page and the client timeline -------------------------------
export const slugify = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const lifeId = (l: Life) => slugify(l.n.replace(/^The /, ""));
/** "Title" is English Wikipedia; "cs:Title" names another language edition. */
export const wikiUrl = (title: string) => {
  const m = /^([a-z]{2}):(.+)$/.exec(title), lang = m ? m[1] : "en", t = m ? m[2] : title;
  return `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(t.replace(/ /g, "_"))}`;
};
export const laneOf = (k: string) => LANES.find((l) => l.k === k)!;

export function lifeDates(p: Life) {
  if (p.n === "Jesus of Nazareth") return "c. 4 BC – AD 30/33";
  if (p.k === 3) return `born ${p.b}`;
  const a = p.b < 0 && p.d < 0 ? `${-p.b}–${-p.d} BC` : p.b < 0 ? `${-p.b} BC – AD ${p.d}` : p.d < 1000 ? `AD ${p.b}–${p.d}` : `${p.b}–${p.d}`;
  return p.k === 2 ? `c. ${a} (uncertain)` : p.k === 1 ? `c. ${a}` : a;
}

/** Lives that hold a place in their memory, for the places index. */
export function livesAt(placeId: string) {
  return LIVES.filter((l) => l.at?.includes(placeId));
}
export function livesPractising(id: string) {
  return LIVES.filter((l) => l.t?.includes(id));
}

export const UPDATED = "2026-12-24";

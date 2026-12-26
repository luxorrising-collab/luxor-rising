// Nominations for the Timeline of Now (saints, sages and teachers): who is proposed, and the
// rules that decide. Voices and shares open the door; the rules decide.
// Living people are described factually; documented controversies are stated
// with sources, never hidden and never sensationalised.

import type { IdeaKey } from "./ideas";

export type Nominee = {
  id: string;
  n: string;
  l: string;
  b: number;
  d?: number;
  p: string;
  s: string;
  cr: string;
  ol: string;
  ideas: IdeaKey[];
  c: string[];
  /** a neutral, sourced line on public controversy or legal history, when there is one */
  pub?: string;
  wiki?: string;
  src: string[];
  /** shown instead of the birth year when it is not published */
  bLabel?: string;
  /** when the nomination was opened */
  since: string;
};

export const RULES: { h: string; p: string }[] = [
  { h: "Remembered, not self-proclaimed", p: "A living tradition or a lasting community must regard the person as holy, awakened or wise. A claim made only by the person, or only by their own organisation, is not enough." },
  { h: "A teaching on record", p: "Their outlook on life and on creation must be documented, in their own words or in records kept by students, so that any reader can check it." },
  { h: "Two independent sources", p: "At least two reliable sources independent of the person and their organisation: reference works, scholarship or established press." },
  { h: "Fruits before fame", p: "A lasting teaching, and the lives it has shaped over time, weigh more than fame, follower counts or social shares." },
  { h: "The facts in full", p: "Documented public controversies and legal findings are stated plainly beside the teaching, with their sources. Nothing is hidden and nothing is sensationalised." },
  { h: "Living teachers say so", p: "Living teachers are marked as living and their entries are reviewed every year, because a life is not finished until it is lived." },
  { h: "Never bought, never lobbied", p: "A place on the timeline cannot be paid for or requested by a person's organisation. Organisations and families may ask us to correct a fact, with a source." },
  { h: "Voices open the door, the rules decide", p: "Voices and shares move a nomination up the review queue. The editors decide against these rules and publish the reasons, whichever way they go." },
];

// The first nominations (opened 24 December 2026), then modern teachers from many countries
// and ways (25 December 2026). Filled from sourced research.
export const NOMINEES: Nominee[] = [
  {
    "id": "ram-dass",
    "n": "Ram Dass",
    "l": "hi",
    "b": 1931,
    "d": 2019,
    "p": "Boston, India and Maui",
    "s": "Born Richard Alpert in Boston; Harvard psychologist who met Neem Karoli Baba in India in 1967 and wrote Be Here Now (1971).",
    "cr": "One divine presence lives in everyone and everything. The world is that presence in many forms, so meeting any being is, in the end, meeting the same one.",
    "ol": "Be here now. Love everyone, serve everyone, remember the divine; let service, ageing and even illness become the path, and meet each person as a soul.",
    "ideas": [
      "love",
      "within",
      "justice"
    ],
    "c": [
      "United States",
      "India"
    ],
    "pub": "In 1963 Harvard dismissed him over his psychedelic research with Timothy Leary, including work with psilocybin; he later turned from psychedelics to the devotional path of his guru.",
    "wiki": "Ram Dass",
    "src": [
      "https://en.wikipedia.org/wiki/Ram_Dass",
      "https://ramdass.org/about-ram-dass/"
    ],
    "since": "2026-12-24"
  },
  {
    "id": "osho",
    "n": "Osho (Rajneesh)",
    "l": "fr",
    "b": 1931,
    "d": 1990,
    "p": "Jabalpur, Pune and Oregon",
    "s": "Born Chandra Mohan Jain in Kuchwada; philosophy teacher turned guru, first known as Bhagwan Shree Rajneesh, who taught in Pune and in Oregon.",
    "cr": "There is no maker standing apart; existence itself is the divine. Life is to be celebrated, not escaped, and each moment is new for the one who is awake to it.",
    "ol": "Join the Buddha and Zorba: meditate, and live fully. Accept your desires and see through them, drop the ego by witnessing, and die to the past each moment so you are new.",
    "ideas": [
      "within",
      "silence",
      "empty"
    ],
    "c": [
      "India",
      "United States"
    ],
    "pub": "In 1985, after members of his Oregon commune led by his secretary Ma Anand Sheela were found to have carried out a 1984 salmonella poisoning in The Dalles, for which she and others were convicted, he entered an Alford plea to two immigration charges and left the United States; no evidence has shown he took part in those crimes.",
    "wiki": "Rajneesh",
    "src": [
      "https://en.wikipedia.org/wiki/Rajneesh",
      "https://en.wikipedia.org/wiki/1984_Rajneeshee_bioterror_attack"
    ],
    "since": "2026-12-24"
  },
  {
    "id": "sadhguru",
    "n": "Sadhguru (Jaggi Vasudev)",
    "l": "hi",
    "b": 1957,
    "p": "Mysore and Coimbatore",
    "s": "Jagadish Vasudev, yoga teacher and founder in 1992 of the Isha Foundation, whose centre lies below the Velliangiri Mountains near Coimbatore.",
    "cr": "The source of creation is not far away; it works within every human being. Yoga is a way to touch that source directly rather than believe in it.",
    "ol": "Take responsibility for your inner life: engineer it with practice so that joy does not depend on outside things, and extend that care to soil, rivers and all life.",
    "ideas": [
      "within",
      "one"
    ],
    "c": [
      "India"
    ],
    "pub": "Isha Foundation has faced court petitions and official reports, including a habeas corpus petition over two adult women at its centre that India's Supreme Court closed on 18 October 2024 after they said they stayed by choice, a 2018 CAG report on buildings in a protected area, and 2025 POCSO police complaints concerning its school, which it disputes.",
    "wiki": "Sadhguru",
    "src": [
      "https://en.wikipedia.org/wiki/Sadhguru",
      "https://en.wikipedia.org/wiki/Isha_Foundation",
      "https://www.scconline.com/blog/post/2024/10/18/habeas-corpus-petition-against-isha-yoga-centre-closed-supreme-court-legal-news/",
      "https://isha.sadhguru.org/en/wisdom/article/what-is-shambhavi-mahamudra"
    ],
    "since": "2026-12-24"
  },
  {
    "id": "eckhart-tolle",
    "n": "Eckhart Tolle",
    "l": "fr",
    "b": 1948,
    "p": "Lünen, Cambridge and Vancouver",
    "s": "Born Ulrich Leonard Tölle in Lünen, Germany; spiritual teacher and author of The Power of Now (1997) and A New Earth (2005), who teaches from Vancouver.",
    "cr": "Beneath every form lies a formless, living stillness that is the source of all things. It is not far away: it is the awareness that is reading these words.",
    "ol": "Live in the present moment. Watch the thinking mind instead of being run by it, accept what is, and let action come from presence rather than from the ego's fear.",
    "ideas": ["mind", "silence", "within"],
    "c": ["Canada", "United Kingdom", "Germany"],
    "wiki": "Eckhart Tolle",
    "src": [
      "https://en.wikipedia.org/wiki/Eckhart_Tolle",
      "https://eckharttolle.com/about/"
    ],
    "since": "2026-12-24"
  },
  {
    "id": "richard-rohr",
    "n": "Richard Rohr",
    "l": "ch",
    "b": 1943,
    "p": "Topeka, Cincinnati and Albuquerque",
    "s": "American Franciscan friar and priest who founded the Center for Action and Contemplation in Albuquerque in 1987; author of The Universal Christ (2019).",
    "cr": "Creation is the first body of Christ: the divine presence has been in matter from the beginning, so everything that exists already carries God within it.",
    "ol": "Hold action and contemplation together. Pray in silence, let go of the false self, and turn that inner freedom into care for the poor and the excluded.",
    "ideas": ["within", "silence", "justice"],
    "c": ["United States"],
    "pub": "Some Catholic and evangelical critics question whether his teaching on the 'Universal Christ' fits orthodox Christian doctrine.",
    "wiki": "Richard Rohr",
    "src": [
      "https://en.wikipedia.org/wiki/Richard_Rohr",
      "https://cac.org/about/richard-rohr/"
    ],
    "since": "2026-12-24"
  },
  {
    "id": "desmond-tutu",
    "n": "Desmond Tutu",
    "l": "ch",
    "b": 1931,
    "d": 2021,
    "p": "Klerksdorp, Johannesburg and Cape Town",
    "s": "South African archbishop of Cape Town who opposed apartheid without violence, received the Nobel Peace Prize in 1984 and chaired the Truth and Reconciliation Commission.",
    "cr": "Every person is made in the image of the divine, so each life carries the same worth. We are bound together: a person is a person through other people.",
    "ol": "Tell the truth about harm, then choose forgiveness over revenge. Laugh, pray and keep standing with those who are pushed aside.",
    "ideas": [
      "justice",
      "love",
      "peace"
    ],
    "c": [
      "South Africa"
    ],
    "wiki": "Desmond Tutu",
    "src": [
      "https://en.wikipedia.org/wiki/Desmond_Tutu",
      "https://www.nobelprize.org/prizes/peace/1984/tutu/biographical/"
    ],
    "since": "2026-12-25"
  },
  {
    "id": "martin-luther-king",
    "n": "Martin Luther King Jr.",
    "l": "ch",
    "b": 1929,
    "d": 1968,
    "p": "Atlanta, Montgomery and Memphis",
    "s": "American Baptist minister who led the civil rights movement through non-violent resistance; Nobel Peace Prize 1964; killed in Memphis in 1968.",
    "cr": "The arc of the moral universe is long, and it bends toward justice. Love is the force that holds creation together and the only force that can turn an enemy into a friend.",
    "ol": "Resist injustice without hatred and without violence. Meet hate with love, and work for the beloved community in which every person is free.",
    "ideas": [
      "justice",
      "peace",
      "love"
    ],
    "c": [
      "United States"
    ],
    "pub": "In 1991 a Boston University committee found that parts of his 1955 doctoral dissertation were taken from other writers without proper credit; the university kept his degree.",
    "wiki": "Martin Luther King Jr.",
    "src": [
      "https://en.wikipedia.org/wiki/Martin_Luther_King_Jr.",
      "https://www.nobelprize.org/prizes/peace/1964/king/biographical/"
    ],
    "since": "2026-12-25"
  },
  {
    "id": "abraham-joshua-heschel",
    "n": "Abraham Joshua Heschel",
    "l": "he",
    "b": 1907,
    "d": 1972,
    "p": "Warsaw, Berlin and New York",
    "s": "Rabbi and philosopher from a Hasidic family in Warsaw who taught in New York; author of The Sabbath (1951) and God in Search of Man (1955); marched with Martin Luther King Jr. at Selma.",
    "cr": "The world is not only a thing to be used but a wonder to be met. God is in search of the human being, and awe is the beginning of knowing.",
    "ol": "Keep radical amazement. Make the Sabbath a palace in time, and let prayer turn into action: at Selma he said he felt his legs were praying.",
    "ideas": [
      "presence",
      "justice",
      "within"
    ],
    "c": [
      "Poland",
      "United States"
    ],
    "wiki": "Abraham Joshua Heschel",
    "src": [
      "https://en.wikipedia.org/wiki/Abraham_Joshua_Heschel",
      "https://www.britannica.com/biography/Abraham-Joshua-Heschel"
    ],
    "since": "2026-12-25"
  },
  {
    "id": "pema-chodron",
    "n": "Pema Chödrön",
    "l": "bu",
    "b": 1936,
    "p": "New York and Gampo Abbey, Nova Scotia",
    "s": "Born Deirdre Blomfield-Brown in New York; ordained nun and student of Chögyam Trungpa, resident teacher at Gampo Abbey; author of When Things Fall Apart (1997).",
    "cr": "Everything is impermanent and open; there is no solid ground. Our basic nature is awake, warm and good, under the habits that cover it.",
    "ol": "Lean into what you fear instead of running from it. Stay with the groundlessness, breathe in pain and breathe out ease for others, and be gentle with yourself.",
    "ideas": [
      "empty",
      "presence",
      "love"
    ],
    "c": [
      "United States",
      "Canada"
    ],
    "wiki": "Pema Chödrön",
    "src": [
      "https://en.wikipedia.org/wiki/Pema_Ch%C3%B6dr%C3%B6n",
      "https://pemachodronfoundation.org"
    ],
    "since": "2026-12-25"
  },
  {
    "id": "byron-katie",
    "n": "Byron Katie",
    "l": "fr",
    "b": 1942,
    "p": "Barstow and Ojai, California",
    "s": "American teacher who, after a turning point in 1986, developed The Work, four questions and a turnaround for meeting stressful thoughts; author of Loving What Is (2002).",
    "cr": "Reality is kind as it is; suffering comes from arguing with what is. When a thought is questioned, the peace that was already here is found.",
    "ol": "Ask of each stressful thought: is it true? Can you absolutely know it is true? How do you react when you believe it? Who would you be without it?",
    "ideas": [
      "presence",
      "mind",
      "freedom"
    ],
    "c": [
      "United States"
    ],
    "wiki": "Byron Katie",
    "src": [
      "https://en.wikipedia.org/wiki/Byron_Katie",
      "https://thework.com"
    ],
    "since": "2026-12-25"
  },
  {
    "id": "ajahn-brahm",
    "n": "Ajahn Brahm",
    "l": "bu",
    "b": 1951,
    "p": "London, Thailand and Perth",
    "s": "Born Peter Betts in London; Cambridge physics graduate ordained in Thailand under Ajahn Chah, abbot of Bodhinyana Monastery near Perth since 1983.",
    "cr": "All that arises passes away. Stillness is not made but uncovered, when the mind stops reaching and lets go.",
    "ol": "Be kind to the breath and to yourself. Let go, be still and be grateful; open the door of your heart to whatever comes, including your own mistakes.",
    "ideas": [
      "empty",
      "silence",
      "love"
    ],
    "c": [
      "United Kingdom",
      "Australia"
    ],
    "pub": "In 2009 he took part in the full ordination of four Theravada nuns in Perth; the Thai Wat Pah Pong community then removed Bodhinyana Monastery from its branch network.",
    "wiki": "Ajahn Brahm",
    "src": [
      "https://en.wikipedia.org/wiki/Ajahn_Brahm",
      "https://bswa.org"
    ],
    "since": "2026-12-25"
  },
  {
    "id": "tenzin-palmo",
    "n": "Jetsunma Tenzin Palmo",
    "l": "bu",
    "b": 1943,
    "p": "London, Lahaul and Himachal Pradesh",
    "s": "Born Diane Perry in London; one of the first Western women ordained in the Tibetan tradition, she lived twelve years in a Himalayan cave and founded Dongyu Gatsal Ling nunnery.",
    "cr": "Mind is clear and knowing by nature; what clouds it passes like weather. Awakening is possible for women and men alike.",
    "ol": "Bring awareness into the present moment, whatever you are doing. Practise in daily life, not only on the cushion, and give women the same chance to practise.",
    "ideas": [
      "presence",
      "mind",
      "feminine"
    ],
    "c": [
      "United Kingdom",
      "India"
    ],
    "wiki": "Tenzin Palmo",
    "src": [
      "https://en.wikipedia.org/wiki/Tenzin_Palmo",
      "https://tenzinpalmo.com"
    ],
    "since": "2026-12-25"
  },
  {
    "id": "inayat-khan",
    "n": "Hazrat Inayat Khan",
    "l": "is",
    "b": 1882,
    "d": 1927,
    "p": "Baroda, London, Suresnes and Delhi",
    "s": "Indian musician of the Baroda court who brought a universal Sufi message to Europe and America from 1910 and founded the Sufi Order in the West.",
    "cr": "There is one God, the Light of all souls, and one truth behind every religion. The whole of creation is music: vibration and harmony.",
    "ol": "Tune the heart like an instrument. Make life a harmony, serve the other, and honour every faith as a lamp of the same light.",
    "ideas": [
      "unity",
      "word",
      "love"
    ],
    "c": [
      "India",
      "France"
    ],
    "wiki": "Inayat Khan",
    "src": [
      "https://en.wikipedia.org/wiki/Inayat_Khan",
      "https://www.sufimovement.org"
    ],
    "since": "2026-12-25"
  },
  {
    "id": "bede-griffiths",
    "n": "Bede Griffiths",
    "l": "ch",
    "b": 1906,
    "d": 1993,
    "p": "Walton-on-Thames, Oxford and Shantivanam, Tamil Nadu",
    "s": "English Benedictine monk, student of C. S. Lewis at Oxford, who led the Saccidananda Ashram (Shantivanam) in Tamil Nadu from 1968, joining Christian and Indian contemplative life.",
    "cr": "One divine reality is reflected in the scriptures of East and West. The cosmos, the human being and God are one whole, held in a marriage of East and West.",
    "ol": "Live simply and pray in silence. Let the contemplative traditions meet without losing what is their own.",
    "ideas": [
      "unity",
      "silence",
      "one"
    ],
    "c": [
      "United Kingdom",
      "India"
    ],
    "wiki": "Bede Griffiths",
    "src": [
      "https://en.wikipedia.org/wiki/Bede_Griffiths",
      "https://www.camaldolese.org"
    ],
    "since": "2026-12-25"
  },
  {
    "id": "zalman-schachter-shalomi",
    "n": "Zalman Schachter-Shalomi",
    "l": "he",
    "b": 1924,
    "d": 2014,
    "p": "Żółkiew, Vienna, Winnipeg and Boulder",
    "s": "Rabbi born in Żółkiew (now Zhovkva) and raised in Vienna, who fled the Nazis, was ordained in the Chabad movement and founded the Jewish Renewal movement.",
    "cr": "Creation is alive with the divine; the earth itself is part of God's body. Each faith is a vital organ of one planetary life.",
    "ol": "Pray with joy and with your own words. Grow old consciously, as an elder, and talk with people of every path.",
    "ideas": [
      "unity",
      "within",
      "spirits"
    ],
    "c": [
      "Poland",
      "Canada",
      "United States"
    ],
    "wiki": "Zalman Schachter-Shalomi",
    "src": [
      "https://en.wikipedia.org/wiki/Zalman_Schachter-Shalomi",
      "https://www.aleph.org"
    ],
    "since": "2026-12-25"
  },
  {
    "id": "swami-sivananda",
    "n": "Swami Sivananda",
    "l": "hi",
    "b": 1887,
    "d": 1963,
    "p": "Pattamadai, Malaya and Rishikesh",
    "s": "Tamil physician who worked in Malaya, renounced the world and founded the Divine Life Society in Rishikesh in 1936; his students carried yoga worldwide.",
    "cr": "The divine dwells in every being. Truth is one, and serving others is serving that one.",
    "ol": "Serve, love, give, purify, meditate, realise. Be good, do good, and join the yogas of action, devotion, knowledge and meditation.",
    "ideas": [
      "within",
      "love",
      "unity"
    ],
    "c": [
      "India",
      "Malaysia"
    ],
    "wiki": "Sivananda Saraswati",
    "src": [
      "https://en.wikipedia.org/wiki/Sivananda_Saraswati",
      "https://www.sivanandaonline.org"
    ],
    "since": "2026-12-25"
  },
  {
    "id": "the-mother",
    "n": "Mirra Alfassa (The Mother)",
    "l": "hi",
    "b": 1878,
    "d": 1973,
    "p": "Paris and Pondicherry",
    "s": "Paris-born painter and occultist who joined Sri Aurobindo in Pondicherry in 1920, led his ashram and founded the township of Auroville in 1968.",
    "cr": "The divine consciousness is waiting to descend into matter; the body and the earth themselves can become divine.",
    "ol": "Offer every act, however small, to the divine. Be sincere, aspire, surrender and let the inner light work through daily life.",
    "ideas": [
      "surrender",
      "feminine",
      "within"
    ],
    "c": [
      "France",
      "India"
    ],
    "wiki": "Mirra Alfassa",
    "src": [
      "https://en.wikipedia.org/wiki/Mirra_Alfassa",
      "https://www.sriaurobindoashram.org"
    ],
    "since": "2026-12-25"
  },
  {
    "id": "irina-tweedie",
    "n": "Irina Tweedie",
    "l": "is",
    "b": 1907,
    "d": 1999,
    "p": "Russia, Kanpur and London",
    "s": "Russian-born teacher who met the Naqshbandi Sufi teacher Bhai Sahib in Kanpur in 1961; her diary was published as Daughter of Fire; she taught in London.",
    "cr": "The divine is the Beloved, and the heart is the place where the Beloved is met. All longing is in the end the Beloved's longing for us.",
    "ol": "Let the heart be opened by love and longing. Keep silent meditation of the heart, and remember the Beloved in daily life.",
    "ideas": [
      "love",
      "surrender",
      "silence"
    ],
    "c": [
      "Russia",
      "India",
      "United Kingdom"
    ],
    "wiki": "Irina Tweedie",
    "src": [
      "https://en.wikipedia.org/wiki/Irina_Tweedie",
      "https://www.goldensufi.org"
    ],
    "since": "2026-12-25"
  },
  {
    "id": "vimala-thakar",
    "n": "Vimala Thakar",
    "l": "fr",
    "b": 1921,
    "d": 2009,
    "p": "Akola, Mount Abu and Dalhousie",
    "s": "Indian social activist in the land-gift movement who, after meeting Jiddu Krishnamurti, taught meditation and inner revolution across the world.",
    "cr": "Life is one undivided whole; the sacred is the wholeness of life itself, met in silence.",
    "ol": "Observe yourself without judging. Let silence transform you, and let inner change become social change.",
    "ideas": [
      "presence",
      "silence",
      "justice"
    ],
    "c": [
      "India"
    ],
    "wiki": "Vimala Thakar",
    "src": [
      "https://en.wikipedia.org/wiki/Vimala_Thakar",
      "https://www.vimalathakar.com"
    ],
    "since": "2026-12-25"
  },
  {
    "id": "dadi-janki",
    "n": "Dadi Janki",
    "l": "hi",
    "b": 1916,
    "d": 2020,
    "p": "Hyderabad (Sindh), London and Mount Abu",
    "s": "Founding member of the Brahma Kumaris who brought its teaching to London in 1974 and led it from 2007 until her death at 104.",
    "cr": "Each person is a soul, a point of light, and the Supreme Soul is the one parent of all. Time moves in a great cycle that renews itself.",
    "ol": "Remember who you are: a peaceful soul. Keep silence, think well of everyone, and serve with a clean, honest heart.",
    "ideas": [
      "within",
      "cycle",
      "silence"
    ],
    "c": [
      "Pakistan",
      "United Kingdom",
      "India"
    ],
    "wiki": "Dadi Janki",
    "src": [
      "https://en.wikipedia.org/wiki/Dadi_Janki",
      "https://www.brahmakumaris.org"
    ],
    "since": "2026-12-25"
  },
  {
    "id": "oren-lyons",
    "n": "Oren Lyons",
    "l": "in",
    "b": 1930,
    "p": "Onondaga Nation, New York",
    "s": "Faithkeeper of the Turtle Clan of the Onondaga Nation, professor and speaker for Indigenous peoples at the United Nations.",
    "cr": "The earth is our mother and the source of life; we are part of creation, not its owners. Every decision is weighed for the seventh generation to come.",
    "ol": "Give thanks to all of creation first. Think seven generations ahead, and speak for those who cannot speak: the water, the animals, the unborn.",
    "ideas": [
      "spirits",
      "order",
      "justice"
    ],
    "c": [
      "United States"
    ],
    "wiki": "Oren Lyons",
    "src": [
      "https://en.wikipedia.org/wiki/Oren_Lyons",
      "https://www.onondaganation.org"
    ],
    "since": "2026-12-25"
  },
  {
    "id": "anthony-de-mello",
    "n": "Anthony de Mello",
    "l": "ch",
    "b": 1931,
    "d": 1987,
    "p": "Bombay and Pune",
    "s": "Indian Jesuit priest and psychotherapist who founded the Sadhana Institute in Pune; author of Sadhana: A Way to God (1978) and Awareness.",
    "cr": "God is met in the present moment, not in ideas about God. Awareness itself frees: what you see clearly, falls away.",
    "ol": "Wake up. Watch your thoughts and feelings without judging, drop attachments, and pray with the body, the senses and silence.",
    "ideas": [
      "presence",
      "freedom",
      "silence"
    ],
    "c": [
      "India"
    ],
    "pub": "In 1998, after his death, the Vatican's Congregation for the Doctrine of the Faith issued a notification warning that some of his writings were incompatible with Catholic faith.",
    "wiki": "Anthony de Mello",
    "src": [
      "https://en.wikipedia.org/wiki/Anthony_de_Mello",
      "https://www.britannica.com/biography/Anthony-de-Mello"
    ],
    "since": "2026-12-25"
  },
  {
    "id": "menachem-mendel-schneerson",
    "n": "Menachem Mendel Schneerson",
    "l": "he",
    "b": 1902,
    "d": 1994,
    "p": "Mykolaiv, Berlin, Paris and New York",
    "s": "The seventh Lubavitcher Rebbe, who led the Chabad movement from Brooklyn from 1951 and sent emissaries to communities across the world.",
    "cr": "Every part of the world holds a spark of the divine waiting to be raised. A single good deed can tip the whole world toward its redemption.",
    "ol": "Add in light: one more act of goodness and kindness. Reach out to every person, wherever they are, and make the world a dwelling place for God.",
    "ideas": [
      "within",
      "justice",
      "love"
    ],
    "c": [
      "Ukraine",
      "United States"
    ],
    "pub": "Some of his followers came to believe he was the Messiah; this belief is contested within Chabad and in the wider Jewish world.",
    "wiki": "Menachem Mendel Schneerson",
    "src": [
      "https://en.wikipedia.org/wiki/Menachem_Mendel_Schneerson",
      "https://www.chabad.org/therebbe/default_cdo/jewish/The-Rebbe.htm"
    ],
    "since": "2026-12-25"
  },
  {
    "id": "said-nursi",
    "n": "Said Nursi",
    "l": "is",
    "b": 1877,
    "d": 1960,
    "p": "Nurs, Van, Barla and Isparta",
    "s": "Kurdish scholar from eastern Anatolia whose Risale-i Nur commentary on the Qur'an was written largely in exile and prison and became the root of a wide reading movement in Turkey.",
    "cr": "The universe is a book written by its Maker: every flower and atom points to the One who made it.",
    "ol": "Read creation as signs of the divine names. Hold faith with reason, act with sincerity, and answer force with patience and positive action.",
    "ideas": [
      "one",
      "order",
      "justice"
    ],
    "c": [
      "Turkey"
    ],
    "pub": "The Turkish state exiled and imprisoned him repeatedly between 1925 and 1950 over his writings and following.",
    "wiki": "Said Nursi",
    "src": [
      "https://en.wikipedia.org/wiki/Said_Nursi",
      "https://www.britannica.com/biography/Said-Nursi"
    ],
    "since": "2026-12-25"
  },
  {
    "id": "ajahn-sumedho",
    "n": "Ajahn Sumedho",
    "l": "bu",
    "b": 1934,
    "p": "Seattle, Thailand and Amaravati, England",
    "s": "Born Robert Jackman in Seattle; Peace Corps volunteer ordained under Ajahn Chah, who founded Chithurst and Amaravati monasteries in England.",
    "cr": "All conditioned things are impermanent; what knows them is not a thing. The sound of silence is always here.",
    "ol": "Be the knowing, here and now. Let things be as they are, notice the space around them and rest in awareness.",
    "ideas": [
      "presence",
      "empty",
      "silence"
    ],
    "c": [
      "United States",
      "Thailand",
      "United Kingdom"
    ],
    "wiki": "Ajahn Sumedho",
    "src": [
      "https://en.wikipedia.org/wiki/Ajahn_Sumedho",
      "https://www.amaravati.org"
    ],
    "since": "2026-12-25"
  },
  {
    "id": "satya-ji",
    "n": "Satya Ji (Satya Speaks)",
    "l": "fr",
    "b": 0,
    "bLabel": "birth year not published · living",
    "p": "The Himalayas, India (as his own pages say)",
    "s": "A teacher known as Satya Ji (a Substack profile for the project carries the name Satyakaam Ramkrishan) who shares talks as Satya Speaks on YouTube, Telegram and his own website. Little is documented beyond his own pages.",
    "cr": "Life is not a problem to solve but a work of art to be appreciated: the play of a divine artist. Consciousness, meditation and creative energy are one movement.",
    "ol": "Meet boredom and restlessness with attention instead of escape. Let meditation flow into art, sound and movement, and live as a creative act.",
    "ideas": [
      "presence",
      "within",
      "word"
    ],
    "c": [
      "India"
    ],
    "pub": "So far described only by his own channels; no independent reference work or press has been found. Under our rules a nomination needs two independent sources before review can finish.",
    "src": [
      "https://www.youtube.com/@Satya_Speaks",
      "https://www.satyaspeaks.co",
      "https://t.me/s/satya_speaks",
      "https://1kvictories.substack.com/about"
    ],
    "since": "2026-12-25"
  }
];

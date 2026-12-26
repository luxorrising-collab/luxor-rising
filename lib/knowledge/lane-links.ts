// How the traditions met: where one grew from another, shared its roots, or
// left a mark on it. Drawn as arcs of light on the timeline and listed on the
// traditions page. Conservative on purpose: only links the cited reference
// works state; disputed ones are marked "debated" and worded as such.

export type LaneLink = {
  from: string; to: string; year: number; label: string;
  kind: "grew from" | "shared roots" | "met" | "debated";
  line: string; src: { t: string; u: string };
};

export const LANE_LINKS: LaneLink[] = [
  { from: "eg", to: "he", year: -950, label: "c. 10th to 6th century BC", kind: "met", line: "Part of the Book of Proverbs (22:17 to 24:22) closely follows the Egyptian Instruction of Amenemope.", src: { t: "Instruction of Amenemope (Wikipedia)", u: "https://en.wikipedia.org/wiki/Instruction_of_Amenemope" } },
  { from: "zo", to: "he", year: -530, label: "after the Babylonian exile", kind: "debated", line: "Many scholars see Persian influence on later Jewish ideas of angels, judgement and resurrection; others doubt it.", src: { t: "Zoroastrianism and Judaism (Encyclopaedia Iranica)", u: "https://www.iranicaonline.org/articles/judaism-iii-zoroastrianism" } },
  { from: "hi", to: "bu", year: -528, label: "c. 5th century BC", kind: "shared roots", line: "The Buddha taught in the Ganges world of the Vedas and the wandering seekers, sharing words such as karma, rebirth and liberation while rejecting Vedic sacrifice and caste.", src: { t: "Buddhism (Encyclopaedia Britannica)", u: "https://www.britannica.com/topic/Buddhism" } },
  { from: "hi", to: "ja", year: -800, label: "c. 9th to 6th century BC", kind: "shared roots", line: "Jainism grew among the same Ganges seekers, sharing karma and rebirth and teaching non-harm to every living being.", src: { t: "Jainism (Encyclopaedia Britannica)", u: "https://www.britannica.com/topic/Jainism" } },
  { from: "eg", to: "gr", year: -150, label: "Hellenistic Alexandria", kind: "met", line: "In Alexandria Greek and Egyptian thought met; the Hermetic writings join Greek philosophy with the Egyptian god Thoth as Hermes Trismegistus.", src: { t: "Hermeticism (Wikipedia)", u: "https://en.wikipedia.org/wiki/Hermeticism" } },
  { from: "he", to: "ch", year: 30, label: "c. AD 30", kind: "grew from", line: "Jesus and his first followers were Jews; the Hebrew Bible became the Christian Old Testament.", src: { t: "Christianity (Encyclopaedia Britannica)", u: "https://www.britannica.com/topic/Christianity" } },
  { from: "bu", to: "cn", year: 65, label: "1st century AD on", kind: "met", line: "Buddhism reached China in the first century AD; meeting Taoist thought, it gave rise to Chan, later Zen.", src: { t: "Chan (Encyclopaedia Britannica)", u: "https://www.britannica.com/topic/Chan-Buddhism" } },
  { from: "gr", to: "ch", year: 200, label: "2nd to 5th century", kind: "met", line: "Plato and the Neoplatonists shaped Christian theology, from Clement and Origen of Alexandria to Augustine.", src: { t: "Neoplatonism (Stanford Encyclopedia of Philosophy)", u: "https://plato.stanford.edu/entries/neoplatonism/" } },
  { from: "he", to: "is", year: 610, label: "from AD 610", kind: "shared roots", line: "The Qur'an honours Abraham, Moses, David and the prophets of Israel as messengers of the one God.", src: { t: "Abrahamic religions (Wikipedia)", u: "https://en.wikipedia.org/wiki/Abrahamic_religions" } },
  { from: "ch", to: "is", year: 615, label: "from AD 610", kind: "shared roots", line: "The Qur'an honours Jesus (Isa) as a prophet and Mary (Maryam) above all women.", src: { t: "Jesus in Islam (Wikipedia)", u: "https://en.wikipedia.org/wiki/Jesus_in_Islam" } },
  { from: "gr", to: "is", year: 830, label: "9th century, Baghdad", kind: "met", line: "Greek philosophy, translated into Arabic in Baghdad, fed Islamic philosophy and later Sufi thought.", src: { t: "Graeco-Arabic translation movement (Wikipedia)", u: "https://en.wikipedia.org/wiki/Graeco-Arabic_translation_movement" } },
  { from: "hi", to: "si", year: 1499, label: "from 1499", kind: "met", line: "Guru Nanak taught among Hindu bhakti and Muslim Sufi devotion; the Guru Granth Sahib keeps hymns of Kabir, Namdev and Sheikh Farid.", src: { t: "Guru Granth Sahib (Wikipedia)", u: "https://en.wikipedia.org/wiki/Guru_Granth_Sahib" } },
  { from: "is", to: "si", year: 1504, label: "from 1499", kind: "met", line: "Sheikh Farid, a Sufi of the Chishti order, is one of the voices in the Sikh scripture.", src: { t: "Baba Farid (Encyclopaedia Britannica)", u: "https://www.britannica.com/biography/Farid-al-Din-Masud-Ganj-i-Shakar" } },
  { from: "is", to: "ba", year: 1844, label: "1844, Shiraz", kind: "grew from", line: "The Bahá'í Faith arose in Shia Iran with the Báb, whose message Bahá'u'lláh carried on.", src: { t: "Bahá'í Faith (Encyclopaedia Britannica)", u: "https://www.britannica.com/topic/Bahai-Faith" } },
  { from: "hi", to: "fr", year: 1836, label: "19th century on", kind: "met", line: "Emerson and Thoreau read the Upanishads and the Gita; Vivekananda brought Vedanta to the 1893 Parliament of the World's Religions.", src: { t: "Transcendentalism (Stanford Encyclopedia of Philosophy)", u: "https://plato.stanford.edu/entries/transcendentalism/" } },
  { from: "bu", to: "fr", year: 1893, label: "1893 on", kind: "met", line: "Buddhist teachers, from the 1893 Parliament to D. T. Suzuki and the Zen centres of the 1960s, shaped teachers outside any one fold.", src: { t: "Buddhism in the West (Encyclopaedia Britannica)", u: "https://www.britannica.com/topic/Buddhism/Buddhism-in-the-West" } },
];

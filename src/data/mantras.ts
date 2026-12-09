// The seven mantras of the Mantra guide. Sanskrit is the traditional text; meanings and notes
// are written in plain English for this app. Have a knowledgeable reviewer check every page,
// and record each mantra (real voice, offline) before release.

export type Goal = 'calm' | 'courage' | 'focus' | 'devotion' | 'letting-go';

export const GOALS: { id: Goal; label: string }[] = [
  { id: 'calm', label: 'Calm mind' },
  { id: 'courage', label: 'Courage and strength' },
  { id: 'focus', label: 'Focus and clarity' },
  { id: 'devotion', label: 'Devotion to Krishna' },
  { id: 'letting-go', label: 'Letting go' },
];

export type Mantra = {
  id: string;
  name: string;
  devanagari: string; // the complete mantra; lines separated by \n
  syllables: string; // pronunciation, split by syllable
  notes: string; // pronunciation notes
  words: { w: string; m: string }[]; // word by word
  meaning: string; // the whole meaning, short (shown under the mantra while chanting)
  purpose: string; // tradition and what it is for
  goal: Goal;
  source?: string;
};

export const MANTRAS: Mantra[] = [
  {
    id: 'om',
    name: 'Om',
    devanagari: 'ॐ',
    syllables: 'A · U · M',
    notes: 'One long, steady sound: "aa" opening into "oo", closing on a humming "mm". Let the hum last longest.',
    words: [{ w: 'Om (A-U-M)', m: 'the primal sound; in the Mandukya Upanishad it stands for waking, dreaming, deep sleep, and the silence beyond them' }],
    meaning: 'The primal sound. All that was, is and will be.',
    purpose: 'The root of nearly every Sanskrit mantra. A simple, universal practice for calming the breath and the mind.',
    goal: 'calm',
    source: 'Mandukya Upanishad',
  },
  {
    id: 'om-namah-shivaya',
    name: 'Om Namah Shivaya',
    devanagari: 'ॐ नमः शिवाय',
    syllables: 'Om · Na-maḥ · Shi-vā-ya',
    notes: 'ā = long "aa". ḥ = a soft breath after "a" (namaha, said lightly).',
    words: [
      { w: 'Om', m: 'the primal sound' },
      { w: 'Namaḥ', m: 'I bow; not mine' },
      { w: 'Shivāya', m: 'to Shiva, the auspicious one' },
    ],
    meaning: 'I bow to Shiva, the auspicious one, the stillness within me.',
    purpose: 'The Panchakshari, Shiva\'s five-syllable mantra (na-maḥ-shi-vā-ya). Chanted for inner stillness and for letting go of what is not yours to carry.',
    goal: 'letting-go',
    source: 'Shri Rudram, Yajurveda',
  },
  {
    id: 'gayatri',
    name: 'Gayatri Mantra',
    devanagari: 'ॐ भूर्भुवः स्वः\nतत्सवितुर्वरेण्यं\nभर्गो देवस्य धीमहि\nधियो यो नः प्रचोदयात्',
    syllables: 'Om bhūr bhu-vaḥ sva-ḥ · tat sa-vi-tur va-reṇ-yaṃ · bhar-go de-vas-ya dhī-ma-hi · dhi-yo yo naḥ pra-cho-da-yāt',
    notes: 'ū, ī, ā are long vowels. ṇ is said with the tongue curled back. ṃ is a nasal hum.',
    words: [
      { w: 'Bhūr bhuvaḥ svaḥ', m: 'earth, the space between, heaven' },
      { w: 'Tat savitur vareṇyaṃ', m: 'that most adorable light of the sun (Savitr)' },
      { w: 'Bhargo devasya dhīmahi', m: 'we meditate on the radiance of the divine' },
      { w: 'Dhiyo yo naḥ prachodayāt', m: 'may it awaken our understanding' },
    ],
    meaning: 'We meditate on the radiant light of the divine. May it awaken and guide our minds.',
    purpose: 'One of the most revered Vedic verses, a prayer for a clear, awake mind. Traditionally chanted at sunrise and sunset (sandhya).',
    goal: 'focus',
    source: 'Rig Veda 3.62.10',
  },
  {
    id: 'hare-krishna',
    name: 'Hare Krishna Maha-mantra',
    devanagari: 'हरे कृष्ण हरे कृष्ण\nकृष्ण कृष्ण हरे हरे\nहरे राम हरे राम\nराम राम हरे हरे',
    syllables: 'Ha-re Kṛṣ-ṇa Ha-re Kṛṣ-ṇa · Kṛṣ-ṇa Kṛṣ-ṇa Ha-re Ha-re · Ha-re Rā-ma Ha-re Rā-ma · Rā-ma Rā-ma Ha-re Ha-re',
    notes: 'Kṛṣṇa is said "Krishna". Rāma has a long first "aa".',
    words: [
      { w: 'Hare', m: 'O divine energy (Hari, Radha)' },
      { w: 'Kṛṣṇa', m: 'the all-attractive one' },
      { w: 'Rāma', m: 'the one who gives joy' },
    ],
    meaning: 'A call to the divine, again and again, with love.',
    purpose: 'The great sixteen-name mantra, sung and chanted for devotion and joy. Known from the Kali-Santarana Upanishad.',
    goal: 'devotion',
    source: 'Kali-Santarana Upanishad',
  },
  {
    id: 'vasudevaya',
    name: 'Om Namo Bhagavate Vasudevaya',
    devanagari: 'ॐ नमो भगवते वासुदेवाय',
    syllables: 'Om · Na-mo · Bha-ga-va-te · Vā-su-de-vā-ya',
    notes: 'ā = long "aa". Twelve syllables after Om.',
    words: [
      { w: 'Namo', m: 'I bow' },
      { w: 'Bhagavate', m: 'to the Lord' },
      { w: 'Vāsudevāya', m: 'to Vasudeva: Krishna, the one who dwells in all' },
    ],
    meaning: 'I bow to Krishna, the Lord who dwells in everyone.',
    purpose: 'The dvadashakshari, the twelve-syllable mantra of Krishna and Vishnu, chanted for surrender: doing your part and leaving the rest to Him.',
    goal: 'devotion',
    source: 'Bhagavata Purana',
  },
  {
    id: 'hanumate',
    name: 'Om Hanumate Namah',
    devanagari: 'ॐ हनुमते नमः',
    syllables: 'Om · Ha-nu-ma-te · Na-maḥ',
    notes: 'ḥ = a soft breath after "a".',
    words: [
      { w: 'Hanumate', m: 'to Hanuman' },
      { w: 'Namaḥ', m: 'I bow' },
    ],
    meaning: 'I bow to Hanuman, strength and courage in service.',
    purpose: 'A short mantra to Hanuman, remembered for fearless strength, discipline and devotion. Chanted before hard effort.',
    goal: 'courage',
  },
  {
    id: 'mahamrityunjaya',
    name: 'Mahamrityunjaya Mantra',
    devanagari: 'ॐ त्र्यम्बकं यजामहे\nसुगन्धिं पुष्टिवर्धनम्\nउर्वारुकमिव बन्धनान्\nमृत्योर्मुक्षीय माऽमृतात्',
    syllables: 'Om tryam-ba-kaṃ ya-jā-ma-he · su-gan-dhiṃ puṣ-ṭi-var-dha-nam · ur-vā-ru-ka-mi-va ban-dha-nān · mṛt-yor mu-kṣī-ya mā-mṛ-tāt',
    notes: 'ṛ is a light rolled "ri". ṣ is "sh". Go slowly; it is long.',
    words: [
      { w: 'Tryambakaṃ yajāmahe', m: 'we worship the three-eyed one (Shiva)' },
      { w: 'Sugandhiṃ puṣṭivardhanam', m: 'fragrant, who nourishes all life' },
      { w: 'Urvārukam iva bandhanān', m: 'like a ripe cucumber freed from its vine' },
      { w: 'Mṛtyor mukṣīya mā\'mṛtāt', m: 'free us from death, not from immortality' },
    ],
    meaning: 'May we be freed from fear and death as easily as ripe fruit leaves the vine, and never lose what is immortal.',
    purpose: 'The great death-conquering mantra, chanted for healing, courage and freedom from fear.',
    goal: 'courage',
    source: 'Rig Veda 7.59.12',
  },
];

export const findMantra = (id: string | null | undefined) => MANTRAS.find((m) => m.id === id) ?? null;

/** The System's suggestion for each goal. */
export const SUGGEST: Record<Goal, string> = {
  calm: 'om',
  courage: 'hanumate',
  focus: 'gayatri',
  devotion: 'hare-krishna',
  'letting-go': 'om-namah-shivaya',
};

export const SCIENCE =
  'Slow chanting can bring breathing down to about six breaths a minute, which steadies the heart rhythm (Bernardi et al., BMJ, 2001). Silent repetition quietened the brain\'s mind-wandering network (Berkovich-Ohana et al., 2015). These are small studies: promising, not proven.';
export const BENEFITS = ['Gives the mind one anchor', 'Builds focus over weeks', 'A daily ritual that steadies the day'];

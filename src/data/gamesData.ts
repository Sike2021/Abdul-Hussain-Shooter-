import { LanguageDirection } from '../types/grammar';
import { MASSIVE_SENTENCE_BANK } from './massiveSentenceBank';

export interface GameAItem {
  id: string;
  topic: string;
  promptEn: string;
  promptSd: string;
  options: string[];
  correctIndex: number;
  explanationEn: string;
  explanationSd: string;
}

export interface GameBItem {
  id: string;
  topic: string;
  meaningSd: string;
  targetSentence: string;
  alternativeTargets?: string[];
  shuffledTokens: string[];
  explanationEn: string;
  explanationSd: string;
}

export interface GameCItem {
  id: string;
  topic: string;
  sentenceWithMistake: string;
  meaningSd: string;
  wrongWord: string;
  correctedWord: string;
  correctedSentence: string;
  options: string[];
  correctOptionIndex: number;
  explanationEn: string;
  explanationSd: string;
}

export interface GameEItem {
  id: string;
  topic: string;
  promptEn: string;
  promptSd: string;
  targetVerbOrModal: string;
  requiredRegex: RegExp;
  antiPatternRegex?: RegExp;
  antiPatternReasonEn?: string;
  antiPatternReasonSd?: string;
  sampleAnswers: string[];
  hintEn: string;
  hintSd: string;
}

export interface GameFItem {
  id: string;
  sentenceEn: string;
  sentenceSd: string;
  options: string[];
  correctIndex: number;
  explanationEn: string;
  explanationSd: string;
}

export interface GameGItem {
  id: string;
  mode: 'voice' | 'narration';
  directionLabel: string;
  promptEn: string;
  promptSd: string;
  acceptedAnswers: string[];
  hintEn: string;
  hintSd: string;
  explanationEn: string;
  explanationSd: string;
}

export const GAME_A_ITEMS: GameAItem[] = [
  {
    id: 'ga-1',
    topic: 'Helping Verbs',
    promptEn: 'Ali ___ riding a bicycle yesterday evening.',
    promptSd: 'علي ڪالهه شام سائيڪل هلائي رهيو هو.',
    options: ['am', 'was', 'were', 'are'],
    correctIndex: 1,
    explanationEn: '"Ali" is singular and "yesterday evening" is past, so use "was".',
    explanationSd: 'واحد فاعل "Ali" سان ماضي جاري ۾ "was" لڳندو آهي.',
  },
  {
    id: 'ga-2',
    topic: 'Modal Verbs',
    promptEn: 'She ___ speak Sindhi and English fluently.',
    promptSd: 'هوءَ سنڌي ۽ انگريزي روانيءَ سان ڳالهائي سگهي ٿي.',
    options: ['cans', 'can', 'can to', 'is can'],
    correctIndex: 1,
    explanationEn: 'Central modals like "can" never take -s or "to".',
    explanationSd: '"can" سان ڪڏهن به s يا to ناهي لڳندو.',
  },
  {
    id: 'ga-3',
    topic: 'Present Simple Questions',
    promptEn: 'Does your brother ___ cricket on Fridays?',
    promptSd: 'ڇا توهان جو ڀاءُ جمعي تي ڪرڪيٽ کيڏي ٿو؟',
    options: ['plays', 'played', 'play', 'playing'],
    correctIndex: 2,
    explanationEn: 'After "Does", always use base verb V1 ("play").',
    explanationSd: '"Does" کان پوءِ هميشه V1 ("play") استعمال ٿئي ٿي.',
  },
  {
    id: 'ga-4',
    topic: 'Present Perfect',
    promptEn: 'We have ___ our grammar lesson.',
    promptSd: 'اسان پنهنجو گرامر جو سبق مڪمل ڪري ورتو آهي.',
    options: ['finish', 'finished', 'finishing', 'finishes'],
    correctIndex: 1,
    explanationEn: 'Present Perfect uses "have/has + V3" ("finished").',
    explanationSd: 'حال مڪمل ۾ "have" کان پوءِ V3 ("finished") لڳندي آهي.',
  },
  {
    id: 'ga-5',
    topic: 'Prepositions of Time',
    promptEn: 'He has been studying ___ 8 o’clock this morning.',
    promptSd: 'هو اڄ صبح اٺين بجي کان پڙهي رهيو آهي.',
    options: ['for', 'since', 'by', 'until'],
    correctIndex: 1,
    explanationEn: 'Use "since" with a specific starting clock time.',
    explanationSd: 'مقرر شروعاتي وقت لاءِ "since" استعمال ٿئي ٿو.',
  },
  {
    id: 'ga-6',
    topic: 'Subject-Verb Agreement',
    promptEn: 'There ___ twelve tenses in English grammar.',
    promptSd: 'انگريزي گرامر ۾ ٻارهن زمان آهن.',
    options: ['is', 'was', 'are', 'has'],
    correctIndex: 2,
    explanationEn: '"Twelve tenses" is plural, so use "There are".',
    explanationSd: '"twelve tenses" جمع آهي، تنهنڪري "are" لڳندو.',
  },
  {
    id: 'ga-7',
    topic: 'Modal Verbs',
    promptEn: 'You ___ respect your parents and teachers.',
    promptSd: 'توهان کي پنهنجن والدين ۽ استادن جو احترام ڪرڻ گهرجي.',
    options: ['should', 'should to', 'are should', 'shoulds'],
    correctIndex: 0,
    explanationEn: 'Use "should + V1" without "to" or -s.',
    explanationSd: 'نصيحت لاءِ "should" سڌو V1 سان لڳندو آهي.',
  },
  {
    id: 'ga-8',
    topic: 'Present Continuous',
    promptEn: 'They ___ studying English grammar right now.',
    promptSd: 'اهي هن وقت انگريزي گرامر پڙهي رهيا آهن.',
    options: ['is', 'am', 'are', 'was'],
    correctIndex: 2,
    explanationEn: 'Plural "They" takes "are" in Present Continuous.',
    explanationSd: 'جمع فاعل "They" سان حال جاري ۾ "are" لڳندي آهي.',
  },
  {
    id: 'ga-9',
    topic: 'Past Simple',
    promptEn: 'Sara ___ a letter to her friend yesterday.',
    promptSd: 'سارا ڪالهه پنهنجي دوست ڏانهن هڪ خط لکيو.',
    options: ['write', 'writes', 'wrote', 'written'],
    correctIndex: 2,
    explanationEn: '"yesterday" shows Past Simple, so use V2 ("wrote").',
    explanationSd: '"ڪالهه" ماضي سادي جي نشاني آهي، تنهنڪري V2 ("wrote") لڳندو.',
  },
  {
    id: 'ga-10',
    topic: 'Prepositions',
    promptEn: 'The sun rises ___ the east.',
    promptSd: 'سج اوڀر کان اڀري ٿو.',
    options: ['on', 'at', 'in', 'to'],
    correctIndex: 2,
    explanationEn: 'Directions take "in" ("in the east").',
    explanationSd: 'طرفن کان اڳ انگريزيءَ ۾ "in" استعمال ٿيندو آهي.',
  },
  {
    id: 'ga-11',
    topic: 'First Conditional',
    promptEn: 'If it ___ tomorrow, we will stay at home.',
    promptSd: 'جيڪڏهن سڀاڻي برسات پوندي ته اسين گهر رهنداسين.',
    options: ['will rain', 'rains', 'rained', 'raining'],
    correctIndex: 1,
    explanationEn: 'Use Present Simple ("rains") inside the "if" clause.',
    explanationSd: 'پهرين شرطيه جملي جي if واري حصي ۾ "will" نه، پر حال سادو ايندو آهي.',
  },
  {
    id: 'ga-12',
    topic: 'Prepositions of Time',
    promptEn: 'We have lived in Sindh ___ ten years.',
    promptSd: 'اسين ڏهن سالن کان سنڌ ۾ رهون پيا.',
    options: ['since', 'for', 'from', 'by'],
    correctIndex: 1,
    explanationEn: 'Use "for" with a duration of time ("ten years").',
    explanationSd: 'مدت (ڏهه سال) لاءِ "for" استعمال ٿيندو آهي.',
  },
  {
    id: 'ga-13',
    topic: 'Passive Voice',
    promptEn: 'The homework has been ___ by the teacher.',
    promptSd: 'گهر جو ڪم استاد طرفان چيڪ ڪيو ويو آهي.',
    options: ['check', 'checking', 'checked', 'checks'],
    correctIndex: 2,
    explanationEn: 'Passive Voice always uses V3 ("checked") after "been".',
    explanationSd: 'پيسو وائس ۾ هميشه فعل جي ٽئين صورت V3 لڳندي آهي.',
  },
  {
    id: 'ga-14',
    topic: 'Semi-Modals',
    promptEn: 'You had better ___ your mistakes before the test.',
    promptSd: 'توهان لاءِ بهتر آهي ته ٽيسٽ کان اڳ غلطين تي نظر وجهو.',
    options: ['to review', 'reviewing', 'review', 'reviewed'],
    correctIndex: 2,
    explanationEn: '"had better" is always followed directly by V1 ("review").',
    explanationSd: '"had better" کان پوءِ بنا "to" جي V1 لڳندي آهي.',
  },
  {
    id: 'ga-15',
    topic: 'Articles',
    promptEn: 'He ate ___ apple and drank clean water.',
    promptSd: 'هن هڪ صوف کاڌو ۽ صاف پاڻي پيتو.',
    options: ['a', 'an', 'the', 'two'],
    correctIndex: 1,
    explanationEn: 'Words starting with a vowel sound take "an" ("an apple").',
    explanationSd: 'حرف علت جي آواز کان اڳ "an" لڳايو ويندو آهي.',
  },
  {
    id: 'ga-16',
    topic: 'Gerund After Preposition',
    promptEn: 'Ali is good at ___ English stories.',
    promptSd: 'علي انگريزي ڪهاڻيون لکڻ ۾ سٺو آهي.',
    options: ['write', 'writes', 'writing', 'wrote'],
    correctIndex: 2,
    explanationEn: 'After preposition "at", use V4 gerund ("writing").',
    explanationSd: 'حرف جر "at" کان پوءِ فعل جي -ing صورت لڳندي آهي.',
  },
];

export const GAME_B_ITEMS: GameBItem[] = [
  {
    id: 'gb-1',
    topic: 'Present Simple',
    meaningSd: 'علي پنهنجي دوست ڏانهن هڪ خط لکي ٿو.',
    targetSentence: 'Ali writes a letter to his friend.',
    shuffledTokens: ['friend.', 'a', 'Ali', 'his', 'writes', 'letter', 'to'],
    explanationEn: 'Order: Subject (Ali) + Verb (writes) + Object (a letter) + Prepositional Phrase (to his friend).',
    explanationSd: 'انگريزي ترتيب: فاعل (Ali) + فعل (writes) + مفعول (a letter) + to his friend.',
  },
  {
    id: 'gb-2',
    topic: 'Past Continuous',
    meaningSd: 'اسين لائبريريءَ ۾ ڪتاب پڙهي رهيا هئاسين.',
    targetSentence: 'We were reading books in the library.',
    shuffledTokens: ['in', 'reading', 'library.', 'We', 'the', 'were', 'books'],
    explanationEn: 'Past Continuous order: Subject + were + V4 + Object + Place.',
    explanationSd: 'ماضي جاري ترتيب: We + were + reading + books + in the library.',
  },
  {
    id: 'gb-3',
    topic: 'Modal Verbs',
    meaningSd: 'توهان کي اڄ ڪم مڪمل ڪرڻ گهرجي.',
    targetSentence: 'You should complete the work today.',
    shuffledTokens: ['complete', 'today.', 'You', 'work', 'the', 'should'],
    explanationEn: 'Order: Subject (You) + Modal (should) + V1 (complete) + Object (the work) + Time (today).',
    explanationSd: 'ترتيب: فاعل + should + V1 + مفعول + وقت.',
  },
  {
    id: 'gb-4',
    topic: 'Passive Voice',
    meaningSd: 'هي خط علي طرفان لکيو ويو.',
    targetSentence: 'This letter was written by Ali.',
    shuffledTokens: ['Ali.', 'written', 'This', 'by', 'was', 'letter'],
    explanationEn: 'Passive order: Receiver (This letter) + was + V3 (written) + by + Agent (Ali).',
    explanationSd: 'پيسو وائس ترتيب: مفعول + was + V3 + by + فاعل.',
  },
  {
    id: 'gb-5',
    topic: 'Past Simple Questions',
    meaningSd: 'ڇا اهي ڪالهه اسڪول ويا؟',
    targetSentence: 'Did they go to school yesterday?',
    shuffledTokens: ['school', 'Did', 'go', 'yesterday?', 'they', 'to'],
    explanationEn: 'Question order: Did + Subject (they) + V1 (go) + Place + Time.',
    explanationSd: 'سواليه ترتيب: Did + they + go + to school yesterday?',
  },
  ...MASSIVE_SENTENCE_BANK.filter((_, idx) => idx % 13 === 0)
    .map((s) => {
      const tokens = s.en.trim().split(/\s+/);
      if (tokens.length < 4 || tokens.length > 9) return null;
      const rotated = tokens.map((_, i) => tokens[(i * 3 + 1) % tokens.length]);
      if (rotated.join(' ') === tokens.join(' ')) {
        rotated.reverse();
      }
      return {
        id: `gb-${s.id}`,
        topic: s.topic,
        meaningSd: s.sd,
        targetSentence: s.en,
        shuffledTokens: rotated,
        explanationEn: `${s.tenseForm}: "${s.en}"`,
        explanationSd: `سنڌي معنيٰ: ${s.sd}`,
      } as GameBItem;
    })
    .filter((x): x is GameBItem => x !== null)
    .slice(0, 220),
];

export const GAME_C_ITEMS: GameCItem[] = [
  {
    id: 'gc-1',
    topic: 'Modal + V1 Rule',
    sentenceWithMistake: 'He can plays cricket very well.',
    meaningSd: 'هو تمام سٺي ڪرڪيٽ کيڏي سگهي ٿو.',
    wrongWord: 'plays',
    correctedWord: 'play',
    correctedSentence: 'He can play cricket very well.',
    options: ['He can play cricket very well.', 'He cans play cricket very well.', 'He can playing cricket very well.', 'He can played cricket very well.'],
    correctOptionIndex: 0,
    explanationEn: 'After modal "can", never add -s to the verb. Use V1 "play".',
    explanationSd: '"can" کان پوءِ فعل سان s نٿو لڳي، هميشه V1 "play" ايندي.',
  },
  {
    id: 'gc-2',
    topic: 'Did + V1 Rule',
    sentenceWithMistake: 'Did they went to the market yesterday?',
    meaningSd: 'ڇا اهي ڪالهه مارڪيٽ ويا؟',
    wrongWord: 'went',
    correctedWord: 'go',
    correctedSentence: 'Did they go to the market yesterday?',
    options: ['Did they goes to the market yesterday?', 'Did they go to the market yesterday?', 'Do they went to the market yesterday?', 'Were they go to the market yesterday?'],
    correctOptionIndex: 1,
    explanationEn: 'When "Did" is used in a question, the main verb returns to V1 ("go").',
    explanationSd: 'جڏهن سوال ۾ "Did" اچي ته اصل فعل پهرين صورت "go" ۾ اچي ويندو آهي.',
  },
  {
    id: 'gc-3',
    topic: 'Helping Verb Agreement',
    sentenceWithMistake: 'They was reading in the classroom.',
    meaningSd: 'اهي ڪلاس روم ۾ پڙهي رهيا هئا.',
    wrongWord: 'was',
    correctedWord: 'were',
    correctedSentence: 'They were reading in the classroom.',
    options: ['They are reading in the classroom.', 'They were reading in the classroom.', 'They is reading in the classroom.', 'They been reading in the classroom.'],
    correctOptionIndex: 1,
    explanationEn: 'Plural subject "They" takes "were" in the past, not "was".',
    explanationSd: 'جمع فاعل "They" سان ماضيءَ ۾ "were" لڳندو آهي، "was" نه.',
  },
  {
    id: 'gc-4',
    topic: 'First Conditional',
    sentenceWithMistake: 'If it will rain tomorrow, we will stay home.',
    meaningSd: 'جيڪڏهن سڀاڻي برسات پوندي ته اسين گهر رهنداسين.',
    wrongWord: 'will rain',
    correctedWord: 'rains',
    correctedSentence: 'If it rains tomorrow, we will stay home.',
    options: ['If it rained tomorrow, we will stay home.', 'If it rains tomorrow, we will stay home.', 'If it raining tomorrow, we will stay home.', 'If it rain tomorrow, we will stay home.'],
    correctOptionIndex: 1,
    explanationEn: 'In First Conditional, use Present Simple ("rains") inside the "if" clause.',
    explanationSd: 'First Conditional جي "if" واري حصي ۾ "will" نه، پر حال سادو ("rains") لڳندو آهي.',
  },
  {
    id: 'gc-5',
    topic: 'Preposition + Gerund',
    sentenceWithMistake: 'She is good at to speak English.',
    meaningSd: 'هوءَ انگريزي ڳالهائڻ ۾ سٺي آهي.',
    wrongWord: 'to speak',
    correctedWord: 'speaking',
    correctedSentence: 'She is good at speaking English.',
    options: ['She is good at speak English.', 'She is good at speaking English.', 'She is good at spoke English.', 'She is good in to speak English.'],
    correctOptionIndex: 1,
    explanationEn: 'After prepositions like "at", always use a gerund V4 ("speaking").',
    explanationSd: 'حرف جر "at" کان پوءِ هميشه V4 ("speaking") استعمال ٿيندي آهي.',
  },
  {
    id: 'gc-6',
    topic: 'Present Simple 3rd Person',
    sentenceWithMistake: 'She write a letter every day.',
    meaningSd: 'هوءَ روز هڪ خط لکي ٿي.',
    wrongWord: 'write',
    correctedWord: 'writes',
    correctedSentence: 'She writes a letter every day.',
    options: ['She writing a letter every day.', 'She writes a letter every day.', 'She written a letter every day.', 'She are write a letter every day.'],
    correctOptionIndex: 1,
    explanationEn: 'Singular third-person "She" takes -s ("writes") in Present Simple.',
    explanationSd: 'واحد غائب "She" سان حال سادي ۾ فعل سان s لڳندو آهي.',
  },
  {
    id: 'gc-7',
    topic: 'Since vs For',
    sentenceWithMistake: 'He has been reading for morning.',
    meaningSd: 'هو صبح کان پڙهي رهيو آهي.',
    wrongWord: 'for',
    correctedWord: 'since',
    correctedSentence: 'He has been reading since morning.',
    options: ['He has been reading from morning.', 'He has been reading since morning.', 'He is reading since morning.', 'He have been reading since morning.'],
    correctOptionIndex: 1,
    explanationEn: 'Use "since" before a specific starting time like "morning".',
    explanationSd: 'مقرر شروعاتي وقت (صبح) کان اڳ "since" لڳندو آهي، "for" نه.',
  },
  {
    id: 'gc-8',
    topic: 'Comparative Degree',
    sentenceWithMistake: 'This book is more easy than that book.',
    meaningSd: 'هي ڪتاب ان ڪتاب کان وڌيڪ آسان آهي.',
    wrongWord: 'more easy',
    correctedWord: 'easier',
    correctedSentence: 'This book is easier than that book.',
    options: ['This book is easiest than that book.', 'This book is easier than that book.', 'This book is more easier than that book.', 'This book is easy than that book.'],
    correctOptionIndex: 1,
    explanationEn: 'Short adjectives ending in -y form comparatives with -ier ("easier").',
    explanationSd: '"easy" جي تقابلي صورت "easier" آهي، "more easy" نه.',
  },
  {
    id: 'gc-9',
    topic: 'Should + V1',
    sentenceWithMistake: 'Students should to study every day.',
    meaningSd: 'شاگردن کي روز پڙهڻ گهرجي.',
    wrongWord: 'to study',
    correctedWord: 'study',
    correctedSentence: 'Students should study every day.',
    options: ['Students should studies every day.', 'Students should study every day.', 'Students should studying every day.', 'Students should studied every day.'],
    correctOptionIndex: 1,
    explanationEn: 'Never put "to" after "should". Use bare V1 ("study").',
    explanationSd: '"should" کان پوءِ "to" ناهي لڳندو، رڳو V1 ايندي آهي.',
  },
  {
    id: 'gc-10',
    topic: 'Universal Truth in Narration',
    sentenceWithMistake: 'The teacher told us that the sun rose in the east.',
    meaningSd: 'استاد اسان کي ٻڌايو ته سج اوڀر کان اڀري ٿو.',
    wrongWord: 'rose',
    correctedWord: 'rises',
    correctedSentence: 'The teacher told us that the sun rises in the east.',
    options: ['The teacher told us that the sun risen in the east.', 'The teacher told us that the sun rises in the east.', 'The teacher told us that the sun rising in the east.', 'The teacher say us that the sun rises in the east.'],
    correctOptionIndex: 1,
    explanationEn: 'Universal truths stay in Present Simple ("rises") even after "told".',
    explanationSd: 'عالمگير سچائي هميشه حال سادي ("rises") ۾ رهندي آهي.',
  },
];

export const GAME_E_ITEMS: GameEItem[] = [
  {
    id: 'ge-1',
    topic: 'Past Continuous',
    promptEn: 'Write your own sentence in Past Continuous using "was" or "were" + V4 (-ing).',
    promptSd: 'ماضي جاري (was/were + V4) استعمال ڪندي پنهنجو هڪ انگريزي جملو لکو.',
    targetVerbOrModal: 'was / were + -ing',
    requiredRegex: /\b(was|were)\b(?:\s+not)?\s+[a-z]+ing\b/i,
    sampleAnswers: ['Ali was reading a book.', 'They were playing cricket yesterday.'],
    hintEn: 'Example pattern: Subject + was/were + verb-ing + object.',
    hintSd: 'مثال: Ali was reading a book.',
  },
  {
    id: 'ge-2',
    topic: 'Modal "should"',
    promptEn: 'Create a sentence giving advice using "should" + V1.',
    promptSd: '"should" + V1 استعمال ڪندي نصيحت جو هڪ جملو ٺاهيو.',
    targetVerbOrModal: 'should + V1',
    requiredRegex: /\bshould\b(?:\s+not)?\s+[a-z]{2,}\b/i,
    antiPatternRegex: /\bshould\s+(to\s+|[a-z]+(s|es|ed|ing)\b)/i,
    antiPatternReasonEn: 'Remember: after "should", use bare base verb V1 (no "to", no -s, no -ing).',
    antiPatternReasonSd: '"should" کان پوءِ رڳو V1 لڳندي آهي، s يا to نه.',
    sampleAnswers: ['Students should study every day.', 'You should drink clean water.'],
    hintEn: 'Pattern: You should + base verb (V1) + ...',
    hintSd: 'مثال: You should read every day.',
  },
  {
    id: 'ge-3',
    topic: 'Present Perfect',
    promptEn: 'Make your own Present Perfect sentence using "have" or "has" + V3.',
    promptSd: '"have" يا "has" + V3 استعمال ڪندي حال مڪمل جو جملو لکو.',
    targetVerbOrModal: 'have / has + V3',
    requiredRegex: /\b(have|has)\b(?:\s+not)?\s+(finished|written|eaten|gone|read|done|seen|played|studied|completed|learned|bought|made|taken|spoken)\b/i,
    sampleAnswers: ['I have finished my homework.', 'She has written a story.'],
    hintEn: 'Use V3 forms like finished, written, eaten, read, done, or studied.',
    hintSd: 'مثال: I have finished my work.',
  },
  {
    id: 'ge-4',
    topic: 'Modal "can"',
    promptEn: 'Write a sentence showing ability using "can" + V1.',
    promptSd: '"can" + V1 استعمال ڪندي صلاحيت جو جملو لکو.',
    targetVerbOrModal: 'can + V1',
    requiredRegex: /\bcan\b(?:\s+not)?\s+[a-z]{2,}\b/i,
    antiPatternRegex: /\bcan\s+(to\s+|[a-z]+(s|es|ed|ing)\b)/i,
    antiPatternReasonEn: 'Do not add -s or "to" after "can" (e.g., say "He can play", not "He can plays").',
    antiPatternReasonSd: '"can" کان پوءِ s يا to نه لڳايو.',
    sampleAnswers: ['He can speak English.', 'We can solve this puzzle.'],
    hintEn: 'Pattern: Subject + can + V1 + ...',
    hintSd: 'مثال: Ali can write fast.',
  },
];

export const GAME_F_ITEMS: GameFItem[] = [
  {
    id: 'gf-1',
    sentenceEn: 'Ali was riding a bicycle.',
    sentenceSd: 'علي سائيڪل هلائي رهيو هو.',
    options: ['Present Continuous (Affirmative)', 'Past Simple (Affirmative)', 'Past Continuous (Affirmative)', 'Past Perfect (Affirmative)'],
    correctIndex: 2,
    explanationEn: '"was" + V4 ("riding") is Past Continuous Affirmative.',
    explanationSd: '"was" + V4 ("riding") ماضي جاري هاڪاري جملو آهي.',
  },
  {
    id: 'gf-2',
    sentenceEn: 'Does he play cricket every evening?',
    sentenceSd: 'ڇا هو هر شام ڪرڪيٽ کيڏي ٿو؟',
    options: ['Present Simple (Interrogative)', 'Present Continuous (Interrogative)', 'Past Simple (Interrogative)', 'Present Perfect (Interrogative)'],
    correctIndex: 0,
    explanationEn: '"Does + Subject + V1?" is Present Simple Interrogative.',
    explanationSd: '"Does + Subject + V1?" حال سادو سواليه جملو آهي.',
  },
  {
    id: 'gf-3',
    sentenceEn: 'They had left before the train arrived.',
    sentenceSd: 'ٽرين پهچڻ کان اڳ اهي روانا ٿي چڪا هئا.',
    options: ['Present Perfect (Affirmative)', 'Past Perfect (Affirmative)', 'Past Simple (Affirmative)', 'Future Perfect (Affirmative)'],
    correctIndex: 1,
    explanationEn: '"had + V3 (left)" indicates Past Perfect Affirmative.',
    explanationSd: '"had + V3" ماضي مڪمل هاڪاري جملو آهي.',
  },
  {
    id: 'gf-4',
    sentenceEn: 'She has been studying since morning.',
    sentenceSd: 'هوءَ صبح کان پڙهي رهي آهي.',
    options: ['Present Continuous', 'Present Perfect', 'Present Perfect Continuous', 'Past Perfect Continuous'],
    correctIndex: 2,
    explanationEn: '"has been + V4 + since" is Present Perfect Continuous.',
    explanationSd: '"has been + V4 + since" حال مڪمل جاري زمان آهي.',
  },
  {
    id: 'gf-5',
    sentenceEn: 'Will you have finished the work by 5 PM?',
    sentenceSd: 'ڇا توهان شام 5 وڳي تائين ڪم مڪمل ڪري چڪا هوندؤ؟',
    options: ['Future Simple (Interrogative)', 'Future Continuous (Interrogative)', 'Future Perfect (Interrogative)', 'Future Perfect Continuous (Interrogative)'],
    correctIndex: 2,
    explanationEn: '"Will + Subject + have + V3?" is Future Perfect Interrogative.',
    explanationSd: '"Will + Subject + have + V3?" مستقبل مڪمل سواليه جملو آهي.',
  },
  ...MASSIVE_SENTENCE_BANK.filter((s) =>
    [
      'Present Simple (Affirmative)',
      'Present Continuous (Affirmative)',
      'Past Simple (Affirmative)',
      'Past Continuous (Affirmative)',
      'Present Perfect (Affirmative)',
      'Future Simple (Affirmative)',
    ].includes(s.tenseForm)
  )
    .filter((_, idx) => idx % 7 === 0)
    .slice(0, 200)
    .map((s) => {
      const tenseChoices = [
        'Present Simple (Affirmative)',
        'Present Continuous (Affirmative)',
        'Past Simple (Affirmative)',
        'Past Continuous (Affirmative)',
        'Present Perfect (Affirmative)',
        'Future Simple (Affirmative)',
      ];
      const distractors = tenseChoices.filter((t) => t !== s.tenseForm).slice(0, 3);
      const options = [s.tenseForm, ...distractors].sort((a, b) => a.localeCompare(b));
      return {
        id: `gf-${s.id}`,
        sentenceEn: s.en,
        sentenceSd: s.sd,
        options,
        correctIndex: options.indexOf(s.tenseForm),
        explanationEn: `Look at the verb structure in "${s.en}": it follows ${s.tenseForm}.`,
        explanationSd: `سنڌي ترجمو: "${s.sd}" — هي جملو ${s.tenseForm} ۾ آهي.`,
      } as GameFItem;
    }),
];

export const GAME_G_ITEMS: GameGItem[] = [
  {
    id: 'gg-1',
    mode: 'voice',
    directionLabel: 'Active → Passive Voice',
    promptEn: 'Ali writes a letter.',
    promptSd: 'علي خط لکي ٿو. (پيسو وائس ۾ بدليو)',
    acceptedAnswers: ['A letter is written by Ali.', 'A letter is written by Ali'],
    hintEn: 'Present Simple Passive: Object + is/are + V3 + by + Subject.',
    hintSd: 'ترتيب: A letter + is + written + by Ali.',
    explanationEn: 'Object "a letter" becomes subject, "writes" becomes "is written", and "Ali" follows "by".',
    explanationSd: 'مفعول "a letter" اڳيان ايندو ۽ "writes" بدلجي "is written" ٿيندو.',
  },
  {
    id: 'gg-2',
    mode: 'voice',
    directionLabel: 'Active → Passive Voice',
    promptEn: 'Ali is writing a letter.',
    promptSd: 'علي خط لکي رهيو آهي. (پيسو وائس ۾ بدليو)',
    acceptedAnswers: ['A letter is being written by Ali.'],
    hintEn: 'Present Continuous Passive needs "is being + V3".',
    hintSd: 'جاري زمان جي پيسو ۾ "is being written" لڳندو آهي.',
    explanationEn: 'Insert "being" before V3 ("written") for continuous tenses.',
    explanationSd: 'فعل حال جاري جي پيسو وائس ۾ "being" ضرور شامل ڪيو ويندو آهي.',
  },
  {
    id: 'gg-3',
    mode: 'voice',
    directionLabel: 'Passive → Active Voice',
    promptEn: 'A letter was written by Ali.',
    promptSd: 'علي طرفان خط لکيو ويو. (ايڪٽو وائس ۾ بدليو)',
    acceptedAnswers: ['Ali wrote a letter.'],
    hintEn: '"was written" is Past Simple Passive → use V2 ("wrote") in Active.',
    hintSd: 'ماضي سادي جي ايڪٽو وائس ۾ V2 ("wrote") استعمال ڪريو.',
    explanationEn: 'Move agent "Ali" back to subject and change "was written" to Past Simple V2 "wrote".',
    explanationSd: 'فاعل "Ali" کي شروعات ۾ آڻيو ۽ "wrote" لڳايو.',
  },
  {
    id: 'gg-4',
    mode: 'narration',
    directionLabel: 'Direct → Indirect Speech',
    promptEn: 'He said, "I am happy."',
    promptSd: 'هن چيو، "مان خوش آهيان." (اڻسڌي بيان ۾ بدليو)',
    acceptedAnswers: ['He said that he was happy.', 'He said he was happy.'],
    hintEn: 'Change "I" → "he" and backshift "am" → "was".',
    hintSd: '"I" کي "he" ۽ "am" کي "was" ۾ تبديل ڪريو.',
    explanationEn: 'Pronoun "I" shifts to match speaker "He", and "am" shifts to past "was".',
    explanationSd: 'ماضي رپورٽنگ فعل "said" سبب ضمير ۽ زمان تبديل ٿين ٿا.',
  },
  {
    id: 'gg-5',
    mode: 'narration',
    directionLabel: 'Indirect → Direct Speech',
    promptEn: 'She said that she liked books.',
    promptSd: 'هن چيو ته کيس ڪتاب پسند هئا. (سڌي بيان ۾ بدليو)',
    acceptedAnswers: ['She said, "I like books."', 'She said, "I like books".'],
    hintEn: 'Reverse the shift: "she" → "I" and "liked" → "like" inside quotes.',
    hintSd: 'واپس اصل لفظن ۾ بدليو: She said, "I like books."',
    explanationEn: 'Direct speech uses quotation marks and the original speaker’s first-person pronoun and present verb.',
    explanationSd: 'سڌي بيان ۾ واڪيا ("...") ۽ ڳالهائيندڙ جا اصل لفظ استعمال ٿيندا آهن.',
  },
  {
    id: 'gg-6',
    mode: 'voice',
    directionLabel: 'Active → Passive Voice',
    promptEn: 'Sara opened the window.',
    promptSd: 'سارا دري کولي. (پيسو وائس ۾ بدليو)',
    acceptedAnswers: ['The window was opened by Sara.'],
    hintEn: 'Past Simple Passive: Object + was/were + V3 + by + Subject.',
    hintSd: 'ترتيب: The window + was + opened + by Sara.',
    explanationEn: 'Singular object "The window" takes "was" + V3 ("opened").',
    explanationSd: 'ماضي سادي جي پيسو وائس ۾ "was/were" + V3 لڳندو آهي.',
  },
  {
    id: 'gg-7',
    mode: 'voice',
    directionLabel: 'Active → Passive Voice',
    promptEn: 'The teacher checked the homework.',
    promptSd: 'استاد گهر جو ڪم چيڪ ڪيو. (پيسو وائس ۾ بدليو)',
    acceptedAnswers: ['The homework was checked by the teacher.'],
    hintEn: 'Move "The homework" first, then "was checked by the teacher."',
    hintSd: 'ترتيب: The homework + was checked + by the teacher.',
    explanationEn: 'Past Simple Passive changes "checked" (V2) into "was checked".',
    explanationSd: 'مفعول اڳيان رکي "was checked by the teacher" لکو.',
  },
  {
    id: 'gg-8',
    mode: 'narration',
    directionLabel: 'Direct → Indirect Speech',
    promptEn: 'Ali said, "I am reading a book."',
    promptSd: 'علي چيو، "مان هڪ ڪتاب پڙهي رهيو آهيان." (اڻسڌي بيان ۾ بدليو)',
    acceptedAnswers: ['Ali said that he was reading a book.', 'Ali said he was reading a book.'],
    hintEn: 'Change "I" → "he" and "am reading" → "was reading".',
    hintSd: '"I am" بدلجي "he was" ٿي ويندو.',
    explanationEn: 'Present Continuous backshifts to Past Continuous after past "said".',
    explanationSd: 'رپورٽنگ فعل ماضي هجڻ سبب حال جاري بدلجي ماضي جاري ٿي ويندو آهي.',
  },
];

export interface GameDMiniItem {
  id: string;
  direction: LanguageDirection;
  prompt: string;
  acceptedAnswers: string[];
  topic: string;
  explanationEn: string;
  explanationSd: string;
  points: number;
}

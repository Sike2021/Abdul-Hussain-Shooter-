import { LanguageDirection } from '../types/grammar';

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

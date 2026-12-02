import { LanguageDirection, TranslationQuestion } from '../types/grammar';

export interface BilingualSentenceEntry {
  id: string;
  en: string;
  sd: string;
  level: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  category:
    | 'Daily Life'
    | 'School & Study'
    | 'Present Tenses'
    | 'Past Tenses'
    | 'Future Tenses'
    | 'Modals & Advice'
    | 'Questions & Negatives'
    | 'Conditionals & Complex'
    | 'Voice & Narration'
    | 'Proverbs & Conversation';
  topic: string;
  tenseForm: string;
  acceptedEn?: string[];
  acceptedSd?: string[];
}

interface SubjectSpec {
  id: string;
  en: string;
  enLower: string;
  sdNom: string;
  sdErg: string;
  sdDat: string;
  person: '1sg' | '1pl' | '2pl' | '3sg_m' | '3sg_f' | '3pl';
}

const SUBJECTS: SubjectSpec[] = [
  { id: 'i', en: 'I', enLower: 'I', sdNom: 'مان', sdErg: 'مون', sdDat: 'مون کي', person: '1sg' },
  { id: 'we', en: 'We', enLower: 'we', sdNom: 'اسين', sdErg: 'اسان', sdDat: 'اسان کي', person: '1pl' },
  { id: 'you', en: 'You', enLower: 'you', sdNom: 'توهان', sdErg: 'توهان', sdDat: 'توهان کي', person: '2pl' },
  { id: 'he', en: 'He', enLower: 'he', sdNom: 'هو', sdErg: 'هن', sdDat: 'کيس', person: '3sg_m' },
  { id: 'she', en: 'She', enLower: 'she', sdNom: 'هوءَ', sdErg: 'هن', sdDat: 'کيس', person: '3sg_f' },
  { id: 'they', en: 'They', enLower: 'they', sdNom: 'اهي', sdErg: 'انهن', sdDat: 'انهن کي', person: '3pl' },
  { id: 'ali', en: 'Ali', enLower: 'Ali', sdNom: 'علي', sdErg: 'عليءَ', sdDat: 'عليءَ کي', person: '3sg_m' },
  { id: 'sara', en: 'Sara', enLower: 'Sara', sdNom: 'سارا', sdErg: 'سارا', sdDat: 'سارا کي', person: '3sg_f' },
  { id: 'student', en: 'The student', enLower: 'the student', sdNom: 'شاگرد', sdErg: 'شاگرد', sdDat: 'شاگرد کي', person: '3sg_m' },
  { id: 'teacher', en: 'The teacher', enLower: 'the teacher', sdNom: 'استاد', sdErg: 'استاد', sdDat: 'استاد کي', person: '3sg_m' },
  { id: 'friend', en: 'My friend', enLower: 'my friend', sdNom: 'منهنجو دوست', sdErg: 'منهنجي دوست', sdDat: 'منهنجي دوست کي', person: '3sg_m' },
];

interface VerbFrameSpec {
  id: string;
  category: BilingualSentenceEntry['category'];
  v1: string;
  v2: string;
  v3: string;
  v4: string;
  v5: string;
  objEn: string;
  passiveSubjEn?: string;
  objSd: string;
  objGender: 'm' | 'f';
  transitive: boolean;
  // Sindhi verb conjugation stems
  sdInf: string; // e.g., لکڻ
  sdBase: string; // e.g., لک (used in لکي ٿو / لکان ٿو / لکي رهيو)
  sd3sgPres: string; // e.g., لکي
  sd1sgPres: string; // e.g., لکان
  sd1plPres: string; // e.g., لکون
  sd2plPres: string; // e.g., لکو
  sd3plPres: string; // e.g., لکن
  sdPastM: string; // e.g., لکيو
  sdPastF: string; // e.g., لکي
  sdPastPl?: string; // e.g., ويا (for intransitive plural)
  sdFutBase: string; // e.g., لکند
}

const VERB_FRAMES: VerbFrameSpec[] = [
  {
    id: 'write-letter',
    category: 'School & Study',
    v1: 'write', v2: 'wrote', v3: 'written', v4: 'writing', v5: 'writes',
    objEn: 'a letter', passiveSubjEn: 'A letter', objSd: 'هڪ خط', objGender: 'm', transitive: true,
    sdInf: 'لکڻ', sdBase: 'لکي', sd3sgPres: 'لکي', sd1sgPres: 'لکان', sd1plPres: 'لکون', sd2plPres: 'لکو', sd3plPres: 'لکن',
    sdPastM: 'لکيو', sdPastF: 'لکي', sdFutBase: 'لکند',
  },
  {
    id: 'read-book',
    category: 'School & Study',
    v1: 'read', v2: 'read', v3: 'read', v4: 'reading', v5: 'reads',
    objEn: 'a book', passiveSubjEn: 'A book', objSd: 'هڪ ڪتاب', objGender: 'm', transitive: true,
    sdInf: 'پڙهڻ', sdBase: 'پڙهي', sd3sgPres: 'پڙهي', sd1sgPres: 'پڙهان', sd1plPres: 'پڙهون', sd2plPres: 'پڙهو', sd3plPres: 'پڙهن',
    sdPastM: 'پڙهيو', sdPastF: 'پڙهي', sdFutBase: 'پڙهند',
  },
  {
    id: 'study-english',
    category: 'School & Study',
    v1: 'study', v2: 'studied', v3: 'studied', v4: 'studying', v5: 'studies',
    objEn: 'English grammar', passiveSubjEn: 'English grammar', objSd: 'انگريزي گرامر', objGender: 'm', transitive: true,
    sdInf: 'پڙهڻ', sdBase: 'پڙهي', sd3sgPres: 'پڙهي', sd1sgPres: 'پڙهان', sd1plPres: 'پڙهون', sd2plPres: 'پڙهو', sd3plPres: 'پڙهن',
    sdPastM: 'پڙهيو', sdPastF: 'پڙهي', sdFutBase: 'پڙهند',
  },
  {
    id: 'learn-lesson',
    category: 'School & Study',
    v1: 'learn', v2: 'learned', v3: 'learned', v4: 'learning', v5: 'learns',
    objEn: 'a new lesson', passiveSubjEn: 'A new lesson', objSd: 'هڪ نئون سبق', objGender: 'm', transitive: true,
    sdInf: 'سکڻ', sdBase: 'سکي', sd3sgPres: 'سکي', sd1sgPres: 'سکان', sd1plPres: 'سکون', sd2plPres: 'سکو', sd3plPres: 'سکن',
    sdPastM: 'سکيو', sdPastF: 'سکي', sdFutBase: 'سکند',
  },
  {
    id: 'revise-notes',
    category: 'School & Study',
    v1: 'revise', v2: 'revised', v3: 'revised', v4: 'revising', v5: 'revises',
    objEn: 'the lesson', passiveSubjEn: 'The lesson', objSd: 'سبق', objGender: 'm', transitive: true,
    sdInf: 'دهرائڻ', sdBase: 'دهرائي', sd3sgPres: 'دهرائي', sd1sgPres: 'دهرايان', sd1plPres: 'دهرايون', sd2plPres: 'دهرايو', sd3plPres: 'دهرائين',
    sdPastM: 'دهرايو', sdPastF: 'دهرائي', sdFutBase: 'دهرائيند',
  },
  {
    id: 'check-answer',
    category: 'School & Study',
    v1: 'check', v2: 'checked', v3: 'checked', v4: 'checking', v5: 'checks',
    objEn: 'the answer', passiveSubjEn: 'The answer', objSd: 'جواب', objGender: 'm', transitive: true,
    sdInf: 'چيڪ ڪرڻ', sdBase: 'چيڪ ڪري', sd3sgPres: 'چيڪ ڪري', sd1sgPres: 'چيڪ ڪريان', sd1plPres: 'چيڪ ڪريون', sd2plPres: 'چيڪ ڪريو', sd3plPres: 'چيڪ ڪن',
    sdPastM: 'چيڪ ڪيو', sdPastF: 'چيڪ ڪئي', sdFutBase: 'چيڪ ڪند',
  },
  {
    id: 'solve-question',
    category: 'School & Study',
    v1: 'solve', v2: 'solved', v3: 'solved', v4: 'solving', v5: 'solves',
    objEn: 'the question', passiveSubjEn: 'The question', objSd: 'سوال', objGender: 'm', transitive: true,
    sdInf: 'حل ڪرڻ', sdBase: 'حل ڪري', sd3sgPres: 'حل ڪري', sd1sgPres: 'حل ڪريان', sd1plPres: 'حل ڪريون', sd2plPres: 'حل ڪريو', sd3plPres: 'حل ڪن',
    sdPastM: 'حل ڪيو', sdPastF: 'حل ڪئي', sdFutBase: 'حل ڪند',
  },
  {
    id: 'speak-truth',
    category: 'Daily Life',
    v1: 'speak', v2: 'spoke', v3: 'spoken', v4: 'speaking', v5: 'speaks',
    objEn: 'the truth', passiveSubjEn: 'The truth', objSd: 'سچ', objGender: 'm', transitive: true,
    sdInf: 'ڳالهائڻ', sdBase: 'ڳالهائي', sd3sgPres: 'ڳالهائي', sd1sgPres: 'ڳالهايان', sd1plPres: 'ڳالهايون', sd2plPres: 'ڳالهايو', sd3plPres: 'ڳالهائين',
    sdPastM: 'ڳالهايو', sdPastF: 'ڳالهائي', sdFutBase: 'ڳالهائيند',
  },
  {
    id: 'speak-english',
    category: 'School & Study',
    v1: 'speak', v2: 'spoke', v3: 'spoken', v4: 'speaking', v5: 'speaks',
    objEn: 'clear English', passiveSubjEn: 'Clear English', objSd: 'صاف انگريزي', objGender: 'f', transitive: true,
    sdInf: 'ڳالهائڻ', sdBase: 'ڳالهائي', sd3sgPres: 'ڳالهائي', sd1sgPres: 'ڳالهايان', sd1plPres: 'ڳالهايون', sd2plPres: 'ڳالهايو', sd3plPres: 'ڳالهائين',
    sdPastM: 'ڳالهايو', sdPastF: 'ڳالهائي', sdFutBase: 'ڳالهائيند',
  },
  {
    id: 'eat-apple',
    category: 'Daily Life',
    v1: 'eat', v2: 'ate', v3: 'eaten', v4: 'eating', v5: 'eats',
    objEn: 'an apple', passiveSubjEn: 'An apple', objSd: 'هڪ صوف', objGender: 'm', transitive: true,
    sdInf: 'کائڻ', sdBase: 'کائي', sd3sgPres: 'کائي', sd1sgPres: 'کائان', sd1plPres: 'کائون', sd2plPres: 'کائو', sd3plPres: 'کائن',
    sdPastM: 'کاڌو', sdPastF: 'کاڌي', sdFutBase: 'کائيند',
  },
  {
    id: 'drink-water',
    category: 'Daily Life',
    v1: 'drink', v2: 'drank', v3: 'drunk', v4: 'drinking', v5: 'drinks',
    objEn: 'clean water', passiveSubjEn: 'Clean water', objSd: 'صاف پاڻي', objGender: 'm', transitive: true,
    sdInf: 'پيئڻ', sdBase: 'پي', sd3sgPres: 'پيئي', sd1sgPres: 'پيئان', sd1plPres: 'پيئون', sd2plPres: 'پيئو', sd3plPres: 'پيئن',
    sdPastM: 'پيتو', sdPastF: 'پيتي', sdFutBase: 'پيئند',
  },
  {
    id: 'drink-tea',
    category: 'Daily Life',
    v1: 'drink', v2: 'drank', v3: 'drunk', v4: 'drinking', v5: 'drinks',
    objEn: 'hot tea', passiveSubjEn: 'Hot tea', objSd: 'گرم چانهه', objGender: 'f', transitive: true,
    sdInf: 'پيئڻ', sdBase: 'پي', sd3sgPres: 'پيئي', sd1sgPres: 'پيئان', sd1plPres: 'پيئون', sd2plPres: 'پيئو', sd3plPres: 'پيئن',
    sdPastM: 'پيتو', sdPastF: 'پيتي', sdFutBase: 'پيئند',
  },
  {
    id: 'play-cricket',
    category: 'Daily Life',
    v1: 'play', v2: 'played', v3: 'played', v4: 'playing', v5: 'plays',
    objEn: 'cricket', passiveSubjEn: 'Cricket', objSd: 'ڪرڪيٽ', objGender: 'f', transitive: true,
    sdInf: 'کيڏڻ', sdBase: 'کيڏي', sd3sgPres: 'کيڏي', sd1sgPres: 'کيڏان', sd1plPres: 'کيڏون', sd2plPres: 'کيڏو', sd3plPres: 'کيڏن',
    sdPastM: 'کيڏيو', sdPastF: 'کيڏي', sdFutBase: 'کيڏند',
  },
  {
    id: 'open-window',
    category: 'Daily Life',
    v1: 'open', v2: 'opened', v3: 'opened', v4: 'opening', v5: 'opens',
    objEn: 'the window', passiveSubjEn: 'The window', objSd: 'دري', objGender: 'f', transitive: true,
    sdInf: 'کولڻ', sdBase: 'کولي', sd3sgPres: 'کولي', sd1sgPres: 'کولان', sd1plPres: 'کولون', sd2plPres: 'کولو', sd3plPres: 'کولن',
    sdPastM: 'کوليو', sdPastF: 'کولي', sdFutBase: 'کوليند',
  },
  {
    id: 'clean-room',
    category: 'Daily Life',
    v1: 'clean', v2: 'cleaned', v3: 'cleaned', v4: 'cleaning', v5: 'cleans',
    objEn: 'the room', passiveSubjEn: 'The room', objSd: 'ڪمرو', objGender: 'm', transitive: true,
    sdInf: 'صاف ڪرڻ', sdBase: 'صاف ڪري', sd3sgPres: 'صاف ڪري', sd1sgPres: 'صاف ڪريان', sd1plPres: 'صاف ڪريون', sd2plPres: 'صاف ڪريو', sd3plPres: 'صاف ڪن',
    sdPastM: 'صاف ڪيو', sdPastF: 'صاف ڪئي', sdFutBase: 'صاف ڪند',
  },
  {
    id: 'finish-homework',
    category: 'School & Study',
    v1: 'finish', v2: 'finished', v3: 'finished', v4: 'finishing', v5: 'finishes',
    objEn: 'homework', passiveSubjEn: 'The homework', objSd: 'گهر جو ڪم', objGender: 'm', transitive: true,
    sdInf: 'مڪمل ڪرڻ', sdBase: 'مڪمل ڪري', sd3sgPres: 'مڪمل ڪري', sd1sgPres: 'مڪمل ڪريان', sd1plPres: 'مڪمل ڪريون', sd2plPres: 'مڪمل ڪريو', sd3plPres: 'مڪمل ڪن',
    sdPastM: 'مڪمل ڪيو', sdPastF: 'مڪمل ڪئي', sdFutBase: 'مڪمل ڪند',
  },
  {
    id: 'buy-notebook',
    category: 'Daily Life',
    v1: 'buy', v2: 'bought', v3: 'bought', v4: 'buying', v5: 'buys',
    objEn: 'a notebook', passiveSubjEn: 'A notebook', objSd: 'هڪ ڪاپي', objGender: 'f', transitive: true,
    sdInf: 'خريد ڪرڻ', sdBase: 'خريد ڪري', sd3sgPres: 'خريد ڪري', sd1sgPres: 'خريد ڪريان', sd1plPres: 'خريد ڪريون', sd2plPres: 'خريد ڪريو', sd3plPres: 'خريد ڪن',
    sdPastM: 'خريد ڪيو', sdPastF: 'خريد ڪئي', sdFutBase: 'خريد ڪند',
  },
  {
    id: 'plant-tree',
    category: 'Daily Life',
    v1: 'plant', v2: 'planted', v3: 'planted', v4: 'planting', v5: 'plants',
    objEn: 'a tree', passiveSubjEn: 'A tree', objSd: 'هڪ وڻ', objGender: 'm', transitive: true,
    sdInf: 'پوکڻ', sdBase: 'پوکي', sd3sgPres: 'پوکي', sd1sgPres: 'پوکان', sd1plPres: 'پوکون', sd2plPres: 'پوکو', sd3plPres: 'پوکن',
    sdPastM: 'پوکيو', sdPastF: 'پوکي', sdFutBase: 'پوکند',
  },
  {
    id: 'ride-bicycle',
    category: 'Daily Life',
    v1: 'ride', v2: 'rode', v3: 'ridden', v4: 'riding', v5: 'rides',
    objEn: 'a bicycle', passiveSubjEn: 'A bicycle', objSd: 'سائيڪل', objGender: 'f', transitive: true,
    sdInf: 'هلائڻ', sdBase: 'هلائي', sd3sgPres: 'هلائي', sd1sgPres: 'هلايان', sd1plPres: 'هلايون', sd2plPres: 'هلايو', sd3plPres: 'هلائين',
    sdPastM: 'هلايو', sdPastF: 'هلائي', sdFutBase: 'هلائيند',
  },
  {
    id: 'help-friends',
    category: 'Daily Life',
    v1: 'help', v2: 'helped', v3: 'helped', v4: 'helping', v5: 'helps',
    objEn: 'friends', passiveSubjEn: 'Friends', objSd: 'دوستن جي مدد', objGender: 'f', transitive: true,
    sdInf: 'مدد ڪرڻ', sdBase: 'مدد ڪري', sd3sgPres: 'مدد ڪري', sd1sgPres: 'مدد ڪريان', sd1plPres: 'مدد ڪريون', sd2plPres: 'مدد ڪريو', sd3plPres: 'مدد ڪن',
    sdPastM: 'مدد ڪئي', sdPastF: 'مدد ڪئي', sdFutBase: 'مدد ڪند',
  },
  {
    id: 'go-school',
    category: 'School & Study',
    v1: 'go', v2: 'went', v3: 'gone', v4: 'going', v5: 'goes',
    objEn: 'to school', objSd: 'اسڪول', objGender: 'm', transitive: false,
    sdInf: 'وڃڻ', sdBase: 'وڃي', sd3sgPres: 'وڃي', sd1sgPres: 'وڃان', sd1plPres: 'وڃون', sd2plPres: 'وڃو', sd3plPres: 'وڃن',
    sdPastM: 'ويو', sdPastF: 'وئي', sdPastPl: 'ويا', sdFutBase: 'ويند',
  },
  {
    id: 'come-home',
    category: 'Daily Life',
    v1: 'come', v2: 'came', v3: 'come', v4: 'coming', v5: 'comes',
    objEn: 'home early', objSd: 'جلدي گهر', objGender: 'm', transitive: false,
    sdInf: 'اچڻ', sdBase: 'اچي', sd3sgPres: 'اچي', sd1sgPres: 'اچان', sd1plPres: 'اچون', sd2plPres: 'اچو', sd3plPres: 'اچن',
    sdPastM: 'آيو', sdPastF: 'آئي', sdPastPl: 'آيا', sdFutBase: 'ايند',
  },
  {
    id: 'work-hard',
    category: 'School & Study',
    v1: 'work', v2: 'worked', v3: 'worked', v4: 'working', v5: 'works',
    objEn: 'hard every day', objSd: 'روزانو سخت محنت', objGender: 'f', transitive: false,
    sdInf: 'ڪم ڪرڻ', sdBase: 'ڪم ڪري', sd3sgPres: 'ڪم ڪري', sd1sgPres: 'ڪم ڪريان', sd1plPres: 'ڪم ڪريون', sd2plPres: 'ڪم ڪريو', sd3plPres: 'ڪم ڪن',
    sdPastM: 'ڪم ڪيو', sdPastF: 'ڪم ڪئي', sdPastPl: 'ڪم ڪيو', sdFutBase: 'ڪم ڪند',
  },
];

function sdPresSuffix(p: SubjectSpec['person']) {
  if (p === '1sg') return 'ان ٿو';
  if (p === '1pl') return 'ون ٿا';
  if (p === '2pl') return 'و ٿا';
  if (p === '3sg_f') return 'ي ٿي';
  if (p === '3pl') return 'ن ٿا';
  return 'ي ٿو';
}

function sdPresVerb(subj: SubjectSpec, vf: VerbFrameSpec): string {
  switch (subj.person) {
    case '1sg':
      return `${vf.sd1sgPres} ٿو`;
    case '1pl':
      return `${vf.sd1plPres} ٿا`;
    case '2pl':
      return `${vf.sd2plPres} ٿا`;
    case '3sg_f':
      return `${vf.sd3sgPres} ٿي`;
    case '3pl':
      return `${vf.sd3plPres} ٿا`;
    default:
      return `${vf.sd3sgPres} ٿو`;
  }
}

function sdNegPresVerb(subj: SubjectSpec, vf: VerbFrameSpec): string {
  switch (subj.person) {
    case '1sg':
      return `نٿو ${vf.sd1sgPres}`;
    case '1pl':
      return `نٿا ${vf.sd1plPres}`;
    case '2pl':
      return `نٿا ${vf.sd2plPres}`;
    case '3sg_f':
      return `نٿي ${vf.sd3sgPres}`;
    case '3pl':
      return `نٿا ${vf.sd3plPres}`;
    default:
      return `نٿو ${vf.sd3sgPres}`;
  }
}

function sdContPresVerb(subj: SubjectSpec, vf: VerbFrameSpec): string {
  switch (subj.person) {
    case '1sg':
      return `${vf.sdBase} رهيو آهيان`;
    case '1pl':
      return `${vf.sdBase} رهيا آهيون`;
    case '2pl':
      return `${vf.sdBase} رهيا آهيو`;
    case '3sg_f':
      return `${vf.sdBase} رهي آهي`;
    case '3pl':
      return `${vf.sdBase} رهيا آهن`;
    default:
      return `${vf.sdBase} رهيو آهي`;
  }
}

function sdContPastVerb(subj: SubjectSpec, vf: VerbFrameSpec): string {
  switch (subj.person) {
    case '1sg':
    case '3sg_m':
      return `${vf.sdBase} رهيو هو`;
    case '3sg_f':
      return `${vf.sdBase} رهي هئي`;
    default:
      return `${vf.sdBase} رهيا هئا`;
  }
}

function sdPastVerb(subj: SubjectSpec, vf: VerbFrameSpec): string {
  if (vf.transitive) {
    return vf.objGender === 'f' ? vf.sdPastF : vf.sdPastM;
  }
  if (subj.person === '3sg_f') return vf.sdPastF;
  if (subj.person === '1pl' || subj.person === '2pl' || subj.person === '3pl') {
    return vf.sdPastPl || vf.sdPastM;
  }
  return vf.sdPastM;
}

function sdFutVerb(subj: SubjectSpec, vf: VerbFrameSpec): string {
  switch (subj.person) {
    case '1sg':
      return `${vf.sdFutBase}س`;
    case '1pl':
      return `${vf.sdFutBase}اسين`;
    case '2pl':
      return `${vf.sdFutBase}ؤ`;
    case '3sg_f':
      return `${vf.sdFutBase}ي`;
    case '3pl':
      return `${vf.sdFutBase}ا`;
    default:
      return `${vf.sdFutBase}و`;
  }
}

function sdCanVerb(subj: SubjectSpec, vf: VerbFrameSpec): string {
  const canAux = `سگه${sdPresSuffix(subj.person)}`;
  return `${vf.sdBase} ${canAux}`;
}

function enPresentVerb(subj: SubjectSpec, vf: VerbFrameSpec): string {
  if (subj.person === '3sg_m' || subj.person === '3sg_f') return vf.v5;
  return vf.v1;
}

function enBePresent(subj: SubjectSpec): string {
  if (subj.person === '1sg') return 'am';
  if (subj.person === '3sg_m' || subj.person === '3sg_f') return 'is';
  return 'are';
}

function enBePast(subj: SubjectSpec): string {
  if (subj.person === '1sg' || subj.person === '3sg_m' || subj.person === '3sg_f') return 'was';
  return 'were';
}

function enHave(subj: SubjectSpec): string {
  if (subj.person === '3sg_m' || subj.person === '3sg_f') return 'has';
  return 'have';
}

function enDo(subj: SubjectSpec): string {
  if (subj.person === '3sg_m' || subj.person === '3sg_f') return 'does';
  return 'do';
}

function enDoCap(subj: SubjectSpec): string {
  if (subj.person === '3sg_m' || subj.person === '3sg_f') return 'Does';
  return 'Do';
}

// Curated high-value daily, conversational, proverb, conditional, narration & textbook sentences
export const CURATED_BILINGUAL_SENTENCES: BilingualSentenceEntry[] = [
  // Daily Greetings & Conversation (Level 1)
  { id: 'cur-1', en: 'Good morning, how are you?', sd: 'صبح بخير، توهان ڪيئن آهيو؟', level: 1, category: 'Proverbs & Conversation', topic: 'Greetings', tenseForm: 'Present Simple' },
  { id: 'cur-2', en: 'I am fine, thank you.', sd: 'مان ٺيڪ آهيان، مهرباني.', level: 1, category: 'Proverbs & Conversation', topic: 'Greetings', tenseForm: 'To Be (Present)' },
  { id: 'cur-3', en: 'What is your name?', sd: 'توهان جو نالو ڇا آهي؟', level: 1, category: 'Proverbs & Conversation', topic: 'WH Question', tenseForm: 'To Be (Present)' },
  { id: 'cur-4', en: 'My name is Ali.', sd: 'منهنجو نالو علي آهي.', level: 1, category: 'Proverbs & Conversation', topic: 'To Be (Present)', tenseForm: 'Present Simple' },
  { id: 'cur-5', en: 'Where do you live?', sd: 'توهان ڪٿي رهو ٿا؟', level: 1, category: 'Proverbs & Conversation', topic: 'WH Question', tenseForm: 'Present Simple' },
  { id: 'cur-6', en: 'I live in Hyderabad.', sd: 'مان حيدرآباد ۾ رهان ٿو.', level: 1, category: 'Daily Life', topic: 'Present Simple', tenseForm: 'Present Simple' },
  { id: 'cur-7', en: 'Please sit down.', sd: 'مهرباني ڪري ويهي رهو.', level: 1, category: 'Proverbs & Conversation', topic: 'Imperative', tenseForm: 'Imperative' },
  { id: 'cur-8', en: 'Please help me.', sd: 'مهرباني ڪري منهنجي مدد ڪريو.', level: 1, category: 'Proverbs & Conversation', topic: 'Imperative', tenseForm: 'Imperative' },
  { id: 'cur-9', en: 'I am happy today.', sd: 'مان اڄ خوش آهيان.', level: 1, category: 'Daily Life', topic: 'To Be (Present)', tenseForm: 'Present Simple' },
  { id: 'cur-10', en: 'She is my sister.', sd: 'هوءَ منهنجي ڀيڻ آهي.', level: 1, category: 'Daily Life', topic: 'To Be (Present)', tenseForm: 'Present Simple' },
  { id: 'cur-11', en: 'He is a good doctor.', sd: 'هو هڪ سٺو ڊاڪٽر آهي.', level: 1, category: 'Daily Life', topic: 'Articles & To Be', tenseForm: 'Present Simple' },
  { id: 'cur-12', en: 'This book is very useful.', sd: 'هي ڪتاب تمام گهڻو فائديمند آهي.', level: 1, category: 'School & Study', topic: 'Adjectives', tenseForm: 'Present Simple' },
  { id: 'cur-13', en: 'Our school is very clean.', sd: 'اسان جو اسڪول تمام صاف آهي.', level: 1, category: 'School & Study', topic: 'To Be (Present)', tenseForm: 'Present Simple' },
  { id: 'cur-14', en: 'The sky is blue today.', sd: 'اڄ آسمان نيرو آهي.', level: 1, category: 'Daily Life', topic: 'To Be (Present)', tenseForm: 'Present Simple' },
  { id: 'cur-15', en: 'Excuse me, what time is it?', sd: 'معاف ڪجو، هن وقت ڪيترا وڳا آهن؟', level: 1, category: 'Proverbs & Conversation', topic: 'Daily Questions', tenseForm: 'Present Simple' },
  { id: 'cur-16', en: 'It is seven o’clock in the morning.', sd: 'صبح جا ست وڳا آهن.', level: 1, category: 'Daily Life', topic: 'Time Expressions', tenseForm: 'Present Simple' },
  { id: 'cur-17', en: 'I wake up early every day.', sd: 'مان روز صبح جو سوير اٿان ٿو.', level: 1, category: 'Daily Life', topic: 'Daily Routine', tenseForm: 'Present Simple' },
  { id: 'cur-18', en: 'We respect our parents and teachers.', sd: 'اسين پنهنجن والدين ۽ استادن جو احترام ڪريون ٿا.', level: 1, category: 'School & Study', topic: 'Present Simple', tenseForm: 'Present Simple' },
  { id: 'cur-19', en: 'Open your notebook now.', sd: 'هاڻي پنهنجي ڪاپي کوليو.', level: 1, category: 'School & Study', topic: 'Imperative', tenseForm: 'Imperative' },
  { id: 'cur-20', en: 'Listen carefully to the teacher.', sd: 'استاد جي ڳالهه غور سان ٻڌو.', level: 1, category: 'School & Study', topic: 'Imperative', tenseForm: 'Imperative' },

  // Level 2: Simple Everyday Sentences
  { id: 'cur-21', en: 'There is a pen on the table.', sd: 'ميز تي هڪ قلم آهي.', level: 2, category: 'School & Study', topic: 'There is / There are', tenseForm: 'Present Simple' },
  { id: 'cur-22', en: 'There are twelve months in a year.', sd: 'هڪ سال ۾ ٻارهن مهينا آهن.', level: 2, category: 'Daily Life', topic: 'There is / There are', tenseForm: 'Present Simple' },
  { id: 'cur-23', en: 'The sun rises in the east.', sd: 'سج اوڀر کان اڀري ٿو.', level: 2, category: 'Daily Life', topic: 'Universal Truth', tenseForm: 'Present Simple' },
  { id: 'cur-24', en: 'The earth moves round the sun.', sd: 'زمين سج جي چوڌاري گهمي ٿي.', level: 2, category: 'Daily Life', topic: 'Universal Truth', tenseForm: 'Present Simple' },
  { id: 'cur-25', en: 'Birds fly in the open sky.', sd: 'پکي کليل آسمان ۾ اڏامن ٿا.', level: 2, category: 'Daily Life', topic: 'Present Simple', tenseForm: 'Present Simple' },
  { id: 'cur-26', en: 'Could you please open the door?', sd: 'ڇا توهان مهرباني ڪري دروازو کولي سگهو ٿا؟', level: 2, category: 'Proverbs & Conversation', topic: 'Polite Requests', tenseForm: 'Modal Request' },
  { id: 'cur-27', en: 'May I come in, sir?', sd: 'سائين، ڇا مان اندر اچي سگهان ٿو؟', level: 2, category: 'School & Study', topic: 'Modals (Permission)', tenseForm: 'Modal Permission' },
  { id: 'cur-28', en: 'May I drink water, please?', sd: 'مهرباني ڪري ڇا مان پاڻي پي سگهان ٿو؟', level: 2, category: 'School & Study', topic: 'Modals (Permission)', tenseForm: 'Modal Permission' },
  { id: 'cur-29', en: 'It rained heavily last night.', sd: 'گذريل رات تيز برسات پئي.', level: 2, category: 'Daily Life', topic: 'Past Simple', tenseForm: 'Past Simple' },
  { id: 'cur-30', en: 'We visited Karachi last winter.', sd: 'اسين گذريل سياري ۾ ڪراچي گهمڻ وياسين.', level: 2, category: 'Daily Life', topic: 'Past Simple', tenseForm: 'Past Simple' },

  // Level 3: Continuous & Perfect Tenses
  { id: 'cur-31', en: 'She has been studying since morning.', sd: 'هوءَ صبح کان پڙهي رهي آهي.', level: 3, category: 'Present Tenses', topic: 'Present Perfect Continuous', tenseForm: 'Present Perfect Continuous' },
  { id: 'cur-32', en: 'We have lived in Sindh for ten years.', sd: 'اسين ڏهن سالن کان سنڌ ۾ رهي رهيا آهيون.', level: 3, category: 'Present Tenses', topic: 'Present Perfect', tenseForm: 'Present Perfect' },
  { id: 'cur-33', en: 'They had left before the rain started.', sd: 'برسات شروع ٿيڻ کان اڳ اهي روانا ٿي چڪا هئا.', level: 3, category: 'Past Tenses', topic: 'Past Perfect', tenseForm: 'Past Perfect' },
  { id: 'cur-34', en: 'The train had arrived before we reached the station.', sd: 'اسان جي اسٽيشن پهچڻ کان اڳ ٽرين اچي چڪي هئي.', level: 3, category: 'Past Tenses', topic: 'Past Perfect', tenseForm: 'Past Perfect' },
  { id: 'cur-35', en: 'I have been waiting for you for two hours.', sd: 'مان ٻن ڪلاڪن کان توهان جو انتظار ڪري رهيو آهيان.', level: 3, category: 'Present Tenses', topic: 'Present Perfect Continuous', tenseForm: 'Present Perfect Continuous' },
  { id: 'cur-36', en: 'He had been working in this school for five years.', sd: 'هو پنجن سالن کان هن اسڪول ۾ ڪم ڪري رهيو هو.', level: 3, category: 'Past Tenses', topic: 'Past Perfect Continuous', tenseForm: 'Past Perfect Continuous' },
  { id: 'cur-37', en: 'Ali is good at writing English stories.', sd: 'علي انگريزي ڪهاڻيون لکڻ ۾ سٺو آهي.', level: 3, category: 'School & Study', topic: 'Gerund After Preposition', tenseForm: 'Present Simple' },
  { id: 'cur-38', en: 'They will be traveling to Sukkur tomorrow.', sd: 'اهي سڀاڻي سکر ڏانهن سفر ڪري رهيا هوندا.', level: 3, category: 'Future Tenses', topic: 'Future Continuous', tenseForm: 'Future Continuous' },

  // Level 4: All 12 Tenses & Modals
  { id: 'cur-39', en: 'We will have finished the lesson by evening.', sd: 'شام تائين اسين سبق پورو ڪري چڪا هونداسين.', level: 4, category: 'Future Tenses', topic: 'Future Perfect', tenseForm: 'Future Perfect' },
  { id: 'cur-40', en: 'By next month, she will have been teaching here for three years.', sd: 'اڳئين مهيني تائين هوءَ هتي ٽن سالن کان پڙهائي رهي هوندي.', level: 4, category: 'Future Tenses', topic: 'Future Perfect Continuous', tenseForm: 'Future Perfect Continuous' },
  { id: 'cur-41', en: 'He used to live in this village.', sd: 'هو اڳ هن ڳوٺ ۾ رهندو هو.', level: 4, category: 'Modals & Advice', topic: 'Semi-Modals (Used to)', tenseForm: 'Past Habit' },
  { id: 'cur-42', en: 'Students ought to respect their teachers.', sd: 'شاگردن کي پنهنجن استادن جو احترام ڪرڻ گهرجي.', level: 4, category: 'Modals & Advice', topic: 'Modal Verbs (Ought to)', tenseForm: 'Modal Obligation' },
  { id: 'cur-43', en: 'You might need an umbrella today.', sd: 'توهان کي شايد اڄ ڇٽيءَ جي ضرورت پوي.', level: 4, category: 'Modals & Advice', topic: 'Modal Verbs (Might)', tenseForm: 'Modal Possibility' },
  { id: 'cur-44', en: 'We must protect nature and plant more trees.', sd: 'اسان کي فطرت جي حفاظت ڪرڻ ۽ وڌيڪ وڻ پوکڻ گهرجن.', level: 4, category: 'Modals & Advice', topic: 'Modal Verbs (Must)', tenseForm: 'Modal Necessity' },

  // Level 5: Conditionals, Comparisons & Complex Sentences
  { id: 'cur-45', en: 'If you heat ice, it melts.', sd: 'جيڪڏهن توهان برف گرم ڪريو ته اها ڳري وڃي ٿي.', level: 5, category: 'Conditionals & Complex', topic: 'Zero Conditional', tenseForm: 'Zero Conditional' },
  { id: 'cur-46', en: 'If it rains, we will stay at home.', sd: 'جيڪڏهن برسات پوندي ته اسين گهر رهنداسين.', level: 5, category: 'Conditionals & Complex', topic: 'First Conditional', tenseForm: 'First Conditional' },
  { id: 'cur-47', en: 'If I had enough time, I would help you.', sd: 'جيڪڏهن مون وٽ ڪافي وقت هجي ها ته مان توهان جي مدد ڪريان ها.', level: 5, category: 'Conditionals & Complex', topic: 'Second Conditional', tenseForm: 'Second Conditional' },
  { id: 'cur-48', en: 'If I were a bird, I would fly high.', sd: 'جيڪڏهن مان پکي هجان ها ته اوچو اڏامان ها.', level: 5, category: 'Conditionals & Complex', topic: 'Second Conditional', tenseForm: 'Second Conditional' },
  { id: 'cur-49', en: 'This book is easier than that book.', sd: 'هي ڪتاب ان ڪتاب کان وڌيڪ آسان آهي.', level: 5, category: 'Conditionals & Complex', topic: 'Degrees of Comparison', tenseForm: 'Comparative' },
  { id: 'cur-50', en: 'Why did you not come to school yesterday?', sd: 'توهان ڪالهه اسڪول ڇو نه آيا؟', level: 5, category: 'Questions & Negatives', topic: 'WH Negative-Interrogative', tenseForm: 'Past Simple Neg-Q' },
  { id: 'cur-51', en: 'Although he was tired, he finished his homework.', sd: 'جيتوڻيڪ هو ٿڪل هو، تاهم هن پنهنجو گهر جو ڪم مڪمل ڪيو.', level: 5, category: 'Conditionals & Complex', topic: 'Complex Sentences', tenseForm: 'Past Simple' },
  { id: 'cur-52', en: 'I stayed at home because it was raining.', sd: 'مان گهر رهيس ڇاڪاڻ⁠ته برسات پئجي رهي هئي.', level: 5, category: 'Conditionals & Complex', topic: 'Complex Sentences', tenseForm: 'Past Simple + Continuous' },

  // Level 6: Voice & Narration
  { id: 'cur-53', en: 'A letter is being written by Ali.', sd: 'علي طرفان خط لکيو پيو وڃي.', level: 6, category: 'Voice & Narration', topic: 'Passive Voice (Present Continuous)', tenseForm: 'Passive Voice' },
  { id: 'cur-54', en: 'The work should be completed on time.', sd: 'ڪم وقت تي مڪمل ڪيو وڃڻ گهرجي.', level: 6, category: 'Voice & Narration', topic: 'Modal Passive Voice', tenseForm: 'Passive Voice' },
  { id: 'cur-55', en: 'He said that he was happy.', sd: 'هن چيو ته هو خوش هو.', level: 6, category: 'Voice & Narration', topic: 'Indirect Speech', tenseForm: 'Indirect Speech' },
  { id: 'cur-56', en: 'She said that she liked reading stories.', sd: 'هن چيو ته کيس ڪهاڻيون پڙهڻ پسند هيون.', level: 6, category: 'Voice & Narration', topic: 'Indirect Speech', tenseForm: 'Indirect Speech' },
  { id: 'cur-57', en: 'The classroom is cleaned every morning.', sd: 'ڪلاس روم هر صبح صاف ڪيو ويندو آهي.', level: 6, category: 'Voice & Narration', topic: 'Passive Voice (Present Simple)', tenseForm: 'Passive Voice' },
  { id: 'cur-58', en: 'The homework has been checked by the teacher.', sd: 'گهر جو ڪم استاد طرفان چيڪ ڪيو ويو آهي.', level: 6, category: 'Voice & Narration', topic: 'Passive Voice (Present Perfect)', tenseForm: 'Passive Voice' },

  // Level 7: Advanced Mixed, Proverbs & Wisdom
  { id: 'cur-59', en: 'The teacher told us that the sun rises in the east.', sd: 'استاد اسان کي ٻڌايو ته سج اوڀر کان اڀري ٿو.', level: 7, category: 'Voice & Narration', topic: 'Narration (Universal Truth)', tenseForm: 'Indirect Speech' },
  { id: 'cur-60', en: 'You had better review your mistakes before the exam.', sd: 'توهان لاءِ بهتر آهي ته امتحان کان اڳ پنهنجي غلطين تي نظر وجهو.', level: 7, category: 'Modals & Advice', topic: 'Semi-Modals (Had better)', tenseForm: 'Had better' },
  { id: 'cur-61', en: 'If she had studied harder, she would have passed the test.', sd: 'جيڪڏهن هوءَ وڌيڪ محنت سان پڙهي ها ته هوءَ ٽيسٽ پاس ڪري وڃي ها.', level: 7, category: 'Conditionals & Complex', topic: 'Third Conditional', tenseForm: 'Third Conditional' },
  { id: 'cur-62', en: 'Honesty is the best policy.', sd: 'ايمانداري سڀ کان بهترين حڪمت عملي آهي.', level: 7, category: 'Proverbs & Conversation', topic: 'English Proverbs', tenseForm: 'Present Simple' },
  { id: 'cur-63', en: 'Knowledge is power when we share it wisely.', sd: 'علم طاقت آهي جڏهن اسين ان کي عقلمنديءَ سان ورهايون ٿا.', level: 7, category: 'Proverbs & Conversation', topic: 'Wisdom & Complex', tenseForm: 'Present Simple' },
  { id: 'cur-64', en: 'Practice makes a student confident and fluent.', sd: 'مشق شاگرد کي پراعتماد ۽ روان بڻائي ٿي.', level: 7, category: 'School & Study', topic: 'Present Simple', tenseForm: 'Present Simple' },
  { id: 'cur-65', en: 'Where there is a will, there is a way.', sd: 'جتي ارادو هجي، اتي رستو نڪري ايندو آهي.', level: 7, category: 'Proverbs & Conversation', topic: 'English Proverbs', tenseForm: 'Proverb' },
  { id: 'cur-66', en: 'Time and tide wait for no one.', sd: 'وقت ڪنهن جو به انتظار نٿو ڪري.', level: 7, category: 'Proverbs & Conversation', topic: 'English Proverbs', tenseForm: 'Proverb' },
  { id: 'cur-67', en: 'A friend in need is a friend indeed.', sd: 'مصيبت ۾ ڪم ايندڙ دوست ئي سچو دوست آهي.', level: 7, category: 'Proverbs & Conversation', topic: 'English Proverbs', tenseForm: 'Proverb' },
  { id: 'cur-68', en: 'Hard work always brings sweet success.', sd: 'سخت محنت هميشه مٺي ڪاميابي آڻيندي آهي.', level: 7, category: 'Proverbs & Conversation', topic: 'Present Simple', tenseForm: 'Present Simple' },
  { id: 'cur-69', en: 'Health is better than wealth.', sd: 'صحت دولت کان بهتر آهي.', level: 5, category: 'Proverbs & Conversation', topic: 'Comparatives & Proverbs', tenseForm: 'Comparative' },
  { id: 'cur-70', en: 'Never put off till tomorrow what you can do today.', sd: 'اڄ جو ڪم ڪالهه تي نه ڇڏيو.', level: 6, category: 'Proverbs & Conversation', topic: 'Imperative Proverb', tenseForm: 'Imperative' },
];

function buildProceduralSentenceBank(): BilingualSentenceEntry[] {
  const list: BilingualSentenceEntry[] = [...CURATED_BILINGUAL_SENTENCES];
  let seq = 1;

  for (const subj of SUBJECTS) {
    for (const vf of VERB_FRAMES) {
      const idBase = `${subj.id}-${vf.id}`;

      // 1. Present Simple Affirmative (Level 1-2)
      list.push({
        id: `gen-${seq++}-${idBase}-pres-aff`,
        en: `${subj.en} ${enPresentVerb(subj, vf)} ${vf.objEn}.`,
        sd: `${subj.sdNom} ${vf.objSd} ${sdPresVerb(subj, vf)}.`,
        level: subj.person === '1sg' || subj.person === '3pl' ? 1 : 2,
        category: 'Present Tenses',
        topic: 'Present Simple',
        tenseForm: 'Present Simple (Affirmative)',
      });

      // 2. Present Simple Negative (Level 2)
      list.push({
        id: `gen-${seq++}-${idBase}-pres-neg`,
        en: `${subj.en} ${enDo(subj)} not ${vf.v1} ${vf.objEn}.`,
        sd: `${subj.sdNom} ${vf.objSd} ${sdNegPresVerb(subj, vf)}.`,
        level: 2,
        category: 'Questions & Negatives',
        topic: 'Present Simple Negative',
        tenseForm: 'Present Simple (Negative)',
      });

      // 3. Present Simple Question (Level 2)
      list.push({
        id: `gen-${seq++}-${idBase}-pres-q`,
        en: `${enDoCap(subj)} ${subj.enLower} ${vf.v1} ${vf.objEn}?`,
        sd: `ڇا ${subj.sdNom} ${vf.objSd} ${sdPresVerb(subj, vf)}؟`,
        level: 2,
        category: 'Questions & Negatives',
        topic: 'Present Simple Questions',
        tenseForm: 'Present Simple (Question)',
      });

      // 4. Present Continuous Affirmative (Level 1)
      list.push({
        id: `gen-${seq++}-${idBase}-pcont-aff`,
        en: `${subj.en} ${enBePresent(subj)} ${vf.v4} ${vf.objEn}.`,
        sd: `${subj.sdNom} ${vf.objSd} ${sdContPresVerb(subj, vf)}.`,
        level: 1,
        category: 'Present Tenses',
        topic: 'Present Continuous',
        tenseForm: 'Present Continuous (Affirmative)',
      });

      // 5. Past Simple Affirmative (Level 2)
      const sdPastSubj = vf.transitive ? subj.sdErg : subj.sdNom;
      list.push({
        id: `gen-${seq++}-${idBase}-past-aff`,
        en: `${subj.en} ${vf.v2} ${vf.objEn}.`,
        sd: `${sdPastSubj} ${vf.objSd} ${sdPastVerb(subj, vf)}.`,
        level: 2,
        category: 'Past Tenses',
        topic: 'Past Simple',
        tenseForm: 'Past Simple (Affirmative)',
      });

      // 6. Past Simple Question (Level 2)
      list.push({
        id: `gen-${seq++}-${idBase}-past-q`,
        en: `Did ${subj.enLower} ${vf.v1} ${vf.objEn}?`,
        sd: `ڇا ${sdPastSubj} ${vf.objSd} ${sdPastVerb(subj, vf)}؟`,
        level: 2,
        category: 'Questions & Negatives',
        topic: 'Past Simple Questions',
        tenseForm: 'Past Simple (Question)',
      });

      // 7. Past Simple Negative (Level 3)
      list.push({
        id: `gen-${seq++}-${idBase}-past-neg`,
        en: `${subj.en} did not ${vf.v1} ${vf.objEn}.`,
        sd: `${sdPastSubj} ${vf.objSd} نه ${sdPastVerb(subj, vf)}.`,
        level: 3,
        category: 'Questions & Negatives',
        topic: 'Past Simple Negative',
        tenseForm: 'Past Simple (Negative)',
      });

      // 8. Past Continuous Affirmative (Level 3)
      list.push({
        id: `gen-${seq++}-${idBase}-pastc-aff`,
        en: `${subj.en} ${enBePast(subj)} ${vf.v4} ${vf.objEn}.`,
        sd: `${subj.sdNom} ${vf.objSd} ${sdContPastVerb(subj, vf)}.`,
        level: 3,
        category: 'Past Tenses',
        topic: 'Past Continuous',
        tenseForm: 'Past Continuous (Affirmative)',
      });

      // 9. Present Perfect Affirmative (Level 3)
      const sdPerfEnd = subj.person === '3pl' && !vf.transitive ? 'آهن' : 'آهي';
      list.push({
        id: `gen-${seq++}-${idBase}-perf-aff`,
        en: `${subj.en} ${enHave(subj)} ${vf.v3} ${vf.objEn}.`,
        sd: `${sdPastSubj} ${vf.objSd} ${sdPastVerb(subj, vf)} ${sdPerfEnd}.`,
        level: 3,
        category: 'Present Tenses',
        topic: 'Present Perfect',
        tenseForm: 'Present Perfect (Affirmative)',
      });

      // 10. Future Simple Affirmative (Level 3)
      list.push({
        id: `gen-${seq++}-${idBase}-fut-aff`,
        en: `${subj.en} will ${vf.v1} ${vf.objEn}.`,
        sd: `${subj.sdNom} ${vf.objSd} ${sdFutVerb(subj, vf)}.`,
        level: 3,
        category: 'Future Tenses',
        topic: 'Future Simple',
        tenseForm: 'Future Simple (Affirmative)',
      });

      // 11. Future Simple Question (Level 4)
      list.push({
        id: `gen-${seq++}-${idBase}-fut-q`,
        en: `Will ${subj.enLower} ${vf.v1} ${vf.objEn}?`,
        sd: `ڇا ${subj.sdNom} ${vf.objSd} ${sdFutVerb(subj, vf)}؟`,
        level: 4,
        category: 'Future Tenses',
        topic: 'Future Simple Questions',
        tenseForm: 'Future Simple (Question)',
      });

      // 12. Modal: Can (Ability) (Level 4)
      list.push({
        id: `gen-${seq++}-${idBase}-can`,
        en: `${subj.en} can ${vf.v1} ${vf.objEn}.`,
        sd: `${subj.sdNom} ${vf.objSd} ${sdCanVerb(subj, vf)}.`,
        level: 4,
        category: 'Modals & Advice',
        topic: 'Modal Verbs (Can)',
        tenseForm: 'Modal (Can)',
      });

      // 13. Modal: Should (Advice) (Level 4)
      list.push({
        id: `gen-${seq++}-${idBase}-should`,
        en: `${subj.en} should ${vf.v1} ${vf.objEn}.`,
        sd: `${subj.sdDat} ${vf.objSd} ${vf.sdInf} گهرجي.`,
        level: 4,
        category: 'Modals & Advice',
        topic: 'Modal Verbs (Should)',
        tenseForm: 'Modal (Should)',
      });

      // 14. Modal: Must (Necessity) (Level 4)
      list.push({
        id: `gen-${seq++}-${idBase}-must`,
        en: `${subj.en} must ${vf.v1} ${vf.objEn}.`,
        sd: `${subj.sdDat} ${vf.objSd} ضرور ${vf.sdInf} گهرجي.`,
        level: 4,
        category: 'Modals & Advice',
        topic: 'Modal Verbs (Must)',
        tenseForm: 'Modal (Must)',
      });

      // 15. Passive Voice (Past Simple) for transitive frames (Level 6)
      if (vf.transitive && vf.passiveSubjEn && subj.id !== 'i' && subj.id !== 'we' && subj.id !== 'you') {
        const sdPassiveVerb = vf.objGender === 'f' ? `${vf.sdPastF} وئي` : `${vf.sdPastM} ويو`;
        list.push({
          id: `gen-${seq++}-${idBase}-pass-past`,
          en: `${vf.passiveSubjEn} was ${vf.v3} by ${subj.enLower}.`,
          sd: `${subj.sdErg} طرفان ${vf.objSd} ${sdPassiveVerb}.`,
          level: 6,
          category: 'Voice & Narration',
          topic: 'Passive Voice (Past Simple)',
          tenseForm: 'Passive Voice (Past)',
        });
      }
    }
  }

  return list;
}

export const MASSIVE_SENTENCE_BANK: BilingualSentenceEntry[] = buildProceduralSentenceBank();

export const SENTENCE_CATEGORIES: Array<BilingualSentenceEntry['category'] | 'All'> = [
  'All',
  'Daily Life',
  'School & Study',
  'Present Tenses',
  'Past Tenses',
  'Future Tenses',
  'Modals & Advice',
  'Questions & Negatives',
  'Conditionals & Complex',
  'Voice & Narration',
  'Proverbs & Conversation',
];

/**
 * Converts any BilingualSentenceEntry into a TranslationQuestion for the Arena, Games, or Daily Test.
 */
export function sentenceToTranslationQuestion(
  entry: BilingualSentenceEntry,
  direction: LanguageDirection
): TranslationQuestion {
  const isSdToEn = direction === 'sd-to-en';
  const prompt = isSdToEn ? entry.sd : entry.en;
  const acceptedAnswers = isSdToEn
    ? entry.acceptedEn || [entry.en]
    : entry.acceptedSd || [entry.sd];
  const pointsByLevel: Record<number, number> = {
    1: 15,
    2: 18,
    3: 20,
    4: 22,
    5: 23,
    6: 24,
    7: 25,
  };

  return {
    id: `${entry.id}-${direction}`,
    level: entry.level,
    direction,
    prompt,
    acceptedAnswers,
    topic: entry.topic,
    hintEn: `Tense/Structure: ${entry.tenseForm} (${entry.category}). Tap any word for its meaning.`,
    hintSd: `بناوت: ${entry.tenseForm} — ڪنهن به لفظ جي معنيٰ لاءِ لفظ تي ٽيپ ڪريو.`,
    explanationEn: `${entry.tenseForm}: "${entry.en}"`,
    explanationSd: `${entry.sd} — (${entry.topic})`,
    points: pointsByLevel[entry.level] || 20,
  };
}

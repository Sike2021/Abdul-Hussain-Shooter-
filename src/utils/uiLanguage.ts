export type UILanguageMode = 'bilingual' | 'sd' | 'en';

export interface BilingualUiEntry {
  en: string;
  sd: string;
}

export const APP_BRAND_NAME = "Sike's Grammar";
export const APP_BRAND_NAME_SD = "سائيڪس گرامر (Sike's Grammar)";

export const UI_LABELS = {
  appName: { en: "Sike's Grammar", sd: "سائيڪس گرامر" },
  appSubtitle: {
    en: 'Bilingual English & Sindhi Learning Game',
    sd: 'انگريزي ۽ سنڌي گرامر سکڻ جي راند',
  },
  ownerCredit: {
    en: 'Owned by Sikandar Ali (Sike Ali)',
    sd: 'مالڪ: سڪندر علي (سائيڪ علي)',
  },
  languageModeLabel: { en: 'App Language', sd: 'ايپ جي ٻولي' },
  modeBilingual: { en: 'EN + سنڌي', sd: 'ٻئي (EN + سنڌي)' },
  modeSindhi: { en: 'سنڌي', sd: 'مڪمل سنڌي' },
  modeEnglish: { en: 'English', sd: 'انگريزي' },

  // Navigation items
  navDashboard: { en: 'Dashboard', sd: 'گهر (Dashboard)' },
  navLessons: { en: 'Grammar Lessons', sd: 'گرامر جا سبق' },
  navTextbook: { en: 'Textbook Lesson', sd: 'درسي ڪتاب جو سبق' },
  navWordHelper: { en: 'Word Helper', sd: 'لفظن جو مددگار' },
  navArena: { en: 'Translation Arena', sd: 'ترجمي جو ميدان' },
  navGames: { en: 'Grammar Games', sd: 'گرامر جون رانديون' },
  navWordBank: { en: 'Word Bank', sd: 'لفظن جو ذخيرو' },
  navMistakes: { en: 'Mistake Notebook', sd: 'غلطين جي ڪاپي' },
  navDailyTest: { en: 'Daily Test', sd: 'روزانو ٽيسٽ' },
  navProgress: { en: 'Student Progress', sd: 'شاگرد جي ترقي' },
  navAbout: { en: 'About', sd: 'تعارف' },

  // Header & Mobile Nav short labels
  shortLessons: { en: 'Lessons', sd: 'سبق' },
  shortTextbook: { en: 'Textbook', sd: 'درسي سبق' },
  shortArena: { en: 'Translation Arena', sd: 'ترجمو' },
  shortGames: { en: 'Grammar Games', sd: 'رانديون' },
  shortWordHelper: { en: 'Word Helper', sd: 'لفظ مددگار' },
  mobileHome: { en: 'Home', sd: 'گهر' },
  mobileTranslate: { en: 'Translate', sd: 'ترجمو' },
  mobileMore: { en: 'More', sd: 'وڌيڪ' },
  allSections: { en: 'All Sections', sd: 'سڀ حصا' },

  // Common Buttons & Status
  streakLabel: { en: 'Streak', sd: 'لڳاتار' },
  inARow: { en: 'in a row', sd: 'لڳاتار صحيح' },
  pointsUnit: { en: 'pts', sd: 'نمبر' },
  installApp: { en: 'Install App', sd: 'ايپ انسٽال ڪريو' },

  // Dashboard Hero & Quick Play
  heroKicker: {
    en: 'English + سنڌي · 12 Grammar Modules · Offline PWA Ready',
    sd: 'انگريزي + سنڌي · ۱۲ گرامر ماڊيول · آف لائين تيار',
  },
  heroTitle: {
    en: 'Understand English Grammar Through Clear Sindhi & Playful Practice',
    sd: 'سادي سنڌيءَ ۾ انگريزي گرامر سمجهو ۽ راندين سان سکو',
  },
  heroDesc: {
    en: 'Learn when and why every tense, modal, voice, and narration rule works. Tap any word in any sentence for instant Sindhi meanings, and master 70/30 two-way translation.',
    sd: 'هر زمان، مددگار فعل، وائيس ۽ نريشن جو قاعدو سمجهو. ڪنهن به لفظ تي ٽيپ ڪري سنڌي معنيٰ ڏسو ۽ 70/30 ترجمي ۾ ماهر بڻجو.',
  },
  startLessonsBtn: { en: 'Start Grammar Lessons', sd: 'گرامر جا سبق شروع ڪريو' },
  continueLessonsBtn: { en: 'Continue Grammar Lessons', sd: 'سبق جاري رکو' },
  textbookBtn: { en: 'Textbook Lesson (TTS)', sd: 'درسي سبق (آواز سان)' },
  arenaBtn: { en: 'Translation Arena (70/30)', sd: 'ترجمي جو ميدان (70/30)' },

  qpMixedTitle: { en: 'Different Translations Test', sd: 'مختلف ترجمن جو ٽيسٽ' },
  qpMixedSub: { en: 'Mixed topics & tenses', sd: 'گڏيل موضوع ۽ زمان' },
  qpDailyTitle: { en: 'Daily Test + Teacher Picture', sd: 'روزانو ٽيسٽ + استاد لاءِ تصوير' },
  qpDailySub: { en: 'Save card for teacher', sd: 'استاد کي ڏيکارڻ لاءِ محفوظ ڪريو' },
  qpReaderTitle: { en: 'Sindhi Word-Meaning Reader', sd: 'سنڌي لفظي معنيٰ ريڊر' },
  qpReaderSub: { en: 'Offline Sindhi translator', sd: 'آف لائين سنڌي مترجم' },
  qpGamesTitle: { en: 'Grammar Arcade Games', sd: 'گرامر آرڪيڊ رانديون' },
  qpGamesSub: { en: 'Tap, build & earn XP', sd: 'ٽيپ ڪريو، جملو ٺاهيو ۽ نمبر کٽيو' },

  kpiRank: { en: 'Current Rank', sd: 'موجوده درجو' },
  kpiPoints: { en: 'Total Points & Streak', sd: 'ڪل نمبر ۽ تسلسل' },
  kpiLessons: { en: 'Lessons Completed', sd: 'مڪمل ٿيل سبق' },
  kpiAccuracy: { en: 'Translation Accuracy', sd: 'ترجمي جي درستگي' },

  tryWordHelper: {
    en: 'Interactive Word Helper · Tap Any Word Below',
    sd: 'لفظن جو مددگار · هيٺ ڪنهن به لفظ تي ٽيپ ڪريو',
  },
  openWordHelperLab: { en: 'Open Word Helper Lab', sd: 'لفظ مددگار کوليو' },
  practiceToolsTitle: { en: 'Practice Modes & Learning Tools', sd: 'مشق ۽ سکيا جا ذريعا' },
  offlineReadyNote: {
    en: 'All 12 modules & 7 games work offline',
    sd: 'سڀ ۱۲ ماڊيول ۽ ۷ رانديون آف لائين هلن ٿيون',
  },
  cardGamesTitle: { en: 'Grammar Games', sd: 'گرامر جون رانديون' },
  cardGamesDesc: {
    en: 'Choose Answer, Sentence Builder, Find Mistake, Make Your Own Sentence, Identify Tense, and Voice/Narration.',
    sd: 'صحيح جواب چونڊيو، جملو جوڙيو، غلطي ڳوليو، پنهنجو جملو ٺاهيو، ۽ زمان سڃاڻو.',
  },
  cardDailyTitle: { en: 'Daily Test', sd: 'روزانو ٽيسٽ' },
  cardDailyDesc: {
    en: 'Take a 10-question 70/30 test or pick Tenses, Helping Verbs, Modals, Narration, Voice, or Mixed Grammar.',
    sd: '۱۰ سوالن جو ۷۰/۳۰ ٽيسٽ ڏيو ۽ استاد کي ڏيکارڻ لاءِ رپورٽ ڪارڊ محفوظ ڪريو.',
  },
  cardMistakesTitle: { en: 'Mistake Notebook', sd: 'غلطين جي ڪاپي' },
  cardMistakesDesc: {
    en: 'Review clear English & Sindhi corrections and retry only the questions you missed.',
    sd: 'انگريزي ۽ سنڌيءَ ۾ صحيح جواب ڏسو ۽ صرف غلط ٿيل سوال ٻيهر حل ڪريو.',
  },

  // Textbook Lesson UI
  tbTitle: {
    en: 'Textbook Lesson Reader & Complete Sindhi Translator',
    sd: 'درسي ڪتاب ريڊر ۽ مڪمل سنڌي مترجم',
  },
  tbSubtitle: {
    en: 'Paste any English lesson below for complete Sindhi sentence translation, word-by-word meanings, offline English TTS pronunciation, reading rules, and memory recall.',
    sd: 'هيٺ پنهنجو انگريزي سبق پيسٽ ڪريو ته جيئن مڪمل سنڌي ترجمو، لفظ به لفظ معنيٰ، آف لائين انگريزي تلفظ (TTS)، پڙهڻ جا قاعدا، ۽ ياد ڪرڻ جا سوال ملن.',
  },
  tbAnalyzeBtn: { en: 'Translate & Analyze Lesson', sd: 'سبق جو ترجمو ۽ تجزيو ڪريو' },
  tbSaveBtn: { en: 'Save Lesson Offline', sd: 'سبق آف لائين محفوظ ڪريو' },
  tbListenWhole: { en: 'Listen Whole Lesson (TTS)', sd: 'پورو سبق ٻڌو (TTS)' },
  tbStopAudio: { en: 'Stop Reading', sd: 'آواز بند ڪريو' },
  tbFullTranslationTitle: {
    en: 'Complete Sindhi Translation (Suggested Offline Translation)',
    sd: 'مڪمل سنڌي ترجمو (آف لائين تجويز ڪيل ترجمو)',
  },
  tbTabMeanings: { en: 'Word Meanings & TTS', sd: 'لفظي معنيٰ ۽ آواز' },
  tbTabReading: { en: 'How & Why to Read', sd: 'ڪيئن ۽ ڇو پڙهجي' },
  tbTabMemory: { en: 'Remember Without Mistakes', sd: 'غلطيءَ کانسواءِ ياد رکو' },
} as const;

export type UiLabelKey = keyof typeof UI_LABELS;

export function tUi(key: UiLabelKey, mode: UILanguageMode): string {
  const entry = UI_LABELS[key];
  if (mode === 'sd') return entry.sd;
  return entry.en;
}

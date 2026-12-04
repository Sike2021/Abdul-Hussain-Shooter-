import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookmarkPlus,
  BookOpenCheck,
  Brain,
  CheckCircle2,
  Compass,
  Eye,
  EyeOff,
  Languages,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { MistakeRecord, SavedTextbookLesson, TextbookResumeState } from '../../types/grammar';
import {
  isSpeechSupported,
  speakSentencesQueue,
  speakWordOffline,
  stopSpeech,
} from '../../utils/offlinePronunciation';
import { CustomDictEntry } from '../../utils/offlineSentenceTranslator';
import {
  analyzeTextbookLesson,
  SAMPLE_TEXTBOOK_LESSONS,
} from '../../utils/textbookAnalyzer';
import { tUi, UILanguageMode } from '../../utils/uiLanguage';

interface TextbookLessonViewProps {
  savedLessons: SavedTextbookLesson[];
  customDictionary?: Record<string, CustomDictEntry>;
  savedSession?: TextbookResumeState;
  onUpdateResume?: (session: TextbookResumeState) => void;
  uiLanguage: UILanguageMode;
  onSaveLesson: (title: string, text: string) => void;
  onDeleteLesson: (id: string) => void;
  onAward: (params: { points: number; isCorrect: boolean; topic: string }) => void;
  onRecordMistake: (m: Omit<MistakeRecord, 'id' | 'dateISO' | 'resolved'>) => void;
  onTapWord: (word: string, sentence: string, lang: 'en' | 'sd') => void;
  activeToken?: string | null;
}

type StudyLens = 'meanings' | 'reading' | 'memory';

export const TextbookLessonView: React.FC<TextbookLessonViewProps> = ({
  savedLessons,
  customDictionary,
  savedSession,
  onUpdateResume,
  uiLanguage,
  onSaveLesson,
  onDeleteLesson,
  onAward,
  onRecordMistake,
  onTapWord,
  activeToken,
}) => {
  const isSd = uiLanguage === 'sd';
  const [lessonTitle, setLessonTitle] = useState(
    savedSession?.lessonTitle ?? SAMPLE_TEXTBOOK_LESSONS[0].title
  );
  const [lessonInput, setLessonInput] = useState(
    savedSession?.lessonInput ?? SAMPLE_TEXTBOOK_LESSONS[0].text
  );
  const [analyzedText, setAnalyzedText] = useState(
    savedSession?.analyzedText ?? SAMPLE_TEXTBOOK_LESSONS[0].text
  );
  const [studyLens, setStudyLens] = useState<StudyLens>(savedSession?.studyLens ?? 'meanings');
  const [showFullTranslation, setShowFullTranslation] = useState<boolean>(true);

  useEffect(() => {
    onUpdateResume?.({
      lessonTitle,
      lessonInput,
      analyzedText,
      studyLens,
    });
  }, [lessonTitle, lessonInput, analyzedText, studyLens, onUpdateResume]);

  // Offline Web Speech TTS controls
  const [speechRate, setSpeechRate] = useState<0.75 | 1.0>(0.75);
  const [speakOnWordTap, setSpeakOnWordTap] = useState<boolean>(true);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [speakingSentenceIdx, setSpeakingSentenceIdx] = useState<number | null>(null);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);
  const cancelSpeechRef = useRef<(() => void) | null>(null);

  // Memory Recall Quiz state
  const [recallChoices, setRecallChoices] = useState<Record<string, string>>({});
  const [recallChecked, setRecallChecked] = useState<Record<string, boolean>>({});
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const speechAvailable = isSpeechSupported();

  const analysis = useMemo(
    () => analyzeTextbookLesson(analyzedText, customDictionary),
    [analyzedText, customDictionary]
  );

  useEffect(() => {
    return () => {
      cancelSpeechRef.current?.();
      stopSpeech();
    };
  }, []);

  const handleStopAudio = () => {
    cancelSpeechRef.current?.();
    cancelSpeechRef.current = null;
    stopSpeech();
    setIsSpeaking(false);
    setSpeakingSentenceIdx(null);
  };

  const handleAnalyze = () => {
    if (!lessonInput.trim()) return;
    handleStopAudio();
    setAnalyzedText(lessonInput.trim());
    setRecallChoices({});
    setRecallChecked({});
  };

  const handleLoadSample = (title: string, text: string) => {
    handleStopAudio();
    setLessonTitle(title);
    setLessonInput(text);
    setAnalyzedText(text);
    setRecallChoices({});
    setRecallChecked({});
  };

  const handleSaveCurrent = () => {
    if (!lessonInput.trim()) return;
    onSaveLesson(lessonTitle, lessonInput);
    setSavedBanner('Lesson saved offline for anytime revision.');
    setTimeout(() => setSavedBanner(null), 3000);
  };

  const handleSpeakPassage = (startIdx = 0) => {
    if (!speechAvailable) {
      setSpeechNotice('Device speech voice unavailable here. Use the phonetic and Sindhi pronunciation guides shown on each word card.');
      return;
    }
    setSpeechNotice(null);
    handleStopAudio();
    setIsSpeaking(true);
    const sentences = analysis.sentences.map((s) => s.text);
    cancelSpeechRef.current = speakSentencesQueue(sentences, startIdx, speechRate, {
      onSentenceStart: (idx) => {
        setSpeakingSentenceIdx(idx);
      },
      onEnd: () => {
        setIsSpeaking(false);
        setSpeakingSentenceIdx(null);
      },
      onError: () => {
        setIsSpeaking(false);
        setSpeakingSentenceIdx(null);
        setSpeechNotice('Audio playback stopped or unavailable on this browser. Phonetic & Sindhi pronunciation guides remain ready.');
      },
    });
  };

  const handleWordAction = (word: string, cleaned: string, sentence: string) => {
    if (speakOnWordTap && cleaned && /^[a-zA-Z'-]+$/.test(cleaned)) {
      speakWordOffline(cleaned, speechRate);
    }
    if (cleaned) {
      onTapWord(cleaned || word, sentence, 'en');
    }
  };

  const handleAnswerRecall = (qId: string, option: string) => {
    if (recallChecked[qId]) return;
    setRecallChoices((prev) => ({ ...prev, [qId]: option }));
  };

  const handleCheckRecallQuiz = () => {
    const nextChecked: Record<string, boolean> = {};
    for (const q of analysis.recallQuestions) {
      const chosen = recallChoices[q.id];
      if (!chosen) continue;
      nextChecked[q.id] = true;

      if (!recallChecked[q.id]) {
        const isCorrect = chosen.toLowerCase() === q.answer.toLowerCase();
        onAward({
          points: isCorrect ? 10 : 0,
          isCorrect,
          topic: 'Textbook Lesson Recall',
        });
        if (!isCorrect) {
          onRecordMistake({
            source: 'lesson',
            topic: `Textbook Recall · ${lessonTitle || 'Pasted Lesson'}`,
            questionPrompt: q.sentenceWithBlank,
            studentAnswer: chosen,
            correctAnswer: q.answer,
            explanationEn: `In your lesson, the missing word is "${q.answer}" (${q.posHint}).`,
            explanationSd: `توهان جي سبق موجب صحيح لفظ "${q.answer}" (${q.sindhiHint}) آهي.`,
            sessionLabel: 'Textbook Lesson',
          });
        }
      }
    }
    setRecallChecked((prev) => ({ ...prev, ...nextChecked }));
  };

  const allRecallAnswered =
    analysis.recallQuestions.length > 0 &&
    analysis.recallQuestions.every((q) => Boolean(recallChoices[q.id]));
  const allRecallChecked =
    analysis.recallQuestions.length > 0 &&
    analysis.recallQuestions.every((q) => Boolean(recallChecked[q.id]));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div
        dir={isSd ? 'rtl' : 'ltr'}
        className={`flex flex-col md:flex-row md:items-end justify-between gap-3 ${
          isSd ? 'text-right font-sindhi' : ''
        }`}
      >
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#4E5673]">
            <span className="font-semibold text-[#4338CA]">
              {isSd ? '۱۰۰٪ آف لائين درسي ڪتاب استاد' : '100% Offline Textbook Coach'}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {isSd
                ? 'مڪمل سنڌي ترجمو · لفظي معنيٰ · انگريزي تلفظ (TTS) · ياداشت جا سوال'
                : 'Complete Sindhi Translation · Word Meanings · English TTS · Memory Recall'}
            </span>
          </div>
          <h1 className="mt-1.5 font-display text-2xl md:text-3xl font-bold text-[#14182B] [text-wrap:balance]">
            {tUi('tbTitle', uiLanguage)}
          </h1>
          <p className="mt-1 text-sm text-[#4E5673]">{tUi('tbSubtitle', uiLanguage)}</p>
        </div>
      </div>

      {/* Zone 1: Paste Lesson + Sample Quick Loaders + Saved Chapters */}
      <section className="rounded-2xl border border-[#DFE4F0] bg-white p-5 md:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <label htmlFor="textbook-title" className="text-xs font-semibold text-[#4E5673]">
            Lesson Title &amp; Textbook Passage (Paste Here)
          </label>
          <div className="flex flex-wrap items-center gap-1.5">
            {SAMPLE_TEXTBOOK_LESSONS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => handleLoadSample(sample.title, sample.text)}
                className="min-h-[36px] rounded-lg border border-[#DFE4F0] bg-[#F8F9FC] px-3 py-1 text-xs font-semibold text-[#4338CA] hover:bg-[#EEF1F8] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Load: {sample.title}
              </button>
            ))}
          </div>
        </div>

        <input
          id="textbook-title"
          type="text"
          value={lessonTitle}
          onChange={(e) => setLessonTitle(e.target.value)}
          placeholder="Lesson title (e.g., Chapter 3: The Honest Woodcutter)"
          className="w-full min-h-[44px] rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-4 py-2 text-sm font-semibold text-[#14182B] focus:outline-none focus:border-[#4338CA]"
        />

        <textarea
          id="textbook-paste"
          rows={4}
          dir="ltr"
          lang="en"
          value={lessonInput}
          onChange={(e) => setLessonInput(e.target.value)}
          placeholder="Paste your English textbook paragraph or lesson here..."
          className="w-full rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] p-4 text-base text-[#14182B] leading-relaxed focus:outline-none focus:border-[#4338CA]"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[#4E5673] tabular-nums">
            {analysis.sentenceCount} sentences · {analysis.wordCount} words · {analysis.knownCoveragePct}% offline Sindhi coverage
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSaveCurrent}
              disabled={!lessonInput.trim()}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-4 py-2 text-xs font-semibold text-[#14182B] hover:bg-[#EEF1F8] disabled:opacity-45 whitespace-nowrap shrink-0 cursor-pointer ${
                isSd ? 'font-sindhi' : ''
              }`}
            >
              <BookmarkPlus className="h-4 w-4 text-[#4338CA]" />
              <span>{tUi('tbSaveBtn', uiLanguage)}</span>
            </button>

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={!lessonInput.trim()}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#4338CA] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3730A3] active:scale-[0.98] disabled:opacity-45 whitespace-nowrap shrink-0 transition cursor-pointer ${
                isSd ? 'font-sindhi' : ''
              }`}
            >
              <Sparkles className="h-4 w-4" />
              <span>{tUi('tbAnalyzeBtn', uiLanguage)}</span>
            </button>
          </div>
        </div>

        {savedBanner && (
          <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] px-4 py-2.5 text-xs font-semibold text-[#065F46] flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#059669]" />
            <span>{savedBanner}</span>
          </div>
        )}

        {savedLessons.length > 0 && (
          <div className="pt-3 border-t border-[#EEF1F8] space-y-2">
            <div className="text-xs font-semibold text-[#4E5673]">
              Saved Offline Lessons ({savedLessons.length})
            </div>
            <div className="flex flex-wrap gap-2">
              {savedLessons.map((item) => (
                <div
                  key={item.id}
                  className="inline-flex items-center rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => handleLoadSample(item.title, item.text)}
                    className="min-h-[40px] px-3 py-1.5 text-xs font-semibold text-[#14182B] hover:bg-[#EEF1F8] truncate max-w-[200px] cursor-pointer"
                  >
                    {item.title}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteLesson(item.id)}
                    aria-label={`Delete ${item.title}`}
                    className="min-h-[40px] min-w-[36px] flex items-center justify-center text-[#4E5673] hover:text-[#F43F5E] hover:bg-[#FFF1F2] border-l border-[#DFE4F0] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Complete Sindhi Translation Panel */}
      <section className="rounded-2xl border border-[#C7D2FE] bg-white p-5 md:p-6 space-y-3">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <Languages className="h-5 w-5 text-[#4338CA]" />
            <h2 className={`font-display text-base md:text-lg font-bold text-[#14182B] ${isSd ? 'font-sindhi' : ''}`}>
              {tUi('tbFullTranslationTitle', uiLanguage)}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowFullTranslation((v) => !v)}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-3 py-1.5 text-xs font-semibold text-[#4338CA] hover:bg-[#EEF1F8] cursor-pointer ${
              isSd ? 'font-sindhi' : ''
            }`}
          >
            {showFullTranslation ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span>
              {showFullTranslation
                ? isSd
                  ? 'ترجمو لڪايو'
                  : 'Hide Full Translation'
                : isSd
                ? 'مڪمل ترجمو ڏيکاريو'
                : 'Show Full Translation'}
            </span>
          </button>
        </div>

        {showFullTranslation && (
          <div className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-4 space-y-2">
            <p
              dir="rtl"
              lang="sd"
              className="font-sindhi text-lg md:text-xl leading-loose text-[#14182B] text-right"
            >
              {analysis.fullSindhiTranslation}
            </p>
            <p className={`text-[11px] text-[#4E5673] ${isSd ? 'font-sindhi text-right' : ''}`}>
              {isSd
                ? 'تجويز ڪيل آف لائين سنڌي ترجمو — ڪنهن به لفظ جي خاص معنيٰ تبديل ڪرڻ لاءِ لفظ تي ٽيپ ڪري "Edit / Add Meaning" استعمال ڪريو.'
                : 'Suggested Offline Translation · Tap any word below to adjust or save a custom Sindhi meaning for your textbook.'}
            </p>
          </div>
        )}
      </section>

      {/* Audio & Pronunciation Control Bar */}
      <section className="rounded-2xl border border-[#DFE4F0] bg-white p-4 md:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {!isSpeaking ? (
            <button
              type="button"
              onClick={() => handleSpeakPassage(0)}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#059669] px-4 py-2 text-xs font-semibold text-white hover:bg-[#047857] whitespace-nowrap shrink-0 cursor-pointer ${
                isSd ? 'font-sindhi' : ''
              }`}
            >
              <Play className="h-4 w-4" />
              <span>{tUi('tbListenWhole', uiLanguage)}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStopAudio}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#F43F5E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#E11D48] whitespace-nowrap shrink-0 cursor-pointer ${
                isSd ? 'font-sindhi' : ''
              }`}
            >
              <Square className="h-4 w-4" />
              <span>{tUi('tbStopAudio', uiLanguage)}</span>
            </button>
          )}

          {/* Speed Switch */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EEF1F8]">
            <button
              type="button"
              onClick={() => setSpeechRate(0.75)}
              className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                speechRate === 0.75 ? 'bg-white text-[#4338CA] shadow-xs' : 'text-[#4E5673]'
              }`}
            >
              0.75x Slow
            </button>
            <button
              type="button"
              onClick={() => setSpeechRate(1.0)}
              className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                speechRate === 1.0 ? 'bg-white text-[#4338CA] shadow-xs' : 'text-[#4E5673]'
              }`}
            >
              1.0x Normal
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSpeakOnWordTap((v) => !v)}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              speakOnWordTap
                ? 'border-[#4338CA] bg-[#EEF1F8] text-[#4338CA]'
                : 'border-[#DFE4F0] bg-[#F8F9FC] text-[#4E5673]'
            }`}
          >
            {speakOnWordTap ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            <span>
              {isSd
                ? speakOnWordTap
                  ? 'ٽيپ تي آواز چالو'
                  : 'ٽيپ تي آواز بند'
                : speakOnWordTap
                ? 'Tap Word Speaks English (On)'
                : 'Tap Word Audio Off'}
            </span>
          </button>
        </div>

        {/* Study Lens Switch */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EEF1F8] overflow-x-auto">
          <button
            type="button"
            onClick={() => setStudyLens('meanings')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
              studyLens === 'meanings' ? 'bg-[#4338CA] text-white' : 'text-[#4E5673]'
            } ${isSd ? 'font-sindhi' : ''}`}
          >
            <BookOpenCheck className="h-4 w-4" />
            <span>{tUi('tbTabMeanings', uiLanguage)}</span>
          </button>
          <button
            type="button"
            onClick={() => setStudyLens('reading')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
              studyLens === 'reading' ? 'bg-[#4338CA] text-white' : 'text-[#4E5673]'
            } ${isSd ? 'font-sindhi' : ''}`}
          >
            <Compass className="h-4 w-4" />
            <span>{tUi('tbTabReading', uiLanguage)}</span>
          </button>
          <button
            type="button"
            onClick={() => setStudyLens('memory')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
              studyLens === 'memory' ? 'bg-[#4338CA] text-white' : 'text-[#4E5673]'
            } ${isSd ? 'font-sindhi' : ''}`}
          >
            <Brain className="h-4 w-4" />
            <span>{tUi('tbTabMemory', uiLanguage)}</span>
          </button>
        </div>
      </section>

      {speechNotice && (
        <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-xs text-[#92400E]">
          {speechNotice}
        </div>
      )}

      {/* LENS 1: Word-by-Word Meanings & Pronunciation Cards */}
      {studyLens === 'meanings' && (
        <section className="space-y-4">
          <div className="text-xs text-[#4E5673]">
            Tap any word card below to hear its English pronunciation offline, see its Sindhi sound &amp; meaning, and tap again for 4-stage deep grammar details.
          </div>

          {analysis.sentences.map((sent) => {
            const isActiveSentence = speakingSentenceIdx === sent.index;
            return (
              <article
                key={sent.index}
                className={`rounded-2xl border bg-white p-5 space-y-4 transition ${
                  isActiveSentence ? 'border-[#059669] bg-[#ECFDF5]/35' : 'border-[#DFE4F0]'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#EEF1F8]">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2 text-xs text-[#4E5673] tabular-nums">
                      <span className="font-semibold text-[#4338CA]">Sentence {sent.index + 1}</span>
                      <span aria-hidden="true">·</span>
                      <span>{sent.grammarLabel}</span>
                    </div>
                    <p className="text-base md:text-lg font-semibold text-[#14182B]">{sent.text}</p>
                    <p
                      dir="rtl"
                      lang="sd"
                      className="font-sindhi text-base md:text-lg font-medium text-[#4338CA] text-right bg-[#EEF1F8]/60 rounded-lg px-3 py-1.5"
                    >
                      {sent.completeSindhiTranslation}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSpeakPassage(sent.index)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-3.5 py-2 text-xs font-semibold text-[#4338CA] hover:bg-[#EEF1F8] self-start sm:self-center shrink-0 cursor-pointer"
                  >
                    <Volume2 className="h-4 w-4" />
                    <span>{isSd ? 'جملو ٻڌو' : 'Speak Sentence'}</span>
                  </button>
                </div>

                {/* Word-by-Word Cards with English Pronunciation + Sindhi Meaning */}
                <div className="flex flex-wrap gap-2.5">
                  {sent.words.map((w, wi) => {
                    if (w.pos === 'Punctuation') return null;
                    const selected = activeToken?.toLowerCase() === w.cleaned.toLowerCase();
                    return (
                      <button
                        key={wi}
                        type="button"
                        onClick={() => handleWordAction(w.original, w.cleaned, sent.text)}
                        className={`min-h-[76px] min-w-[96px] rounded-xl border px-3.5 py-2.5 text-center transition cursor-pointer flex flex-col items-center justify-center gap-1 ${
                          selected
                            ? 'border-[#4338CA] bg-[#EEF1F8]'
                            : w.isTricky
                            ? 'border-[#FDE68A] bg-[#FFFBEB]/60 hover:border-[#F59E0B]'
                            : 'border-[#DFE4F0] bg-[#F8F9FC] hover:border-[#4338CA]'
                        }`}
                      >
                        <span className="text-base font-bold text-[#14182B]">{w.original}</span>
                        <span
                          dir="rtl"
                          lang="sd"
                          className={`font-sindhi text-base font-semibold ${
                            w.found ? 'text-[#4338CA]' : 'text-[#4E5673]'
                          }`}
                        >
                          {w.sindhiMeaning}
                        </span>
                        <span className="text-[11px] text-[#4E5673]">
                          /{w.phonetic}/ · {w.pos}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* LENS 2: How & Why to Read This Lesson */}
      {studyLens === 'reading' && (
        <section className="space-y-4">
          <div className="rounded-2xl border border-[#DFE4F0] bg-white p-5 space-y-2">
            <h2 className="font-display text-lg font-bold text-[#14182B]">
              Reading Rhythm &amp; Grammar Map (Why &amp; How to Read)
            </h2>
            <p className="text-sm text-[#4E5673]">
              Notice the <strong className="font-mono text-[#4338CA]">/</strong> pause marks below. Read each group of words smoothly up to <strong className="font-mono text-[#4338CA]">/</strong>, take a half-second breath, and match the verb tense to the time of the lesson.
            </p>
            <p dir="rtl" lang="sd" className="font-sindhi text-base text-[#14182B] text-right">
              هيٺ ڏنل <span className="font-mono">/</span> نشانن وٽ ٿورو دم وٺي پڙهو، ۽ انگريزي جملي جي بناوت (فاعل → فعل → مفعول) کي سنڌي معنيٰ سان ملائي سمجهو.
            </p>
          </div>

          {analysis.sentences.map((sent) => (
            <article
              key={sent.index}
              className="rounded-2xl border border-[#DFE4F0] bg-white p-5 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#4338CA] tabular-nums">
                  Sentence {sent.index + 1} · {sent.grammarLabel}
                </span>
                <button
                  type="button"
                  onClick={() => handleSpeakPassage(sent.index)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-3 py-1.5 text-xs font-semibold text-[#4338CA] hover:bg-[#EEF1F8] self-start cursor-pointer"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>Listen &amp; Follow</span>
                </button>
              </div>

              <div className="rounded-xl bg-[#14182B] text-white p-4 font-medium text-base leading-relaxed">
                {sent.pauseMarkedText}
              </div>

              <div
                dir="rtl"
                lang="sd"
                className="rounded-xl bg-[#EEF1F8]/70 border border-[#C7D2FE] px-4 py-2.5 font-sindhi text-base font-medium text-[#14182B] text-right"
              >
                <span className="text-xs font-bold text-[#4338CA] ml-2">مڪمل سنڌي ترجمو:</span>
                {sent.completeSindhiTranslation}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] p-4 space-y-1.5">
                  <div className="text-xs font-bold text-[#4338CA]">Why It Is Written This Way</div>
                  <p className="text-sm text-[#14182B]">{sent.whyReadEn}</p>
                  <p dir="rtl" lang="sd" className="font-sindhi text-base text-[#4E5673] text-right">
                    {sent.whyReadSd}
                  </p>
                </div>

                <div className="rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] p-4 space-y-1.5">
                  <div className="text-xs font-bold text-[#059669]">How You Should Read It</div>
                  <p className="text-sm text-[#14182B]">{sent.howToReadEn}</p>
                  <p dir="rtl" lang="sd" className="font-sindhi text-base text-[#4E5673] text-right">
                    {sent.howToReadSd}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* LENS 3: Remember Easily Without Mistakes */}
      {studyLens === 'memory' && (
        <section className="space-y-6">
          {/* 4-Step Memory Method */}
          <div className="rounded-2xl border border-[#DFE4F0] bg-white p-5 md:p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-[#14182B]">
              4-Step Formula to Remember This Lesson Easily
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-4 space-y-1.5 text-sm text-[#14182B]">
                {analysis.memoryStepsEn.map((step, i) => (
                  <p key={i}>{step}</p>
                ))}
              </div>
              <div
                dir="rtl"
                lang="sd"
                className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-4 space-y-1.5 font-sindhi text-base text-[#14182B] text-right"
              >
                {analysis.memoryStepsSd.map((step, i) => (
                  <p key={i}>{step}</p>
                ))}
              </div>
            </div>
          </div>

          {/* Memory Chunks */}
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-[#14182B]">
              Easy Idea Chunks (Anchor Keywords)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {analysis.memoryChunks.map((chunk) => (
                <div
                  key={chunk.id}
                  className="rounded-2xl border border-[#DFE4F0] bg-white p-5 flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-[#4338CA]">{chunk.label}</div>
                    <p className="text-sm text-[#14182B] leading-relaxed">{chunk.summaryText}</p>
                  </div>
                  <div className="pt-3 border-t border-[#EEF1F8]">
                    <p
                      dir="rtl"
                      lang="sd"
                      className="font-sindhi text-sm font-semibold text-[#059669] text-right"
                    >
                      {chunk.sindhiClue}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Mistake Radar */}
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-[#14182B] flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-[#F43F5E]" />
              <span>Mistake Radar (Tricky Spellings &amp; Verbs in Your Lesson)</span>
            </h2>

            {analysis.mistakeAlerts.length === 0 ? (
              <div className="rounded-2xl border border-[#DFE4F0] bg-white p-5 text-sm text-[#4E5673]">
                No irregular verb or silent-letter traps detected in this short passage. Pay attention to capital letters at sentence starts and ending periods.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {analysis.mistakeAlerts.map((alert) => (
                  <div
                    key={alert.word}
                    className="rounded-2xl border border-[#FECDD3] bg-[#FFF1F2] p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="font-display text-base font-bold text-[#9F1239]">
                          {alert.word}
                        </span>
                        <span className="mx-2 text-xs text-[#BE123C]" aria-hidden="true">·</span>
                        <span className="text-xs font-semibold text-[#BE123C]">{alert.category}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakWordOffline(alert.word, speechRate)}
                        className="min-h-[36px] min-w-[36px] rounded-lg bg-white border border-[#FECDD3] flex items-center justify-center text-[#9F1239] hover:bg-[#FFE4E6] cursor-pointer"
                        aria-label={`Pronounce ${alert.word}`}
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-xs text-[#14182B]">{alert.warningEn}</p>
                    <p dir="rtl" lang="sd" className="font-sindhi text-sm text-[#4E5673] text-right">
                      {alert.warningSd}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Interactive Memory Recall Blank Quiz */}
          {analysis.recallQuestions.length > 0 && (
            <div className="rounded-2xl border border-[#DFE4F0] bg-white p-5 md:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#14182B]">
                    Memory Recall Quiz (Built From Your Lesson)
                  </h2>
                  <p className="text-xs text-[#4E5673]">
                    Fill the missing word from memory before exams (+10 pts each). Mistakes save to your Mistake Notebook.
                  </p>
                </div>
                {allRecallChecked && (
                  <button
                    type="button"
                    onClick={() => {
                      setRecallChoices({});
                      setRecallChecked({});
                    }}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-3.5 py-2 text-xs font-semibold text-[#4338CA] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Retry Recall</span>
                  </button>
                )}
              </div>

              <div className="space-y-3">
                {analysis.recallQuestions.map((q, qi) => {
                  const chosen = recallChoices[q.id];
                  const checked = recallChecked[q.id];
                  const isCorrect =
                    checked && chosen?.toLowerCase() === q.answer.toLowerCase();

                  return (
                    <div
                      key={q.id}
                      className="rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-[#4E5673]">
                        <span className="font-semibold text-[#4338CA] tabular-nums">
                          Blank {qi + 1} · {q.posHint}
                        </span>
                        <span dir="rtl" lang="sd" className="font-sindhi text-sm text-[#4338CA]">
                          اشارو: {q.sindhiHint}
                        </span>
                      </div>

                      <p className="text-base font-medium text-[#14182B]">{q.sentenceWithBlank}</p>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {q.options.map((opt) => {
                          const selected = chosen === opt;
                          let cls =
                            'border-[#DFE4F0] bg-white text-[#14182B] hover:border-[#4338CA]';
                          if (checked) {
                            if (opt.toLowerCase() === q.answer.toLowerCase()) {
                              cls = 'border-[#059669] bg-[#ECFDF5] text-[#065F46] font-bold';
                            } else if (selected) {
                              cls = 'border-[#F43F5E] bg-[#FFF1F2] text-[#9F1239]';
                            }
                          } else if (selected) {
                            cls = 'border-[#4338CA] bg-[#4338CA] text-white font-semibold';
                          }
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => handleAnswerRecall(q.id, opt)}
                              className={`min-h-[44px] rounded-xl border px-3 py-2 text-sm transition cursor-pointer ${cls}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      {checked && (
                        <div
                          className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                            isCorrect
                              ? 'bg-[#ECFDF5] text-[#065F46]'
                              : 'bg-[#FFF1F2] text-[#9F1239]'
                          }`}
                        >
                          {isCorrect
                            ? `Correct! "${q.answer}" (+10 pts)`
                            : `Answer: "${q.answer}" — saved to Mistake Notebook for revision.`}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {!allRecallChecked && (
                <button
                  type="button"
                  disabled={!allRecallAnswered}
                  onClick={handleCheckRecallQuiz}
                  className="min-h-[44px] rounded-xl bg-[#4338CA] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3730A3] disabled:opacity-45 cursor-pointer transition"
                >
                  Check Memory Recall
                </button>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
};

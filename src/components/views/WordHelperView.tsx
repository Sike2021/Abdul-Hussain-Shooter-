import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpenCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  FileDown,
  Search,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  MASSIVE_SENTENCE_BANK,
  SENTENCE_CATEGORIES,
} from '../../data/massiveSentenceBank';
import {
  isSpeechSupported,
  speakWordOffline,
} from '../../utils/offlinePronunciation';
import {
  CustomDictEntry,
  translateSentenceToSindhiOffline,
} from '../../utils/offlineSentenceTranslator';
import {
  exportOfflineSindhiModelFile,
  getOfflineModelMetadata,
  installOfflineSindhiModel,
} from '../../utils/offlineSindhiModel';
import { LearnedSentenceRecord, WordHelperResumeState } from '../../types/grammar';
import { UILanguageMode } from '../../utils/uiLanguage';
import { detectSentenceLanguage } from '../../utils/wordHelperLookup';
import { TappableSentence } from '../TappableSentence';

interface WordHelperViewProps {
  onTapWord: (word: string, sentence: string, lang: 'en' | 'sd') => void;
  activeToken?: string | null;
  customDictionary?: Record<string, CustomDictEntry>;
  learnedSentences?: LearnedSentenceRecord[];
  savedSession?: WordHelperResumeState;
  onUpdateResume?: (session: WordHelperResumeState) => void;
  uiLanguage?: UILanguageMode;
}

const PAGE_SIZE = 24;

export const WordHelperView: React.FC<WordHelperViewProps> = ({
  onTapWord,
  activeToken,
  customDictionary,
  learnedSentences = [],
  savedSession,
  onUpdateResume,
  uiLanguage = 'bilingual',
}) => {
  const isSd = uiLanguage === 'sd';
  const [customText, setCustomText] = useState(
    savedSession?.customText ?? 'Ali was riding a bicycle yesterday.'
  );
  const [searchQuery, setSearchQuery] = useState(savedSession?.searchQuery ?? '');
  const [selectedCategory, setSelectedCategory] = useState<string>(
    savedSession?.selectedCategory ?? 'All'
  );
  const [selectedLevel, setSelectedLevel] = useState<number>(savedSession?.selectedLevel ?? 0);
  const [page, setPage] = useState(savedSession?.page ?? 1);

  useEffect(() => {
    onUpdateResume?.({
      searchQuery,
      selectedCategory,
      selectedLevel,
      page,
      customText,
    });
  }, [searchQuery, selectedCategory, selectedLevel, page, customText, onUpdateResume]);

  const [modelStatus, setModelStatus] = useState(() => getOfflineModelMetadata());
  const [downloading, setDownloading] = useState(false);
  const [downloadPct, setDownloadPct] = useState(0);
  const speechAvailable = isSpeechSupported();

  const customLang = detectSentenceLanguage(customText);
  const fullSindhiSentence = useMemo(
    () =>
      customLang === 'sd' || !customText.trim()
        ? ''
        : translateSentenceToSindhiOffline(customText, customDictionary),
    [customText, customLang, customDictionary]
  );

  const mergedSentences = useMemo(() => {
    const onlineAsBank = learnedSentences.map((s) => ({
      id: s.id,
      en: s.en,
      sd: s.sd,
      category: 'Saved Online',
      topic: s.topic,
      tenseForm: `${s.topic} (Saved Online)`,
      level: s.level,
    }));
    return [...onlineAsBank, ...MASSIVE_SENTENCE_BANK];
  }, [learnedSentences]);

  const categories = useMemo(
    () =>
      learnedSentences.length > 0
        ? ['All', 'Saved Online', ...SENTENCE_CATEGORIES.filter((c) => c !== 'All')]
        : SENTENCE_CATEGORIES,
    [learnedSentences.length]
  );

  const filteredSentences = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return mergedSentences.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (selectedLevel > 0 && item.level !== selectedLevel) return false;
      if (!q) return true;
      return (
        item.en.toLowerCase().includes(q) ||
        item.sd.includes(searchQuery.trim()) ||
        item.topic.toLowerCase().includes(q) ||
        item.tenseForm.toLowerCase().includes(q)
      );
    });
  }, [mergedSentences, searchQuery, selectedCategory, selectedLevel]);

  const totalPages = Math.max(1, Math.ceil(filteredSentences.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedSentences = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredSentences.slice(start, start + PAGE_SIZE);
  }, [filteredSentences, safePage]);

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    setPage(1);
  };

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    setPage(1);
  };

  const handleLevelChange = (lvl: number) => {
    setSelectedLevel(lvl);
    setPage(1);
  };

  const handleDownloadModel = async () => {
    if (downloading) return;
    setDownloading(true);
    setDownloadPct(15);
    const updated = await installOfflineSindhiModel((pct) => setDownloadPct(pct));
    setModelStatus(updated);
    setDownloading(false);
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Offline Status */}
      <div
        dir={isSd ? 'rtl' : 'ltr'}
        className={`flex flex-col lg:flex-row lg:items-end justify-between gap-4 ${
          isSd ? 'text-right font-sindhi' : ''
        }`}
      >
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#14182B]">
            {isSd
              ? 'جملا ۽ لفظي معنائون (۳,۷۰۰+ جملن جو ذخيرو)'
              : 'Sentences & Word Meanings Library'}
          </h1>
          <p className="mt-1 text-sm text-[#4E5673]">
            {isSd
              ? `${MASSIVE_SENTENCE_BANK.length.toLocaleString()} انگريزي ۽ سنڌي جملا معنائن سان — ڪنهن به لفظ تي ٽيپ ڪري آواز ۽ تفصيل ڏسو.`
              : `Browse ${MASSIVE_SENTENCE_BANK.length.toLocaleString()}+ English & Sindhi sentences with word-by-word meanings, full translations, and audio.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDownloadModel}
            disabled={downloading}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
              modelStatus.downloaded
                ? 'bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]'
                : 'bg-[#4338CA] text-white hover:bg-[#3730A3]'
            }`}
          >
            {modelStatus.downloaded ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            <span className="tabular-nums">
              {downloading
                ? `Saving... ${downloadPct}%`
                : modelStatus.downloaded
                ? `Offline Pack Ready (${modelStatus.wordCount} words)`
                : `Save Offline Pack (${modelStatus.wordCount} words)`}
            </span>
          </button>

          <button
            type="button"
            onClick={exportOfflineSindhiModelFile}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#DFE4F0] bg-white px-3 py-2 text-xs font-semibold text-[#14182B] hover:bg-[#EEF1F8] cursor-pointer"
            title="Export offline word dictionary JSON"
          >
            <FileDown className="h-4 w-4 text-[#4338CA]" />
            <span>.JSON</span>
          </button>
        </div>
      </div>

      {/* Quick Instant Sentence Translator Sandbox */}
      <section className="rounded-2xl border border-[#DFE4F0] bg-white p-5 space-y-3">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <label htmlFor="helper-input" className="text-sm font-semibold text-[#14182B] flex items-center gap-2">
            <BookOpenCheck className="h-4 w-4 text-[#4338CA]" />
            <span>
              {isSd
                ? 'ڪنهن به جملي جي فوري معنيٰ چيڪ ڪريو:'
                : 'Quick Word & Sentence Meaning Checker'}
            </span>
          </label>
          {customLang === 'en' && speechAvailable && customText.trim() && (
            <button
              type="button"
              onClick={() => speakWordOffline(customText, 0.85)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#DFE4F0] bg-[#F8F9FC] px-3 py-1 text-xs font-semibold text-[#4338CA] hover:bg-[#EEF1F8] cursor-pointer"
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>Listen</span>
            </button>
          )}
        </div>

        <input
          id="helper-input"
          type="text"
          dir="auto"
          value={customText}
          onChange={(e) => setCustomText(e.target.value)}
          placeholder="Type or paste any English or Sindhi sentence to see every word's meaning..."
          className="w-full min-h-[46px] rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-4 py-2.5 text-base text-[#14182B] focus:outline-none focus:border-[#4338CA]"
        />

        {customText.trim() && (
          <div className="rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] p-4 space-y-3">
            <div>
              <div className="text-[11px] font-semibold text-[#4E5673] mb-1">
                Word-by-Word Meanings (Tap any word for details &amp; edit):
              </div>
              <TappableSentence
                text={customText}
                lang={customLang}
                onTapWord={onTapWord}
                activeToken={activeToken}
                showMeanings
                className="text-lg font-semibold text-[#14182B]"
              />
            </div>

            {fullSindhiSentence && (
              <div className="pt-2.5 border-t border-[#DFE4F0]">
                <div className="text-[11px] font-semibold text-[#4E5673] mb-0.5">
                  Full Suggested Sindhi Translation:
                </div>
                <p dir="rtl" lang="sd" className="font-sindhi text-lg font-semibold text-[#4338CA] text-right">
                  {fullSindhiSentence}
                </p>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Filter & Search Bar for 3,700+ Sentences */}
      <section className="rounded-2xl border border-[#DFE4F0] bg-white p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 text-[#4E5673] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search 3,700+ English or Sindhi sentences (e.g. write, علی, future)..."
              className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] text-sm focus:outline-none focus:border-[#4338CA]"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-[#4E5673]">Level:</span>
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EEF1F8] overflow-x-auto">
              {[0, 1, 2, 3, 4, 5, 6, 7].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => handleLevelChange(lvl)}
                  className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition ${
                    selectedLevel === lvl
                      ? 'bg-white text-[#4338CA] shadow-xs'
                      : 'text-[#4E5673] hover:text-[#14182B]'
                  }`}
                >
                  {lvl === 0 ? 'All' : `L${lvl}`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryChange(cat)}
              className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#4338CA] text-white border-[#4338CA]'
                  : 'bg-[#F8F9FC] text-[#4E5673] border-[#DFE4F0] hover:border-[#4338CA] hover:text-[#14182B]'
              }`}
            >
              {cat === 'Saved Online' ? `Saved Online (${learnedSentences.length})` : cat}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EEF1F8] text-xs text-[#4E5673] tabular-nums">
          <span className="font-medium flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
            Showing{' '}
            <strong className="text-[#14182B]">
              {filteredSentences.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–
              {Math.min(safePage * PAGE_SIZE, filteredSentences.length)}
            </strong>{' '}
            of <strong className="text-[#4338CA]">{filteredSentences.length.toLocaleString()}</strong>{' '}
            matching sentences
          </span>
          <span>Page {safePage} / {totalPages}</span>
        </div>
      </section>

      {/* Sentence Cards Grid */}
      {pagedSentences.length === 0 ? (
        <div className="rounded-2xl border border-[#DFE4F0] bg-white p-10 text-center space-y-2">
          <p className="font-display text-lg font-bold text-[#14182B]">No matching sentences found</p>
          <p className="text-sm text-[#4E5673]">
            Try clearing the search box or choosing &ldquo;All&rdquo; categories.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pagedSentences.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-[#DFE4F0] bg-white p-5 flex flex-col justify-between gap-3 hover:border-[#C7D2FE] transition"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs text-[#4E5673]">
                  <span className="font-semibold text-[#4338CA] truncate">
                    L{item.level} · {item.tenseForm}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {speechAvailable && (
                      <button
                        type="button"
                        onClick={() => speakWordOffline(item.en, 0.85)}
                        className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg border border-[#DFE4F0] bg-[#F8F9FC] text-[#4338CA] hover:bg-[#EEF1F8] cursor-pointer"
                        title="Listen English pronunciation"
                        aria-label={`Listen to "${item.en}"`}
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setCustomText(item.en)}
                      className="min-h-[34px] px-2.5 py-1 rounded-lg border border-[#DFE4F0] bg-[#F8F9FC] text-xs font-semibold text-[#4338CA] hover:bg-[#EEF1F8] cursor-pointer"
                    >
                      Inspect
                    </button>
                  </div>
                </div>

                <div>
                  <TappableSentence
                    text={item.en}
                    lang="en"
                    onTapWord={onTapWord}
                    activeToken={activeToken}
                    className="text-base font-semibold text-[#14182B]"
                  />
                </div>

                <div className="pt-2.5 border-t border-[#EEF1F8]">
                  <TappableSentence
                    text={item.sd}
                    lang="sd"
                    onTapWord={onTapWord}
                    activeToken={activeToken}
                    className="text-base text-[#14182B]"
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#DFE4F0] bg-white px-5 py-3">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => {
              setPage((p) => Math.max(1, p - 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-4 py-2 text-xs font-semibold text-[#14182B] hover:bg-[#EEF1F8] disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Previous</span>
          </button>

          <span className="text-xs font-mono font-semibold text-[#4E5673] tabular-nums">
            Page {safePage} of {totalPages}
          </span>

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => {
              setPage((p) => Math.min(totalPages, p + 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#4338CA] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3730A3] disabled:opacity-40 cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};

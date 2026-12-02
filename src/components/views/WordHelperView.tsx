import React, { useMemo, useState } from 'react';
import {
  BookOpenCheck,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  FileDown,
  MousePointerClick,
  Sparkles,
} from 'lucide-react';
import {
  CustomDictEntry,
  translateSentenceToSindhiOffline,
} from '../../utils/offlineSentenceTranslator';
import {
  exportOfflineSindhiModelFile,
  getOfflineModelMetadata,
  glossSentenceWordByWord,
  installOfflineSindhiModel,
} from '../../utils/offlineSindhiModel';
import { UILanguageMode } from '../../utils/uiLanguage';
import { TappableSentence } from '../TappableSentence';

interface WordHelperViewProps {
  onTapWord: (word: string, sentence: string, lang: 'en' | 'sd') => void;
  activeToken?: string | null;
  customDictionary?: Record<string, CustomDictEntry>;
  uiLanguage?: UILanguageMode;
}

const SAMPLE_SENTENCES: Array<{ label: string; en: string; sd: string }> = [
  {
    label: 'Past Continuous & Proper Noun',
    en: 'Ali was riding a bicycle.',
    sd: 'علي سائيڪل هلائي رهيو هو.',
  },
  {
    label: 'Present Perfect & Active Voice',
    en: 'She has finished the letter.',
    sd: 'هن خط مڪمل ڪري ورتو آهي.',
  },
  {
    label: 'Passive Voice & Modal',
    en: 'The work should be completed by Ali.',
    sd: 'ڪم علي طرفان مڪمل ڪيو وڃڻ گهرجي.',
  },
  {
    label: 'Indirect Speech & Universal Truth',
    en: 'The teacher told us that the sun rises in the east.',
    sd: 'استاد اسان کي ٻڌايو ته سج اوڀر کان اڀري ٿو.',
  },
];

export const WordHelperView: React.FC<WordHelperViewProps> = ({
  onTapWord,
  activeToken,
  customDictionary,
  uiLanguage = 'bilingual',
}) => {
  const isSd = uiLanguage === 'sd';
  const [customText, setCustomText] = useState('Ali was riding a bicycle yesterday.');
  const [readerMode, setReaderMode] = useState<'word-only' | 'tap-helper'>('word-only');
  const [showFullSentenceHint, setShowFullSentenceHint] = useState(false);

  const [modelStatus, setModelStatus] = useState(() => getOfflineModelMetadata());
  const [downloading, setDownloading] = useState(false);
  const [downloadPct, setDownloadPct] = useState(0);

  const wordGlosses = useMemo(
    () => glossSentenceWordByWord(customText, customDictionary),
    [customText, customDictionary]
  );
  const fullSindhiSentence = useMemo(
    () =>
      /[\u0600-\u06FF]/.test(customText)
        ? ''
        : translateSentenceToSindhiOffline(customText, customDictionary),
    [customText, customDictionary]
  );

  const handleDownloadModel = async () => {
    if (downloading) return;
    setDownloading(true);
    setDownloadPct(10);
    const updated = await installOfflineSindhiModel((pct) => setDownloadPct(pct));
    setModelStatus(updated);
    setDownloading(false);
  };

  return (
    <div className="space-y-6">
      <div dir={isSd ? 'rtl' : 'ltr'} className={isSd ? 'text-right font-sindhi' : ''}>
        <h1 className="font-display text-2xl md:text-3xl font-bold text-[#14182B]">
          {isSd
            ? 'آف لائين سنڌي مترجم ۽ لفظي معنيٰ ريڊر'
            : 'Offline Sindhi Translator & Word-Meaning Reader'}
        </h1>
        <p className="mt-1 text-sm text-[#4E5673]">
          {isSd
            ? 'پهرين هر لفظ جي الڳ سنڌي معنيٰ سمجهو ۽ ضرورت وقت مڪمل جملي جو سنڌي ترجمو ڏسو.'
            : 'Understand individual word meanings first, with optional complete Sindhi sentence translation and custom offline word saving.'}
        </p>
      </div>

      {/* Downloadable Offline Sindhi Translator Model Card */}
      <div className="rounded-2xl border border-[#DFE4F0] bg-white p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#4338CA]">
            {modelStatus.downloaded ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-[#059669]" />
                <span className="text-[#059669]">Offline Sindhi Translator Model Installed</span>
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                <span>Downloadable Offline Sindhi Model</span>
              </>
            )}
            <span className="text-[#4E5673]">·</span>
            <span className="text-[#4E5673] tabular-nums">
              {modelStatus.wordCount} Bilingual Words · ~{modelStatus.sizeKb} KB
            </span>
          </div>
          <p className="text-sm text-[#4E5673]">
            Cache the Sindhi word-meaning pack directly on your Android phone or Chrome browser so word-by-word lesson reading works without internet.
          </p>
          {downloading && (
            <div className="pt-1 max-w-xs">
              <div className="h-2 w-full rounded-full bg-[#EEF1F8] overflow-hidden">
                <div
                  className="h-full bg-[#4338CA] transition-all"
                  style={{ width: `${downloadPct}%` }}
                />
              </div>
              <span className="text-[11px] font-mono text-[#4338CA] tabular-nums">
                Caching offline dictionary... {downloadPct}%
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDownloadModel}
            disabled={downloading}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
              modelStatus.downloaded
                ? 'bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]'
                : 'bg-[#4338CA] text-white hover:bg-[#3730A3]'
            }`}
          >
            <Download className="h-4 w-4" />
            <span>
              {modelStatus.downloaded
                ? `Offline Pack Ready (${modelStatus.downloadedAt})`
                : 'Download Offline Sindhi Model'}
            </span>
          </button>

          <button
            type="button"
            onClick={exportOfflineSindhiModelFile}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-3.5 py-2 text-xs font-semibold text-[#14182B] hover:bg-[#EEF1F8] cursor-pointer"
            title="Save offline Sindhi lexicon JSON file to device"
          >
            <FileDown className="h-4 w-4 text-[#4338CA]" />
            <span>Save .JSON Pack</span>
          </button>
        </div>
      </div>

      {/* Mode Switch + Sentence Sandbox */}
      <div className="rounded-2xl border border-[#DFE4F0] bg-white p-5 md:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <label htmlFor="helper-input" className="text-sm font-semibold text-[#14182B]">
            Enter any English or Sindhi lesson sentence:
          </label>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EEF1F8] self-start">
            <button
              type="button"
              onClick={() => setReaderMode('word-only')}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                readerMode === 'word-only' ? 'bg-white text-[#4338CA] shadow-xs' : 'text-[#4E5673]'
              }`}
            >
              <BookOpenCheck className="h-3.5 w-3.5" />
              <span>Word-by-Word Reader</span>
            </button>
            <button
              type="button"
              onClick={() => setReaderMode('tap-helper')}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                readerMode === 'tap-helper' ? 'bg-white text-[#4338CA] shadow-xs' : 'text-[#4E5673]'
              }`}
            >
              <MousePointerClick className="h-3.5 w-3.5" />
              <span>Tap-Word Inspector</span>
            </button>
          </div>
        </div>

        <input
          id="helper-input"
          type="text"
          dir="auto"
          value={customText}
          onChange={(e) => setCustomText(e.target.value)}
          placeholder="Type a sentence like: Ali was riding a bicycle."
          className="w-full min-h-[48px] rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-4 py-2.5 text-base text-[#14182B] focus:outline-none focus:border-[#4338CA]"
        />

        {readerMode === 'word-only' ? (
          <div className="rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-semibold text-[#4338CA]">
                Word-Meaning Reading Method (Whole-sentence translation hidden — tap any card for deep grammar)
              </span>
              <button
                type="button"
                onClick={() => setShowFullSentenceHint((s) => !s)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#4E5673] hover:text-[#14182B] cursor-pointer"
              >
                {showFullSentenceHint ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                <span>
                  {showFullSentenceHint
                    ? isSd
                      ? 'مڪمل ترجمو لڪايو'
                      : 'Hide Full Translation & Tip'
                    : isSd
                    ? 'مڪمل سنڌي ترجمو ۽ طريقو ڏسو'
                    : 'Show Complete Sindhi Translation & Tip'}
                </span>
              </button>
            </div>

            {showFullSentenceHint && (
              <div className="bg-white rounded-lg p-3 border border-[#DFE4F0] space-y-1.5">
                {fullSindhiSentence && (
                  <p dir="rtl" lang="sd" className="font-sindhi text-base font-semibold text-[#4338CA] text-right">
                    {fullSindhiSentence}
                  </p>
                )}
                <p className="text-xs text-[#4E5673]">
                  Suggested Offline Translation · Read left-to-right in English, connect each word’s Sindhi meaning card below, and notice how Sindhi places the helping/action verb at the end.
                </p>
              </div>
            )}

            <div className="flex flex-wrap gap-2.5">
              {wordGlosses.map((wg, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => onTapWord(wg.cleaned, customText, wg.sourceLang)}
                  className="min-h-[68px] min-w-[82px] rounded-xl border border-[#DFE4F0] bg-white px-3 py-2 text-center hover:border-[#4338CA] active:scale-[0.98] transition cursor-pointer flex flex-col items-center justify-center gap-1"
                >
                  <span className="text-sm font-bold text-[#14182B]">{wg.original}</span>
                  <span
                    dir={wg.sourceLang === 'en' ? 'rtl' : 'ltr'}
                    lang={wg.sourceLang === 'en' ? 'sd' : 'en'}
                    className={`text-sm font-semibold ${
                      wg.found ? 'text-[#4338CA]' : 'text-[#4E5673]'
                    } ${wg.sourceLang === 'en' ? 'font-sindhi' : ''}`}
                  >
                    {wg.meaning}
                  </span>
                  <span className="text-[10px] text-[#4E5673]">{wg.pos}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-[#DFE4F0] bg-[#EEF1F8]/60 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#4338CA] mb-2">
              <MousePointerClick className="h-4 w-4" />
              <span>Tap any word below (repeated taps advance stages 1 → 4):</span>
            </div>
            {customText.trim() ? (
              <TappableSentence
                text={customText}
                onTapWord={onTapWord}
                activeToken={activeToken}
                className="text-lg md:text-xl font-medium text-[#14182B]"
              />
            ) : (
              <p className="text-sm text-[#4E5673]">Enter a sentence above to inspect its words.</p>
            )}
          </div>
        )}
      </div>

      {/* Curated Bilingual Sentences */}
      <div className="space-y-3">
        <h2 className="font-display text-lg font-bold text-[#14182B] flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#F59E0B]" />
          <span>Practice Reading Lesson Sentences (Word Meanings Only)</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SAMPLE_SENTENCES.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-[#DFE4F0] bg-white p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#4338CA]">{item.label}</span>
                <button
                  type="button"
                  onClick={() => {
                    setCustomText(item.en);
                    setReaderMode('word-only');
                  }}
                  className="text-xs font-semibold text-[#4338CA] hover:underline cursor-pointer"
                >
                  Read Word-by-Word
                </button>
              </div>
              <div>
                <TappableSentence
                  text={item.en}
                  lang="en"
                  onTapWord={onTapWord}
                  activeToken={activeToken}
                  className="text-base font-medium text-[#14182B]"
                />
              </div>
              <div className="pt-2 border-t border-[#EEF1F8]">
                <TappableSentence
                  text={item.sd}
                  lang="sd"
                  onTapWord={onTapWord}
                  activeToken={activeToken}
                  className="text-base text-[#4E5673]"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  Edit3,
  Layers,
  Loader2,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { ActiveWordSelection, WordBankEntry } from '../types/grammar';
import {
  getEnglishPronunciationGuide,
  isSpeechSupported,
  speakWordOffline,
} from '../utils/offlinePronunciation';
import { lookupWordOnline } from '../utils/tutorApi';
import { UILanguageMode } from '../utils/uiLanguage';

interface WordHelperDrawerProps {
  selection: ActiveWordSelection | null;
  onClose: () => void;
  onSetStage: (stage: 1 | 2 | 3 | 4) => void;
  onSaveWord: (entry: Omit<WordBankEntry, 'id' | 'learned' | 'addedAt'>) => void;
  onSaveCustomMeaning?: (word: string, sindhiMeaning: string, pos?: string) => void;
  onCaptureOnlineWord?: (payload: {
    words: Array<{ word: string; sd: string; pos?: string; exampleEn?: string; exampleSd?: string }>;
    sentences: Array<{ en: string; sd: string; topic?: string; level?: number }>;
  }) => void;
  savedWords: WordBankEntry[];
  uiLanguage?: UILanguageMode;
}

export const WordHelperDrawer: React.FC<WordHelperDrawerProps> = ({
  selection,
  onClose,
  onSaveWord,
  onSaveCustomMeaning,
  onCaptureOnlineWord,
  savedWords,
  uiLanguage = 'bilingual',
}) => {
  const isOnline = useOnlineStatus();
  const [viewPhrase, setViewPhrase] = useState(false);
  const [activeTab, setActiveTab] = useState<'meaning' | 'examples'>('meaning');
  const [editingMeaning, setEditingMeaning] = useState(false);
  const [customSdInput, setCustomSdInput] = useState('');
  const [customSavedNotice, setCustomSavedNotice] = useState(false);
  const [onlineLoading, setOnlineLoading] = useState(false);
  const [onlineError, setOnlineError] = useState<string | null>(null);

  useEffect(() => {
    setEditingMeaning(false);
    setCustomSavedNotice(false);
    setOnlineLoading(false);
    setOnlineError(null);
    setViewPhrase(false);
    setActiveTab('meaning');
    if (selection) {
      const val = selection.entry.sindhiMain;
      setCustomSdInput(
        val.includes('معنيٰ شامل ڪريو') || val.includes('سياق موجب') ? '' : val
      );
    }
  }, [selection?.token, selection?.sentence]);

  if (!selection) return null;

  const isSd = uiLanguage === 'sd';
  const activeData =
    viewPhrase && selection.phraseEntry ? selection.phraseEntry : selection.entry;
  const isWordSindhi = /[\u0600-\u06FF]/.test(activeData.word);
  const isAlreadySaved = savedWords.some(
    (w) => w.word.toLowerCase() === activeData.word.toLowerCase()
  );
  const pronGuide = !isWordSindhi ? getEnglishPronunciationGuide(activeData.word) : null;
  const speechAvailable = isSpeechSupported();

  const handleSave = () => {
    const firstEx = activeData.examples[0] || { en: selection.sentence, sd: '' };
    onSaveWord({
      word: activeData.word,
      sindhiMeaning: activeData.sindhiMain,
      alternativeMeanings: activeData.sindhiAlternatives,
      partOfSpeech: activeData.partOfSpeech,
      verbForms: activeData.verbForms,
      exampleEn: firstEx.en,
      exampleSd: firstEx.sd,
      isPhrase: Boolean(activeData.isPhrase),
    });
  };

  const handleSaveCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSaveCustomMeaning || !customSdInput.trim()) return;
    onSaveCustomMeaning(activeData.word, customSdInput.trim(), activeData.partOfSpeech);
    setEditingMeaning(false);
    setCustomSavedNotice(true);
    setTimeout(() => setCustomSavedNotice(false), 2600);
  };

  const handleOnlineContextLookup = async () => {
    if (!selection || onlineLoading) return;
    setOnlineLoading(true);
    setOnlineError(null);
    try {
      const res = await lookupWordOnline({
        word: activeData.word,
        sentence: selection.sentence,
        lang: selection.sentenceLang,
      });
      if (onSaveCustomMeaning && res.sd) {
        onSaveCustomMeaning(activeData.word, res.sd, res.pos || activeData.partOfSpeech);
      }
      if (onCaptureOnlineWord) {
        onCaptureOnlineWord({
          words: [
            {
              word: res.word || activeData.word,
              sd: res.sd,
              pos: res.pos,
              exampleEn: res.examples?.[0]?.en,
              exampleSd: res.examples?.[0]?.sd,
            },
          ],
          sentences: (res.examples || []).map((ex) => ({
            en: ex.en,
            sd: ex.sd,
            topic: 'Word Context',
            level: 3,
          })),
        });
      }
      setCustomSavedNotice(true);
      setTimeout(() => setCustomSavedNotice(false), 3000);
    } catch (err) {
      setOnlineError(err instanceof Error ? err.message : 'Online lookup unavailable right now.');
    } finally {
      setOnlineLoading(false);
    }
  };

  return (
    <aside
      aria-label="Word Meaning & Grammar"
      className="fixed inset-x-0 bottom-0 md:inset-auto md:right-6 md:bottom-6 z-50 md:w-[440px] max-h-[84vh] flex flex-col rounded-t-3xl md:rounded-2xl border border-[#DFE4F0] bg-white shadow-2xl overflow-hidden"
    >
      {/* Mobile grab handle */}
      <div className="md:hidden w-10 h-1.5 bg-[#DFE4F0] rounded-full mx-auto mt-2.5 shrink-0" />

      {/* Header */}
      <div className="flex items-start justify-between gap-3 px-5 pt-3.5 pb-3 border-b border-[#DFE4F0] bg-[#F8F9FC]">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap text-xs">
            <span className="font-semibold text-[#4338CA]">{activeData.partOfSpeech}</span>
            {activeData.isProperNoun && (
              <>
                <span className="text-[#4E5673]">·</span>
                <span className="font-medium text-[#D97706]">
                  {isSd ? 'ذاتي نالو' : 'Proper Name'}
                </span>
              </>
            )}
          </div>

          <div className="mt-1 flex items-center gap-2.5 flex-wrap">
            <h3
              dir={isWordSindhi ? 'rtl' : 'ltr'}
              className={`text-2xl font-bold text-[#14182B] ${
                isWordSindhi ? 'font-sindhi' : 'font-display'
              }`}
            >
              {activeData.word}
            </h3>

            {!isWordSindhi && speechAvailable && (
              <button
                type="button"
                onClick={() => speakWordOffline(activeData.word, 0.85)}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#DFE4F0] bg-white px-2.5 py-1 text-xs font-semibold text-[#4338CA] hover:bg-[#EEF1F8] cursor-pointer"
                title="Listen pronunciation"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>{isSd ? 'آواز' : 'Listen'}</span>
              </button>
            )}
          </div>

          {pronGuide && (
            <p className="mt-0.5 text-xs text-[#4E5673]">
              <span className="font-mono text-[#059669]">/{pronGuide.phonetic}/</span>
              <span className="mx-1.5">·</span>
              <span dir="rtl" lang="sd" className="font-sindhi text-sm">
                {pronGuide.sindhiPronunciation}
              </span>
              {pronGuide.tip && (
                <span className="ml-1.5 text-[#D97706]">({pronGuide.tip})</span>
              )}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#4E5673] hover:bg-[#EEF1F8] transition shrink-0 cursor-pointer"
          aria-label="Close Word Helper"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Phrase toggle when sentence contains a multi-word grammar phrase */}
      {selection.phraseEntry && (
        <div className="flex items-center gap-2 px-5 py-2 bg-[#EEF1F8]/70 border-b border-[#DFE4F0]">
          <Layers className="h-4 w-4 text-[#4338CA] shrink-0" />
          <span className="text-xs text-[#4E5673]">{isSd ? 'ڏسو:' : 'Inspect:'}</span>
          <button
            type="button"
            onClick={() => setViewPhrase(false)}
            className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition cursor-pointer ${
              !viewPhrase
                ? 'bg-[#4338CA] text-white'
                : 'bg-white text-[#4E5673] border border-[#DFE4F0]'
            }`}
          >
            {selection.entry.word}
          </button>
          <button
            type="button"
            onClick={() => setViewPhrase(true)}
            className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition cursor-pointer ${
              viewPhrase
                ? 'bg-[#4338CA] text-white'
                : 'bg-white text-[#4E5673] border border-[#DFE4F0]'
            }`}
          >
            Phrase: “{selection.phraseEntry.word}”
          </button>
        </div>
      )}

      {/* Simple 2-Tab Bar */}
      <div className="grid grid-cols-2 gap-1 px-5 py-2 bg-white border-b border-[#DFE4F0]">
        <button
          type="button"
          onClick={() => setActiveTab('meaning')}
          className={`min-h-[38px] rounded-lg text-xs font-semibold transition cursor-pointer ${
            activeTab === 'meaning'
              ? 'bg-[#4338CA] text-white'
              : 'bg-[#F8F9FC] text-[#4E5673] hover:bg-[#EEF1F8]'
          } ${isSd ? 'font-sindhi' : ''}`}
        >
          {isSd ? 'معنيٰ ۽ وضاحت' : 'Meaning & Grammar'}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('examples')}
          className={`min-h-[38px] rounded-lg text-xs font-semibold transition cursor-pointer ${
            activeTab === 'examples'
              ? 'bg-[#4338CA] text-white'
              : 'bg-[#F8F9FC] text-[#4E5673] hover:bg-[#EEF1F8]'
          } ${isSd ? 'font-sindhi' : ''}`}
        >
          {isSd ? 'مثال ۽ شڪليون' : 'Examples & Forms'}
        </button>
      </div>

      {/* Content */}
      <div className="p-5 space-y-4 overflow-y-auto text-sm">
        {activeTab === 'meaning' ? (
          <>
            {/* Primary Meaning Card */}
            <div className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className={`text-xs font-semibold text-[#4E5673] ${isSd ? 'font-sindhi' : ''}`}>
                  {activeData.englishEquivalent
                    ? isSd
                      ? 'انگريزي معنيٰ'
                      : 'English Meaning'
                    : isSd
                    ? 'سنڌي معنيٰ'
                    : 'Sindhi Meaning'}
                </span>
                {onSaveCustomMeaning && !activeData.englishEquivalent && !viewPhrase && (
                  <button
                    type="button"
                    onClick={() => setEditingMeaning((v) => !v)}
                    className={`inline-flex items-center gap-1 text-xs font-semibold text-[#4338CA] hover:underline cursor-pointer ${
                      isSd ? 'font-sindhi' : ''
                    }`}
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>{isSd ? 'تبديل ڪريو' : 'Edit Meaning'}</span>
                  </button>
                )}
              </div>

              <p
                dir={activeData.englishEquivalent ? 'ltr' : 'rtl'}
                lang={activeData.englishEquivalent ? 'en' : 'sd'}
                className={`text-xl font-bold text-[#14182B] ${
                  activeData.englishEquivalent ? '' : 'font-sindhi text-right'
                }`}
              >
                {activeData.englishEquivalent || activeData.sindhiMain}
              </p>

              {activeData.sindhiAlternatives.length > 0 && (
                <p
                  dir="rtl"
                  lang="sd"
                  className="font-sindhi text-sm text-[#4E5673] text-right pt-1 border-t border-[#DFE4F0]"
                >
                  متبادل: {activeData.sindhiAlternatives.join(' · ')}
                </p>
              )}

              {customSavedNotice && (
                <p className="text-xs font-semibold text-[#059669]">
                  {isSd
                    ? 'آف لائين معنيٰ محفوظ ٿي وئي!'
                    : 'Custom Sindhi meaning saved offline!'}
                </p>
              )}

              {editingMeaning && (
                <form onSubmit={handleSaveCustom} className="pt-2 border-t border-[#DFE4F0] space-y-2">
                  <input
                    type="text"
                    dir="rtl"
                    lang="sd"
                    value={customSdInput}
                    onChange={(e) => setCustomSdInput(e.target.value)}
                    placeholder="سنڌي معنيٰ لکو..."
                    className="w-full min-h-[40px] rounded-lg border border-[#DFE4F0] bg-white px-3 py-1.5 font-sindhi text-base text-right focus:outline-none focus:border-[#4338CA]"
                  />
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingMeaning(false)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#4E5673] hover:bg-[#EEF1F8] cursor-pointer"
                    >
                      {isSd ? 'رد ڪريو' : 'Cancel'}
                    </button>
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-lg bg-[#4338CA] text-white text-xs font-semibold hover:bg-[#3730A3] cursor-pointer"
                    >
                      {isSd ? 'محفوظ ڪريو' : 'Save'}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Role & Grammar Note */}
            <div className="space-y-2 rounded-xl border border-[#DFE4F0] p-4 bg-white">
              <p className="text-[#14182B] leading-relaxed">{activeData.englishExplanation}</p>
              <p className="text-xs text-[#4E5673] pt-2 border-t border-[#EEF1F8]">
                <strong>{isSd ? 'جملي ۾ ڪردار:' : 'Role:'}</strong> {activeData.contextualRole}
              </p>
              {activeData.dialectOrGenderNote && (
                <p className="text-xs text-[#92400E] bg-[#FFFBEB] border border-[#FDE68A] rounded-lg p-2.5">
                  {activeData.dialectOrGenderNote}
                </p>
              )}
              <p className="text-xs text-[#4E5673]">{activeData.grammarNotes}</p>

              {isOnline && onSaveCustomMeaning && !viewPhrase && (
                <div className="pt-2 border-t border-[#EEF1F8] space-y-1.5">
                  <button
                    type="button"
                    disabled={onlineLoading}
                    onClick={handleOnlineContextLookup}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#C7D2FE] bg-[#EEF1F8] px-3 py-1.5 text-xs font-semibold text-[#4338CA] hover:bg-[#E0E7FF] disabled:opacity-60 cursor-pointer"
                  >
                    {onlineLoading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {onlineLoading
                        ? 'Checking & saving offline...'
                        : isSd
                        ? 'آن لائين تفصيلي معنيٰ وٺو (۽ محفوظ ڪريو)'
                        : 'Get Deeper Context Online & Save Offline'}
                    </span>
                  </button>
                  {onlineError && <p className="text-[11px] text-[#F43F5E]">{onlineError}</p>}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="space-y-3">
            {activeData.verbForms && (
              <div className="grid grid-cols-5 gap-1.5 text-center font-mono text-xs bg-[#F8F9FC] p-2.5 rounded-xl border border-[#DFE4F0]">
                {(['v1', 'v2', 'v3', 'v4', 'v5'] as const).map((vf) => (
                  <div key={vf}>
                    <div className="text-[10px] uppercase text-[#4E5673]">{vf}</div>
                    <div className="font-semibold text-[#14182B]">{activeData.verbForms![vf]}</div>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-2">
              {activeData.examples.map((ex, i) => (
                <div key={i} className="rounded-xl bg-[#F8F9FC] p-3 border border-[#DFE4F0] space-y-1">
                  <p className="text-sm font-medium text-[#14182B]">{ex.en}</p>
                  {ex.sd && (
                    <p dir="rtl" lang="sd" className="font-sindhi text-base text-[#4338CA] text-right">
                      {ex.sd}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {activeData.collocations && activeData.collocations.length > 0 && (
              <p className="text-xs text-[#4E5673] bg-[#F8F9FC] rounded-lg p-2.5 border border-[#DFE4F0]">
                <strong>Common phrases:</strong> {activeData.collocations.join(' · ')}
              </p>
            )}

            {activeData.commonMistakes && activeData.commonMistakes.length > 0 && (
              <div className="rounded-xl bg-[#FFF1F2] border border-[#FECDD3] p-3 text-xs text-[#9F1239]">
                <strong>Watch out:</strong> {activeData.commonMistakes.join(' ')}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Action */}
      <div className="flex items-center justify-between gap-2 px-5 py-3 border-t border-[#DFE4F0] bg-[#F8F9FC]">
        <button
          type="button"
          onClick={handleSave}
          disabled={isAlreadySaved}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
            isAlreadySaved
              ? 'bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]'
              : 'bg-white text-[#14182B] border border-[#DFE4F0] hover:bg-[#EEF1F8]'
          } ${isSd ? 'font-sindhi' : ''}`}
        >
          {isAlreadySaved ? (
            <>
              <Check className="h-4 w-4" />
              <span>{isSd ? 'ذخيري ۾ محفوظ آهي' : 'Saved to Word Bank'}</span>
            </>
          ) : (
            <>
              <BookmarkPlus className="h-4 w-4 text-[#4338CA]" />
              <span>{isSd ? 'لفظ محفوظ ڪريو' : 'Save to Word Bank'}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onClose}
          className={`min-h-[44px] rounded-xl bg-[#4338CA] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3730A3] cursor-pointer ${
            isSd ? 'font-sindhi' : ''
          }`}
        >
          {isSd ? 'بند ڪريو' : 'Done'}
        </button>
      </div>
    </aside>
  );
};

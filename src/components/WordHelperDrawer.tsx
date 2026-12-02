import React, { useEffect, useState } from 'react';
import { BookmarkPlus, Check, ChevronRight, Edit3, Layers, Sparkles, X } from 'lucide-react';
import { ActiveWordSelection, WordBankEntry } from '../types/grammar';
import { UILanguageMode } from '../utils/uiLanguage';

interface WordHelperDrawerProps {
  selection: ActiveWordSelection | null;
  onClose: () => void;
  onSetStage: (stage: 1 | 2 | 3 | 4) => void;
  onSaveWord: (entry: Omit<WordBankEntry, 'id' | 'learned' | 'addedAt'>) => void;
  onSaveCustomMeaning?: (word: string, sindhiMeaning: string, pos?: string) => void;
  savedWords: WordBankEntry[];
  uiLanguage?: UILanguageMode;
}

export const WordHelperDrawer: React.FC<WordHelperDrawerProps> = ({
  selection,
  onClose,
  onSetStage,
  onSaveWord,
  onSaveCustomMeaning,
  savedWords,
  uiLanguage = 'bilingual',
}) => {
  const [viewPhrase, setViewPhrase] = useState(false);
  const [editingMeaning, setEditingMeaning] = useState(false);
  const [customSdInput, setCustomSdInput] = useState('');
  const [customSavedNotice, setCustomSavedNotice] = useState(false);

  useEffect(() => {
    setEditingMeaning(false);
    setCustomSavedNotice(false);
    setViewPhrase(false);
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
  const isAlreadySaved = savedWords.some(
    (w) => w.word.toLowerCase() === activeData.word.toLowerCase()
  );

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

  return (
    <aside
      aria-label="Interactive Word Helper"
      className="fixed inset-x-0 bottom-0 md:inset-auto md:right-6 md:bottom-6 z-50 md:w-[440px] max-h-[82vh] flex flex-col rounded-t-3xl md:rounded-2xl border border-[#DFE4F0] bg-white shadow-2xl overflow-hidden"
    >
      {/* Mobile grab handle */}
      <div className="md:hidden w-10 h-1.5 bg-[#DFE4F0] rounded-full mx-auto mt-2.5 shrink-0" />

      {/* Header */}
      <div className="flex items-start justify-between gap-3 px-5 pt-3 pb-3 border-b border-[#DFE4F0] bg-[#F8F9FC]">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-xs font-semibold text-[#4338CA] ${isSd ? 'font-sindhi' : ''}`}>
              {isSd ? 'لفظن جو مددگار' : 'Word Helper'}
            </span>
            <span className="text-xs text-[#4E5673]">·</span>
            <span className={`text-xs text-[#4E5673] tabular-nums ${isSd ? 'font-sindhi' : ''}`}>
              {isSd ? `مرحلو ${selection.stage} / 4` : `Tap Stage ${selection.stage} of 4`}
            </span>
          </div>
          <div className="mt-1 flex items-baseline gap-2.5 flex-wrap">
            <h3
              dir={/[\u0600-\u06FF]/.test(activeData.word) ? 'rtl' : 'ltr'}
              className={`text-xl font-bold text-[#14182B] ${
                /[\u0600-\u06FF]/.test(activeData.word) ? 'font-sindhi' : 'font-display'
              }`}
            >
              {activeData.word}
            </h3>
            {activeData.isProperNoun && (
              <span className="text-xs font-medium text-[#D97706]">
                {isSd ? 'ذاتي نالو' : 'Proper Name'}
              </span>
            )}
          </div>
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
        <div className="flex items-center gap-2 px-5 py-2.5 bg-[#EEF1F8]/70 border-b border-[#DFE4F0]">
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
            {isSd ? 'لفظ:' : 'Word:'} {selection.entry.word}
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
            {isSd ? 'فقرو:' : 'Phrase:'} “{selection.phraseEntry.word}”
          </button>
        </div>
      )}

      {/* Stage selector tabs */}
      <div className="grid grid-cols-4 gap-1 px-5 py-2 bg-white border-b border-[#DFE4F0]">
        {([1, 2, 3, 4] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => onSetStage(st)}
            className={`min-h-[36px] rounded-lg text-xs font-semibold transition cursor-pointer ${
              selection.stage === st
                ? 'bg-[#4338CA] text-white'
                : selection.stage > st
                ? 'bg-[#EEF1F8] text-[#4338CA]'
                : 'bg-[#F8F9FC] text-[#4E5673] hover:bg-[#EEF1F8]'
            } ${isSd ? 'font-sindhi' : ''}`}
          >
            {st === 1 && (isSd ? '۱. معنيٰ' : '1. Meaning')}
            {st === 2 && (isSd ? '۲. گرامر' : '2. Grammar')}
            {st === 3 && (isSd ? '۳. متبادل' : '3. Variants')}
            {st === 4 && (isSd ? '۴. تفصيل' : '4. Deep Dive')}
          </button>
        ))}
      </div>

      {/* Scrollable Staged Content */}
      <div className="p-5 space-y-4 overflow-y-auto text-sm">
        {/* Stage 1: Main meaning + Custom Offline Sindhi Meaning Editor */}
        <div className="rounded-xl bg-[#F8F9FC] border border-[#DFE4F0] p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className={`text-xs font-semibold text-[#4E5673] ${isSd ? 'font-sindhi' : ''}`}>
              {activeData.englishEquivalent
                ? isSd
                  ? 'انگريزي معنيٰ'
                  : 'English Equivalent'
                : isSd
                ? 'سنڌي معنيٰ'
                : 'Sindhi Meaning'}
            </div>
            {onSaveCustomMeaning && !activeData.englishEquivalent && !viewPhrase && (
              <button
                type="button"
                onClick={() => setEditingMeaning((v) => !v)}
                className={`inline-flex items-center gap-1 text-xs font-semibold text-[#4338CA] hover:underline cursor-pointer ${isSd ? 'font-sindhi' : ''}`}
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>{isSd ? 'معنيٰ تبديل / شامل ڪريو' : 'Edit / Add Meaning'}</span>
              </button>
            )}
          </div>
          <p
            dir={activeData.englishEquivalent ? 'ltr' : 'rtl'}
            lang={activeData.englishEquivalent ? 'en' : 'sd'}
            className={`text-lg font-bold text-[#14182B] ${
              activeData.englishEquivalent ? '' : 'font-sindhi text-right'
            }`}
          >
            {activeData.englishEquivalent || activeData.sindhiMain}
          </p>
          {activeData.englishEquivalent && (
            <p dir="rtl" className="text-sm text-[#4E5673] font-sindhi text-right">
              {activeData.word}
            </p>
          )}

          {customSavedNotice && (
            <p className="text-xs font-semibold text-[#059669]">
              {isSd
                ? 'آف لائين سنڌي معنيٰ محفوظ ٿي وئي! هاڻي هر سبق ۾ نظر ايندي.'
                : 'Saved offline! Next tap or lesson scan will show your custom Sindhi meaning.'}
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
                placeholder="سنڌي معنيٰ لکو (مثال: علم، محنت)"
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
                  {isSd ? 'آف لائين محفوظ ڪريو' : 'Save Offline Meaning'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Stage 2: English explanation, Part of Speech, Contextual Role */}
        {selection.stage >= 2 && (
          <div className="space-y-2 rounded-xl border border-[#DFE4F0] p-3.5 bg-white">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#4338CA]">{activeData.partOfSpeech}</span>
              <span className="text-[#4E5673]">{isSd ? 'هن جملي ۾' : 'In this sentence'}</span>
            </div>
            <p className="text-[#14182B] leading-relaxed">{activeData.englishExplanation}</p>
            <p className="text-xs text-[#4E5673] pt-1 border-t border-[#EEF1F8]">
              <strong>{isSd ? 'ڪردار:' : 'Role:'}</strong> {activeData.contextualRole}
            </p>
          </div>
        )}

        {/* Stage 3: Alternative meanings, dialect/gender, grammar rules */}
        {selection.stage >= 3 && (
          <div className="space-y-2 rounded-xl border border-[#DFE4F0] p-3.5 bg-white">
            <div className={`text-xs font-semibold text-[#F43F5E] ${isSd ? 'font-sindhi' : ''}`}>
              {isSd ? 'متبادل معنائون ۽ گرامر جا قاعدا' : 'Alternatives & Grammar Rules'}
            </div>
            {activeData.sindhiAlternatives.length > 0 && (
              <div dir="rtl" lang="sd" className="font-sindhi text-base text-[#14182B] text-right">
                {activeData.sindhiAlternatives.join(' · ')}
              </div>
            )}
            {activeData.dialectOrGenderNote && (
              <p className="text-xs text-[#4E5673] bg-[#FFFBEB] border border-[#FDE68A] rounded-lg p-2.5">
                {activeData.dialectOrGenderNote}
              </p>
            )}
            <p className="text-xs text-[#14182B] leading-relaxed">{activeData.grammarNotes}</p>
          </div>
        )}

        {/* Stage 4: Examples, Verb Forms, Collocations, Common Mistakes */}
        {selection.stage >= 4 && (
          <div className="space-y-3 rounded-xl border border-[#DFE4F0] p-3.5 bg-white">
            <div className={`text-xs font-semibold text-[#4338CA] ${isSd ? 'font-sindhi' : ''}`}>
              {isSd ? 'مثال، فعل جون شڪليون ۽ غلطيون' : 'Examples, Verb Forms & Common Mistakes'}
            </div>

            {activeData.verbForms && (
              <div className="grid grid-cols-5 gap-1.5 text-center font-mono text-xs bg-[#F8F9FC] p-2 rounded-lg border border-[#DFE4F0]">
                <div>
                  <div className="text-[10px] text-[#4E5673]">V1</div>
                  <div className="font-semibold">{activeData.verbForms.v1}</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#4E5673]">V2</div>
                  <div className="font-semibold">{activeData.verbForms.v2}</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#4E5673]">V3</div>
                  <div className="font-semibold">{activeData.verbForms.v3}</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#4E5673]">V4</div>
                  <div className="font-semibold">{activeData.verbForms.v4}</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#4E5673]">V5</div>
                  <div className="font-semibold">{activeData.verbForms.v5}</div>
                </div>
              </div>
            )}

            <div className="space-y-2">
              {activeData.examples.map((ex, i) => (
                <div key={i} className="rounded-lg bg-[#F8F9FC] p-2.5 border border-[#EEF1F8]">
                  <p className="text-xs font-medium text-[#14182B]">{ex.en}</p>
                  {ex.sd && (
                    <p dir="rtl" lang="sd" className="font-sindhi text-sm text-[#4E5673] text-right mt-0.5">
                      {ex.sd}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {activeData.collocations && activeData.collocations.length > 0 && (
              <p className="text-xs text-[#4E5673]">
                <strong>Common phrases:</strong> {activeData.collocations.join(' · ')}
              </p>
            )}

            {activeData.commonMistakes && activeData.commonMistakes.length > 0 && (
              <div className="rounded-lg bg-[#FFF1F2] border border-[#FECDD3] p-2.5 text-xs text-[#9F1239]">
                <strong>Watch out:</strong> {activeData.commonMistakes.join(' ')}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="flex items-center justify-between gap-2 px-5 py-3 border-t border-[#DFE4F0] bg-[#F8F9FC]">
        <button
          type="button"
          onClick={handleSave}
          disabled={isAlreadySaved}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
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
              <span>{isSd ? 'لفظ محفوظ ڪريو' : 'Save Word'}</span>
            </>
          )}
        </button>

        {selection.stage < 4 ? (
          <button
            type="button"
            onClick={() => onSetStage((selection.stage + 1) as 1 | 2 | 3 | 4)}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#4338CA] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3730A3] active:scale-[0.98] transition cursor-pointer ${isSd ? 'font-sindhi' : ''}`}
          >
            <span>
              {isSd ? `وڌيڪ تفصيل (${selection.stage + 1}/4)` : `More Details (Tap ${selection.stage + 1}/4)`}
            </span>
            <ChevronRight className="h-4 w-4" />
          </button>
        ) : (
          <span className={`inline-flex items-center gap-1 text-xs font-semibold text-[#059669] ${isSd ? 'font-sindhi' : ''}`}>
            <Sparkles className="h-4 w-4" />
            <span>{isSd ? 'مڪمل تفصيل ڏيکاريل آهي' : 'Full breakdown shown'}</span>
          </span>
        )}
      </div>
    </aside>
  );
};

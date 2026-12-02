import React, { useMemo, useState } from 'react';
import {
  BookMarked,
  BookmarkPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Layers,
  Plus,
  RotateCw,
  Search,
  Trash2,
  Volume2,
} from 'lucide-react';
import { OFFLINE_SINDHI_LEXICON } from '../../data/offlineSindhiLexicon';
import { CustomSindhiWordEntry, WordBankEntry } from '../../types/grammar';
import { isSpeechSupported, speakWordOffline } from '../../utils/offlinePronunciation';

interface WordBankViewProps {
  words: WordBankEntry[];
  customDictionary?: Record<string, CustomSindhiWordEntry>;
  onAddWord: (entry: Omit<WordBankEntry, 'id' | 'learned' | 'addedAt'>) => void;
  onToggleLearned: (id: string) => void;
  onRemoveWord: (id: string) => void;
  onAward: (params: { points: number; isCorrect: boolean; topic: string }) => void;
}

const DICT_PAGE_SIZE = 30;

export const WordBankView: React.FC<WordBankViewProps> = ({
  words,
  customDictionary = {},
  onAddWord,
  onToggleLearned,
  onRemoveWord,
  onAward,
}) => {
  const [mode, setMode] = useState<'dictionary' | 'list' | 'flashcards' | 'quiz'>('dictionary');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'learning' | 'learned'>('all');
  const [dictPosFilter, setDictPosFilter] = useState<string>('All');
  const [dictPage, setDictPage] = useState(1);
  const [showAddForm, setShowAddForm] = useState(false);

  // Add form fields
  const [newWord, setNewWord] = useState('');
  const [newSd, setNewSd] = useState('');
  const [newAlts, setNewAlts] = useState('');
  const [newPos, setNewPos] = useState('Verb');
  const [newExEn, setNewExEn] = useState('');
  const [newExSd, setNewExSd] = useState('');
  const [isPhrase, setIsPhrase] = useState(false);

  // Flashcards state
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Quiz state
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizPicked, setQuizPicked] = useState<number | null>(null);

  const speechAvailable = isSpeechSupported();

  const allDictionaryEntries = useMemo(() => {
    const merged: Record<string, { sd: string; pos: string; alt?: string }> = {
      ...OFFLINE_SINDHI_LEXICON,
      ...customDictionary,
    };
    return Object.entries(merged).map(([word, info]) => ({
      word,
      sd: info.sd,
      pos: info.pos,
      alt: info.alt,
    }));
  }, [customDictionary]);

  const filteredDictionary = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allDictionaryEntries.filter((entry) => {
      if (dictPosFilter !== 'All' && !entry.pos.toLowerCase().includes(dictPosFilter.toLowerCase())) {
        return false;
      }
      if (!q) return true;
      return (
        entry.word.toLowerCase().includes(q) ||
        entry.sd.includes(search.trim()) ||
        (entry.alt && entry.alt.includes(search.trim())) ||
        entry.pos.toLowerCase().includes(q)
      );
    });
  }, [allDictionaryEntries, search, dictPosFilter]);

  const dictTotalPages = Math.max(1, Math.ceil(filteredDictionary.length / DICT_PAGE_SIZE));
  const safeDictPage = Math.min(dictPage, dictTotalPages);
  const pagedDictionary = useMemo(() => {
    const start = (safeDictPage - 1) * DICT_PAGE_SIZE;
    return filteredDictionary.slice(start, start + DICT_PAGE_SIZE);
  }, [filteredDictionary, safeDictPage]);

  const filteredWords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return words.filter((w) => {
      if (filter === 'learned' && !w.learned) return false;
      if (filter === 'learning' && w.learned) return false;
      if (!q) return true;
      return (
        w.word.toLowerCase().includes(q) ||
        w.sindhiMeaning.includes(q) ||
        w.partOfSpeech.toLowerCase().includes(q)
      );
    });
  }, [words, search, filter]);

  const handleSaveNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord.trim() || !newSd.trim()) return;
    onAddWord({
      word: newWord.trim(),
      sindhiMeaning: newSd.trim(),
      alternativeMeanings: newAlts
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      partOfSpeech: newPos,
      exampleEn: newExEn.trim() || `Practice using "${newWord.trim()}" in a sentence.`,
      exampleSd: newExSd.trim(),
      isPhrase,
    });
    setNewWord('');
    setNewSd('');
    setNewAlts('');
    setNewExEn('');
    setNewExSd('');
    setShowAddForm(false);
  };

  const quizQuestion = useMemo(() => {
    if (words.length < 2) return null;
    const target = words[quizIdx % words.length];
    const distractors = words
      .filter((w) => w.id !== target.id)
      .slice(0, 3)
      .map((w) => w.sindhiMeaning);
    const options = [target.sindhiMeaning, ...distractors].sort((a, b) => a.localeCompare(b));
    return {
      target,
      options,
      correctIdx: options.indexOf(target.sindhiMeaning),
    };
  }, [words, quizIdx]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#14182B]">
            Dictionary &amp; Personal Word Bank
          </h1>
          <p className="mt-1 text-sm text-[#4E5673]">
            Browse {allDictionaryEntries.length.toLocaleString()}+ English–Sindhi words with audio, save words to your list, or practice flashcards and quizzes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#EEF1F8] border border-[#DFE4F0] self-start">
          {([
            ['dictionary', `Dictionary (${allDictionaryEntries.length})`],
            ['list', `Saved (${words.length})`],
            ['flashcards', 'Flashcards'],
            ['quiz', 'Vocab Quiz'],
          ] as const).map(([m, label]) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setFlipped(false);
                setQuizPicked(null);
              }}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                mode === m ? 'bg-white text-[#4338CA] shadow-xs' : 'text-[#4E5673]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* BUILT-IN BILINGUAL DICTIONARY */}
      {mode === 'dictionary' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#DFE4F0] bg-white p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="h-4 w-4 text-[#4E5673] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setDictPage(1);
                  }}
                  placeholder="Search English or Sindhi meaning..."
                  className="w-full min-h-[44px] pl-9 pr-3 rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] text-sm focus:outline-none focus:border-[#4338CA]"
                />
              </div>

              <span className="text-xs font-medium text-[#4E5673] tabular-nums">
                {filteredDictionary.length.toLocaleString()} words matching
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {['All', 'Verb', 'Noun', 'Adjective', 'Adverb', 'Modal', 'Preposition', 'Pronoun'].map((pos) => (
                <button
                  key={pos}
                  type="button"
                  onClick={() => {
                    setDictPosFilter(pos);
                    setDictPage(1);
                  }}
                  className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                    dictPosFilter === pos
                      ? 'bg-[#4338CA] text-white border-[#4338CA]'
                      : 'bg-[#F8F9FC] text-[#4E5673] border-[#DFE4F0] hover:border-[#4338CA]'
                  }`}
                >
                  {pos}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {pagedDictionary.map((entry) => {
              const saved = words.some((w) => w.word.toLowerCase() === entry.word.toLowerCase());
              return (
                <div
                  key={entry.word}
                  className="rounded-2xl border border-[#DFE4F0] bg-white p-4 flex flex-col justify-between gap-2.5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#4E5673]">{entry.pos}</span>
                      {speechAvailable && (
                        <button
                          type="button"
                          onClick={() => speakWordOffline(entry.word, 0.85)}
                          className="min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg bg-[#F8F9FC] text-[#4338CA] hover:bg-[#EEF1F8] cursor-pointer"
                          aria-label={`Pronounce ${entry.word}`}
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                    <div className="mt-1 font-display text-lg font-bold text-[#14182B]">
                      {entry.word}
                    </div>
                    <div dir="rtl" lang="sd" className="mt-1 font-sindhi text-lg font-semibold text-[#4338CA] text-right">
                      {entry.sd}
                    </div>
                    {entry.alt && (
                      <div dir="rtl" lang="sd" className="font-sindhi text-xs text-[#4E5673] text-right">
                        {entry.alt}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={saved}
                    onClick={() =>
                      onAddWord({
                        word: entry.word,
                        sindhiMeaning: entry.sd,
                        alternativeMeanings: entry.alt ? [entry.alt] : [],
                        partOfSpeech: entry.pos,
                        exampleEn: `Use "${entry.word}" in an English sentence.`,
                        exampleSd: entry.sd,
                        isPhrase: false,
                      })
                    }
                    className={`min-h-[38px] rounded-xl px-3 py-1.5 text-xs font-semibold flex items-center justify-center gap-1.5 border transition cursor-pointer ${
                      saved
                        ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#059669]'
                        : 'bg-[#F8F9FC] border-[#DFE4F0] text-[#14182B] hover:border-[#4338CA]'
                    }`}
                  >
                    {saved ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>In Word Bank</span>
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="h-3.5 w-3.5 text-[#4338CA]" />
                        <span>Save to Word Bank</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          {dictTotalPages > 1 && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#DFE4F0] bg-white px-5 py-3">
              <button
                type="button"
                disabled={safeDictPage <= 1}
                onClick={() => setDictPage((p) => Math.max(1, p - 1))}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DFE4F0] bg-[#F8F9FC] px-3.5 py-1.5 text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Previous</span>
              </button>
              <span className="text-xs font-mono font-semibold text-[#4E5673] tabular-nums">
                Page {safeDictPage} / {dictTotalPages}
              </span>
              <button
                type="button"
                disabled={safeDictPage >= dictTotalPages}
                onClick={() => setDictPage((p) => Math.min(dictTotalPages, p + 1))}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#4338CA] px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-40 cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* LIST MODE */}
      {mode === 'list' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1">
              <div className="relative flex-1 max-w-sm">
                <Search className="h-4 w-4 text-[#4E5673] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search saved words..."
                  className="w-full min-h-[44px] pl-9 pr-3 rounded-xl border border-[#DFE4F0] bg-white text-sm focus:outline-none focus:border-[#4338CA]"
                />
              </div>

              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EEF1F8]">
                {(['all', 'learning', 'learned'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFilter(f)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                      filter === f ? 'bg-white text-[#14182B]' : 'text-[#4E5673]'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowAddForm((s) => !s)}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#4338CA] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3730A3] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Word / Phrase</span>
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleSaveNew}
              className="rounded-2xl border border-[#DFE4F0] bg-white p-5 grid grid-cols-1 md:grid-cols-2 gap-3"
            >
              <input
                type="text"
                required
                value={newWord}
                onChange={(e) => setNewWord(e.target.value)}
                placeholder="English word or phrase (e.g. had better)"
                className="min-h-[44px] rounded-xl border border-[#DFE4F0] px-3 text-sm"
              />
              <input
                type="text"
                required
                dir="rtl"
                value={newSd}
                onChange={(e) => setNewSd(e.target.value)}
                placeholder="سنڌي معنيٰ (Arabic script)"
                className="min-h-[44px] rounded-xl border border-[#DFE4F0] px-3 text-base font-sindhi text-right"
              />
              <input
                type="text"
                dir="rtl"
                value={newAlts}
                onChange={(e) => setNewAlts(e.target.value)}
                placeholder="متبادل معنائون (comma separated)"
                className="min-h-[44px] rounded-xl border border-[#DFE4F0] px-3 text-base font-sindhi text-right"
              />
              <select
                value={newPos}
                onChange={(e) => setNewPos(e.target.value)}
                className="min-h-[44px] rounded-xl border border-[#DFE4F0] px-3 text-sm bg-white"
              >
                <option value="Noun">Noun</option>
                <option value="Verb">Verb</option>
                <option value="Adjective">Adjective</option>
                <option value="Adverb">Adverb</option>
                <option value="Modal Verb">Modal Verb</option>
                <option value="Preposition">Preposition</option>
                <option value="Phrase">Phrase</option>
              </select>
              <input
                type="text"
                value={newExEn}
                onChange={(e) => setNewExEn(e.target.value)}
                placeholder="Example sentence (English)"
                className="min-h-[44px] rounded-xl border border-[#DFE4F0] px-3 text-sm"
              />
              <input
                type="text"
                dir="rtl"
                value={newExSd}
                onChange={(e) => setNewExSd(e.target.value)}
                placeholder="مثال جملو (سنڌي)"
                className="min-h-[44px] rounded-xl border border-[#DFE4F0] px-3 text-base font-sindhi text-right"
              />
              <div className="md:col-span-2 flex items-center justify-between gap-3 pt-1">
                <label className="flex items-center gap-2 text-xs text-[#4E5673]">
                  <input
                    type="checkbox"
                    checked={isPhrase}
                    onChange={(e) => setIsPhrase(e.target.checked)}
                  />
                  <span>Multi-word phrase</span>
                </label>
                <button
                  type="submit"
                  className="min-h-[44px] rounded-xl bg-[#059669] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Save to Word Bank
                </button>
              </div>
            </form>
          )}

          {filteredWords.length === 0 ? (
            <div className="rounded-2xl border border-[#DFE4F0] bg-white p-8 text-center space-y-2">
              <BookMarked className="h-8 w-8 text-[#4338CA] mx-auto" />
              <p className="font-display text-base font-bold text-[#14182B]">No matching words yet</p>
              <p className="text-sm text-[#4E5673]">
                Save words from the Dictionary tab, tap any word in lessons, or add your own above.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredWords.map((w) => (
                <div
                  key={w.id}
                  className="rounded-2xl border border-[#DFE4F0] bg-white p-5 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#4E5673]">
                      <span className="font-semibold text-[#4338CA]">
                        {w.partOfSpeech} {w.isPhrase ? '· Phrase' : ''}
                      </span>
                      <span className={w.learned ? 'text-[#059669] font-semibold' : ''}>
                        {w.learned ? 'Learned' : 'Learning'}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-baseline justify-between gap-3">
                      <h2 className="font-display text-xl font-bold text-[#14182B]">{w.word}</h2>
                      <p dir="rtl" lang="sd" className="font-sindhi text-lg font-semibold text-[#4338CA] text-right">
                        {w.sindhiMeaning}
                      </p>
                    </div>
                    {w.alternativeMeanings.length > 0 && (
                      <p dir="rtl" lang="sd" className="font-sindhi text-sm text-[#4E5673] text-right mt-0.5">
                        {w.alternativeMeanings.join(' · ')}
                      </p>
                    )}
                    {w.verbForms && (
                      <p className="mt-2 font-mono text-xs text-[#4E5673] bg-[#F8F9FC] rounded-lg px-2.5 py-1.5">
                        {w.verbForms.v1} / {w.verbForms.v2} / {w.verbForms.v3} / {w.verbForms.v4} / {w.verbForms.v5}
                      </p>
                    )}
                    <div className="mt-2.5 pt-2.5 border-t border-[#EEF1F8] text-xs space-y-1">
                      <p className="text-[#14182B]">{w.exampleEn}</p>
                      {w.exampleSd && (
                        <p dir="rtl" lang="sd" className="font-sindhi text-sm text-[#4E5673] text-right">
                          {w.exampleSd}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => onToggleLearned(w.id)}
                      className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition cursor-pointer ${
                        w.learned
                          ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#059669]'
                          : 'bg-[#F8F9FC] border-[#DFE4F0] text-[#14182B] hover:border-[#4338CA]'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>{w.learned ? 'Learned' : 'Mark as Learned'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveWord(w.id)}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#4E5673] hover:text-[#F43F5E] hover:bg-[#FFF1F2] cursor-pointer"
                      aria-label={`Remove ${w.word}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* FLASHCARD MODE */}
      {mode === 'flashcards' && (
        <div className="max-w-xl mx-auto space-y-4">
          {words.length === 0 ? (
            <div className="rounded-2xl border border-[#DFE4F0] bg-white p-8 text-center">
              Save at least 1 word first to practice flashcards.
            </div>
          ) : (
            (() => {
              const card = words[cardIdx % words.length];
              return (
                <>
                  <button
                    type="button"
                    onClick={() => setFlipped((f) => !f)}
                    className="w-full min-h-[260px] rounded-2xl border border-[#DFE4F0] bg-white p-8 flex flex-col items-center justify-center text-center shadow-xs hover:border-[#4338CA] transition cursor-pointer"
                  >
                    <div className="text-xs font-semibold text-[#4338CA] flex items-center gap-1.5">
                      <Layers className="h-4 w-4" />
                      <span>
                        Card {(cardIdx % words.length) + 1} of {words.length} · Tap to flip
                      </span>
                    </div>

                    {!flipped ? (
                      <div className="mt-6 space-y-2">
                        <div className="font-display text-3xl font-bold text-[#14182B]">{card.word}</div>
                        <div className="text-xs text-[#4E5673]">{card.partOfSpeech}</div>
                      </div>
                    ) : (
                      <div className="mt-6 space-y-3">
                        <div dir="rtl" lang="sd" className="font-sindhi text-2xl font-bold text-[#4338CA]">
                          {card.sindhiMeaning}
                        </div>
                        <p className="text-sm text-[#14182B]">{card.exampleEn}</p>
                        {card.exampleSd && (
                          <p dir="rtl" lang="sd" className="font-sindhi text-base text-[#4E5673]">
                            {card.exampleSd}
                          </p>
                        )}
                      </div>
                    )}
                  </button>

                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleLearned(card.id)}
                      className="min-h-[44px] rounded-xl border border-[#DFE4F0] bg-white px-4 py-2 text-xs font-semibold text-[#14182B] cursor-pointer"
                    >
                      {card.learned ? 'Marked Learned' : 'Mark as Learned'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCardIdx((i) => i + 1);
                        setFlipped(false);
                      }}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#4338CA] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
                    >
                      <RotateCw className="h-4 w-4" />
                      <span>Next Card</span>
                    </button>
                  </div>
                </>
              );
            })()
          )}
        </div>
      )}

      {/* QUIZ MODE */}
      {mode === 'quiz' && (
        <div className="max-w-xl mx-auto">
          {!quizQuestion ? (
            <div className="rounded-2xl border border-[#DFE4F0] bg-white p-8 text-center text-sm text-[#4E5673]">
              Save at least 2 words in your Word Bank to unlock the vocabulary quiz.
            </div>
          ) : (
            <div className="rounded-2xl border border-[#DFE4F0] bg-white p-6 space-y-4">
              <div className="text-xs font-semibold text-[#4338CA]">
                Vocabulary Quiz · Choose the matching Sindhi meaning
              </div>
              <div className="font-display text-2xl font-bold text-[#14182B]">
                {quizQuestion.target.word}
              </div>
              <div className="grid grid-cols-1 gap-2.5">
                {quizQuestion.options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    dir="rtl"
                    lang="sd"
                    onClick={() => {
                      if (quizPicked !== null) return;
                      setQuizPicked(idx);
                      onAward({
                        points: idx === quizQuestion.correctIdx ? 10 : 0,
                        isCorrect: idx === quizQuestion.correctIdx,
                        topic: 'Word Bank Vocabulary',
                      });
                    }}
                    className={`min-h-[48px] rounded-xl border px-4 py-2.5 text-right font-sindhi text-lg transition cursor-pointer ${
                      quizPicked !== null
                        ? idx === quizQuestion.correctIdx
                          ? 'border-[#059669] bg-[#ECFDF5] text-[#065F46] font-bold'
                          : quizPicked === idx
                          ? 'border-[#F43F5E] bg-[#FFF1F2] text-[#9F1239]'
                          : 'border-[#DFE4F0] bg-white'
                        : 'border-[#DFE4F0] bg-white hover:border-[#4338CA]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {quizPicked !== null && (
                <button
                  type="button"
                  onClick={() => {
                    setQuizIdx((i) => i + 1);
                    setQuizPicked(null);
                  }}
                  className="min-h-[44px] rounded-xl bg-[#4338CA] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Next Vocabulary Question
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

import React, { createContext, useContext } from 'react';
import { CustomDictEntry } from '../utils/offlineSentenceTranslator';
import {
  cleanToken,
  detectSentenceLanguage,
  getInlineWordMeaning,
} from '../utils/wordHelperLookup';

interface MeaningsContextValue {
  showMeanings: boolean;
  customDictionary?: Record<string, CustomDictEntry>;
}

const MeaningsDisplayContext = createContext<MeaningsContextValue>({
  showMeanings: true,
});

export const MeaningsDisplayProvider: React.FC<{
  showMeanings: boolean;
  customDictionary?: Record<string, CustomDictEntry>;
  children: React.ReactNode;
}> = ({ showMeanings, customDictionary, children }) => (
  <MeaningsDisplayContext.Provider value={{ showMeanings, customDictionary }}>
    {children}
  </MeaningsDisplayContext.Provider>
);

interface TappableSentenceProps {
  text: string;
  lang?: 'en' | 'sd';
  onTapWord: (word: string, sentence: string, lang: 'en' | 'sd') => void;
  className?: string;
  activeToken?: string | null;
  showMeanings?: boolean;
  hideMeanings?: boolean;
}

export const TappableSentence: React.FC<TappableSentenceProps> = ({
  text,
  lang,
  onTapWord,
  className = '',
  activeToken,
  showMeanings,
  hideMeanings = false,
}) => {
  const ctx = useContext(MeaningsDisplayContext);
  const resolvedLang = lang || detectSentenceLanguage(text);
  const shouldShowMeanings = !hideMeanings && (showMeanings ?? ctx.showMeanings);
  const tokens = text.split(/(\s+)/);

  if (!shouldShowMeanings) {
    return (
      <span
        dir={resolvedLang === 'sd' ? 'rtl' : 'ltr'}
        lang={resolvedLang}
        className={`inline-block ${
          resolvedLang === 'sd'
            ? 'font-sindhi text-right leading-[1.95]'
            : 'text-left leading-relaxed'
        } ${className}`}
      >
        {tokens.map((part, idx) => {
          if (/^\s+$/.test(part)) {
            return <span key={idx}>{part}</span>;
          }
          const cleaned = cleanToken(part);
          if (!cleaned || /^_+/.test(cleaned)) {
            return <span key={idx}>{part}</span>;
          }
          const isSelected = activeToken && activeToken.toLowerCase() === cleaned.toLowerCase();

          return (
            <button
              key={idx}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTapWord(cleaned, text, resolvedLang);
              }}
              title={`Tap to inspect "${cleaned}" in Word Helper`}
              className={`inline rounded-md px-1 py-0.5 transition-colors cursor-pointer border-b border-dotted ${
                isSelected
                  ? 'bg-[#4338CA] text-white border-transparent'
                  : 'border-[#4338CA]/35 hover:bg-[#4338CA]/10 hover:text-[#4338CA] active:bg-[#4338CA]/20'
              }`}
            >
              {part}
            </button>
          );
        })}
      </span>
    );
  }

  const glossIsSindhi = resolvedLang === 'en';

  return (
    <span
      dir={resolvedLang === 'sd' ? 'rtl' : 'ltr'}
      lang={resolvedLang}
      className={`inline-flex flex-wrap items-start gap-y-1.5 ${
        resolvedLang === 'sd' ? 'font-sindhi text-right' : 'text-left'
      } ${className}`}
    >
      {tokens.map((part, idx) => {
        if (/^\s+$/.test(part)) {
          return <span key={idx} className="w-1" aria-hidden="true" />;
        }
        const cleaned = cleanToken(part);
        if (!cleaned || /^_+/.test(cleaned)) {
          return (
            <span key={idx} className="px-1 py-0.5 self-start">
              {part}
            </span>
          );
        }

        const isSelected = activeToken && activeToken.toLowerCase() === cleaned.toLowerCase();
        const inlineGloss = getInlineWordMeaning(cleaned, resolvedLang, ctx.customDictionary);

        return (
          <button
            key={idx}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onTapWord(cleaned, text, resolvedLang);
            }}
            title={`Tap for details & audio: "${cleaned}"`}
            className={`inline-flex flex-col items-center rounded-lg px-1.5 py-0.5 transition-colors cursor-pointer ${
              isSelected
                ? 'bg-[#4338CA] text-white'
                : 'hover:bg-[#EEF1F8] active:bg-[#E0E7FF]'
            }`}
          >
            <span className="leading-snug">{part}</span>
            {inlineGloss && (
              <span
                dir={glossIsSindhi ? 'rtl' : 'ltr'}
                lang={glossIsSindhi ? 'sd' : 'en'}
                className={`text-[11px] font-medium leading-tight mt-0.5 ${
                  glossIsSindhi ? 'font-sindhi' : 'font-sans'
                } ${isSelected ? 'text-[#E0E7FF]' : 'text-[#4338CA]'}`}
              >
                {inlineGloss}
              </span>
            )}
          </button>
        );
      })}
    </span>
  );
};

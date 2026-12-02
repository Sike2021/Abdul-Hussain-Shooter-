import React from 'react';
import { cleanToken, detectSentenceLanguage } from '../utils/wordHelperLookup';

interface TappableSentenceProps {
  text: string;
  lang?: 'en' | 'sd';
  onTapWord: (word: string, sentence: string, lang: 'en' | 'sd') => void;
  className?: string;
  activeToken?: string | null;
}

export const TappableSentence: React.FC<TappableSentenceProps> = ({
  text,
  lang,
  onTapWord,
  className = '',
  activeToken,
}) => {
  const resolvedLang = lang || detectSentenceLanguage(text);
  const tokens = text.split(/(\s+)/);

  return (
    <span
      dir={resolvedLang === 'sd' ? 'rtl' : 'ltr'}
      lang={resolvedLang}
      className={`inline-block ${
        resolvedLang === 'sd' ? 'font-sindhi text-right leading-[1.95]' : 'text-left leading-relaxed'
      } ${className}`}
    >
      {tokens.map((part, idx) => {
        if (/^\s+$/.test(part)) {
          return <span key={idx}>{part}</span>;
        }
        const cleaned = cleanToken(part);
        if (!cleaned) {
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
};

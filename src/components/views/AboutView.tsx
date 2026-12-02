import React from 'react';
import { BookOpen, ShieldCheck, Smartphone } from 'lucide-react';
import { UILanguageMode } from '../../utils/uiLanguage';
import { PWAInstallButton } from '../PWAInstallButton';

interface AboutViewProps {
  uiLanguage?: UILanguageMode;
}

export const AboutView: React.FC<AboutViewProps> = ({ uiLanguage = 'bilingual' }) => {
  const isSd = uiLanguage === 'sd';

  return (
    <div className="max-w-3xl space-y-6">
      <div dir={isSd ? 'rtl' : 'ltr'} className={isSd ? 'text-right font-sindhi' : ''}>
        <h1 className="font-display text-2xl md:text-3xl font-bold text-[#14182B]">
          {isSd ? 'سائيڪس گرامر (Sike\'s Grammar) بابت' : "About Sike's Grammar"}
        </h1>
        <p className="mt-1 text-sm text-[#4E5673]">
          {isSd
            ? 'شاگردن ۽ ڪلاس رومن لاءِ ٺاهيل انگريزي ۽ سنڌي گرامر سکڻ جي آف لائين راند.'
            : 'A bilingual English and Arabic-script Sindhi grammar learning game designed for students and classrooms.'}
        </p>
      </div>

      <div className="rounded-2xl border border-[#DFE4F0] bg-white p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <img
          src="/pwa-512x512.png"
          alt="Sike's Grammar App Icon"
          className="h-20 w-20 rounded-2xl border border-[#DFE4F0] object-cover shrink-0"
        />
        <div className="space-y-1.5">
          <h2 className="font-display text-xl font-bold text-[#14182B]">
            {isSd ? "سائيڪس گرامر (Sike's Grammar)" : "Sike's Grammar"}
          </h2>
          {!isSd && (
            <p className="text-sm text-[#4E5673]">
              Learn all 12 English tenses, helping verbs, modals, verb forms, narration, active/passive voice, textbook lessons, and sentence building with natural Sindhi explanations.
            </p>
          )}
          <p dir="rtl" lang="sd" className="font-sindhi text-base text-[#4338CA] text-right">
            انگريزي گرامر ۽ درسي ڪتاب جا سبق سادي سنڌيءَ ۾ سمجهڻ، لفظي معنيٰ ۽ عملي مشق لاءِ تيار ڪيل تعليمي ايپ.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[#DFE4F0] bg-white p-5 space-y-2" dir={isSd ? 'rtl' : 'ltr'}>
          <div className="flex items-center gap-2 font-display text-base font-bold text-[#14182B]">
            <BookOpen className="h-4 w-4 text-[#4338CA]" />
            <span className={isSd ? 'font-sindhi' : ''}>
              {isSd ? 'ٻه-لساني سکيا جو طريقو' : 'Bilingual Teaching Method'}
            </span>
          </div>
          <p className={`text-sm text-[#4E5673] leading-relaxed ${isSd ? 'font-sindhi text-right' : ''}`}>
            {isSd
              ? 'هر قاعدو سادي سنڌيءَ ۾ سمجهيو ويندو آهي، جنهن ۾ لفظ به لفظ معنيٰ، مڪمل سنڌي ترجمو ۽ انگريزي تلفظ شامل آهي.'
              : 'Every concept is explained in learner-friendly English and natural Arabic-script Sindhi alongside it, with word-by-word meanings, complete lesson translation, and gender/number notes.'}
          </p>
        </div>

        <div className="rounded-2xl border border-[#DFE4F0] bg-white p-5 space-y-3" dir={isSd ? 'rtl' : 'ltr'}>
          <div className="flex items-center gap-2 font-display text-base font-bold text-[#14182B]">
            <Smartphone className="h-4 w-4 text-[#F43F5E]" />
            <span className={isSd ? 'font-sindhi' : ''}>
              {isSd ? 'آف لائين ڪروم ۽ اينڊرائيڊ ايپ' : 'Offline Chrome & Android App'}
            </span>
          </div>
          <p className={`text-sm text-[#4E5673] leading-relaxed ${isSd ? 'font-sindhi text-right' : ''}`}>
            {isSd
              ? 'هي ايپ توهان جي موبائيل يا ڪمپيوٽر ۾ آف لائين ايپ طور انسٽال ٿي سگهي ٿي.'
              : 'Installable as a standalone Progressive Web App so lessons, games, textbook reader, and translation practice stay available offline.'}
          </p>
          <PWAInstallButton uiLanguage={uiLanguage} />
        </div>
      </div>

      <div className="rounded-2xl border border-[#DFE4F0] bg-[#F8F9FC] p-5 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2.5 text-sm text-[#14182B]">
          <ShieldCheck className="h-5 w-5 text-[#059669]" />
          <span className={`font-semibold ${isSd ? 'font-sindhi' : ''}`}>
            {isSd ? 'مالڪ: سڪندر علي (سائيڪ علي)' : 'Owned by Sikandar Ali (Sike Ali)'}
          </span>
        </div>
        <span className="text-xs text-[#4E5673]">English + سنڌي · Offline First</span>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { UILanguageMode } from '../utils/uiLanguage';

interface PWAInstallButtonProps {
  compact?: boolean;
  uiLanguage?: UILanguageMode;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  uiLanguage = 'bilingual',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  const isSd = uiLanguage === 'sd';

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#4338CA] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#3730A3] active:scale-[0.98] transition whitespace-nowrap shrink-0"
      >
        <Download className="h-4 w-4" />
        <span className={isSd ? 'font-sindhi' : ''}>
          {isSd
            ? compact
              ? 'ايپ'
              : 'ايپ انسٽال ڪريو'
            : compact
            ? 'Install'
            : 'Install App'}
        </span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#DFE4F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#14182B] hover:bg-[#EEF1F8] active:scale-[0.98] transition whitespace-nowrap shrink-0"
        title="How to install Sike's Grammar as Chrome / Android offline app"
      >
        <Smartphone className="h-4 w-4 text-[#4338CA]" />
        <span className={isSd ? 'font-sindhi' : ''}>
          {isSd
            ? compact
              ? 'ايپ'
              : 'آف لائين ايپ انسٽال ڪريو'
            : compact
            ? 'App'
            : 'Install Offline App'}
        </span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14182B]/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Install Sike's Grammar App"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#DFE4F0] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="Sike's Grammar logo"
                  className="h-12 w-12 rounded-xl border border-[#DFE4F0] object-cover"
                />
                <div>
                  <h3 className={`font-display text-lg font-bold text-[#14182B] ${isSd ? 'font-sindhi' : ''}`}>
                    {isSd ? 'سائيڪس گرامر انسٽال ڪريو' : "Install Sike's Grammar"}
                  </h3>
                  <p className={`text-xs text-[#4E5673] ${isSd ? 'font-sindhi' : ''}`}>
                    {isSd
                      ? 'اينڊرائيڊ، ڪروم ۽ آءِ او ايس تي آف لائين هلي ٿي'
                      : 'Works offline on Android, Chrome & iOS'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#4E5673] hover:bg-[#EEF1F8]"
                aria-label="Close install instructions"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {isSd ? (
              <ol dir="rtl" lang="sd" className="mt-4 space-y-2 text-sm text-[#4E5673] font-sindhi list-decimal pr-5 text-right">
                <li>اينڊرائيڊ يا ڊيسڪٽاپ تي ڪروم مينيو (<strong>⋮</strong>) کوليو.</li>
                <li><strong>Install app</strong> يا <strong>Add to Home screen</strong> چونڊيو.</li>
                <li>انسٽال ٿيڻ کان پوءِ سڀ ماڊيول، رانديون ۽ سنڌي مترجم آف لائين هلندا.</li>
              </ol>
            ) : isIOS ? (
              <ol className="mt-4 space-y-2 text-sm text-[#4E5673] list-decimal pl-5">
                <li>Tap the <strong>Share</strong> icon in Safari’s toolbar.</li>
                <li>Scroll down and choose <strong>Add to Home Screen</strong>.</li>
                <li>Tap <strong>Add</strong> to launch offline like a native app.</li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2 text-sm text-[#4E5673] list-decimal pl-5">
                <li>In Chrome on Android or Desktop, open the browser menu (<strong>⋮</strong>) or address bar install icon.</li>
                <li>Select <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
                <li>Once cached, all 12 modules, games, word helper, and textbook translator run offline.</li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className={`mt-5 w-full min-h-[44px] rounded-xl bg-[#4338CA] py-2.5 text-sm font-semibold text-white hover:bg-[#3730A3] transition ${isSd ? 'font-sindhi' : ''}`}
            >
              {isSd ? 'سمجهي ويس' : 'Got It'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};

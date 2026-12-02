import React, { useState } from 'react';
import {
  Award,
  BookMarked,
  BookOpen,
  BookText,
  CalendarCheck,
  FileWarning,
  Gamepad2,
  Home,
  Info,
  Languages,
  Menu,
  MousePointerClick,
  TrendingUp,
  X,
} from 'lucide-react';
import { NavSection } from '../types/grammar';
import { tUi, UILanguageMode, UiLabelKey } from '../utils/uiLanguage';
import { PWAInstallButton } from './PWAInstallButton';

interface AppShellProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  xp: number;
  rankTitle: string;
  streak: number;
  mistakeCount: number;
  uiLanguage: UILanguageMode;
  onChangeUiLanguage: (mode: UILanguageMode) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  labelKey: UiLabelKey;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', labelKey: 'navDashboard', icon: Home },
  { id: 'lessons', labelKey: 'navLessons', icon: BookOpen },
  { id: 'textbook', labelKey: 'navTextbook', icon: BookText },
  { id: 'word-helper', labelKey: 'navWordHelper', icon: MousePointerClick },
  { id: 'arena', labelKey: 'navArena', icon: Languages },
  { id: 'games', labelKey: 'navGames', icon: Gamepad2 },
  { id: 'word-bank', labelKey: 'navWordBank', icon: BookMarked },
  { id: 'mistakes', labelKey: 'navMistakes', icon: FileWarning },
  { id: 'daily-test', labelKey: 'navDailyTest', icon: CalendarCheck },
  { id: 'progress', labelKey: 'navProgress', icon: TrendingUp },
  { id: 'about', labelKey: 'navAbout', icon: Info },
];

const LANG_MODES: Array<{ id: UILanguageMode; label: string }> = [
  { id: 'bilingual', label: 'EN + سنڌي' },
  { id: 'sd', label: 'سنڌي' },
  { id: 'en', label: 'English' },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeSection,
  onNavigate,
  xp,
  rankTitle,
  streak,
  mistakeCount,
  uiLanguage,
  onChangeUiLanguage,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isSd = uiLanguage === 'sd';

  const handleMobileNav = (section: NavSection) => {
    onNavigate(section);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FC] text-[#14182B]">
      {/* Strict 3-Zone Top Bar (Compact 56px height on mobile to obey <=15% sticky cap) */}
      <header className="sticky top-0 z-30 h-14 md:h-16 bg-white/95 backdrop-blur-md border-b border-[#DFE4F0] px-4 md:px-6 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer"
        >
          <img
            src="/pwa-192x192.png"
            alt="Sike's Grammar Logo"
            className="h-8 w-8 rounded-lg object-cover border border-[#DFE4F0]"
          />
          <span
            className={`font-display text-base md:text-lg font-bold tracking-tight text-[#14182B] ${
              isSd ? 'font-sindhi' : ''
            }`}
          >
            {tUi('appName', uiLanguage)}
          </span>
        </button>

        {/* Zone 2: 5 concise single-line text nav links on desktop */}
        <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-[#4E5673]">
          {(
            [
              { id: 'lessons', key: 'shortLessons' },
              { id: 'textbook', key: 'shortTextbook' },
              { id: 'arena', key: 'shortArena' },
              { id: 'games', key: 'shortGames' },
              { id: 'word-helper', key: 'shortWordHelper' },
            ] as const
          ).map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => onNavigate(link.id)}
              className={`hover:text-[#4338CA] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isSd ? 'font-sindhi text-base' : ''
              } ${
                activeSection === link.id ? 'text-[#4338CA] font-semibold underline underline-offset-8' : ''
              }`}
            >
              {tUi(link.key, uiLanguage)}
            </button>
          ))}
        </nav>

        {/* Zone 3: Single primary action (Daily Test on desktop, compact Install on mobile) */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden md:block">
            <PWAInstallButton compact uiLanguage={uiLanguage} />
          </div>
          <button
            type="button"
            onClick={() => onNavigate('daily-test')}
            className={`hidden sm:inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#4338CA] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3730A3] active:scale-[0.98] transition whitespace-nowrap shrink-0 cursor-pointer ${
              isSd ? 'font-sindhi' : ''
            }`}
          >
            <CalendarCheck className="h-4 w-4" />
            <span>{tUi('navDailyTest', uiLanguage)}</span>
          </button>
          <div className="md:hidden">
            <PWAInstallButton compact uiLanguage={uiLanguage} />
          </div>
        </div>
      </header>

      {/* Main Content Shell with Desktop Sidebar Rail */}
      <div className="flex-1 flex max-w-[1440px] w-full mx-auto">
        {/* Desktop Navigation Rail */}
        <aside className="hidden md:flex flex-col w-64 shrink-0 border-r border-[#DFE4F0] bg-white px-3 py-5 justify-between">
          <div className="space-y-1">
            {/* Global App Language Mode Selector */}
            <div className="px-2 pb-3 mb-2 border-b border-[#EEF1F8]">
              <div
                className={`text-[11px] font-semibold text-[#4E5673] mb-1.5 ${
                  isSd ? 'font-sindhi text-right' : ''
                }`}
              >
                {tUi('languageModeLabel', uiLanguage)}
              </div>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#EEF1F8]">
                {LANG_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onChangeUiLanguage(m.id)}
                    className={`min-h-[32px] rounded-lg px-1.5 py-1 text-[11px] font-semibold transition cursor-pointer whitespace-nowrap ${
                      uiLanguage === m.id
                        ? 'bg-white text-[#4338CA] shadow-xs'
                        : 'text-[#4E5673] hover:text-[#14182B]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="px-3 pb-3 mb-3 border-b border-[#EEF1F8]">
              <div className="flex items-center justify-between text-xs text-[#4E5673]">
                <span className="font-semibold text-[#4338CA] flex items-center gap-1.5">
                  <Award className="h-4 w-4 text-[#F59E0B]" />
                  {rankTitle}
                </span>
                <span className="font-mono tabular-nums font-semibold text-[#14182B]">
                  {xp} {tUi('pointsUnit', uiLanguage)}
                </span>
              </div>
              <div className={`mt-1 text-xs text-[#4E5673] tabular-nums ${isSd ? 'font-sindhi' : ''}`}>
                {tUi('streakLabel', uiLanguage)}:{' '}
                <strong className="text-[#F43F5E]">{streak}</strong> {tUi('inARow', uiLanguage)}
              </div>
            </div>

            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`w-full min-h-[44px] flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm font-medium transition cursor-pointer ${
                    isActive
                      ? 'bg-[#4338CA] text-white shadow-xs'
                      : 'text-[#4E5673] hover:bg-[#EEF1F8] hover:text-[#14182B]'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-[#4338CA]'}`} />
                    <span className={`truncate ${isSd ? 'font-sindhi text-base' : ''}`}>
                      {tUi(item.labelKey, uiLanguage)}
                    </span>
                  </span>
                  {item.id === 'mistakes' && mistakeCount > 0 && (
                    <span
                      className={`font-mono text-xs tabular-nums font-semibold ${
                        isActive ? 'text-white' : 'text-[#F43F5E]'
                      }`}
                    >
                      {mistakeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className={`px-3 pt-4 border-t border-[#EEF1F8] text-xs text-[#4E5673] ${isSd ? 'font-sindhi text-right' : ''}`}>
            <p className="font-medium text-[#14182B]">English + سنڌي</p>
            <p className="mt-1">{tUi('ownerCredit', uiLanguage)}</p>
          </div>
        </aside>

        {/* Main Viewport */}
        <main className="flex-1 min-w-0 px-4 py-5 md:px-8 md:py-7 pb-24 md:pb-10">
          {children}

          {/* Quiet desktop/mobile footer */}
          <footer
            className={`mt-12 pt-5 border-t border-[#DFE4F0] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#4E5673] ${
              isSd ? 'font-sindhi' : ''
            }`}
          >
            <span>
              {tUi('appName', uiLanguage)} · {tUi('appSubtitle', uiLanguage)}
            </span>
            <span>{tUi('ownerCredit', uiLanguage)}</span>
          </footer>
        </main>
      </div>

      {/* Mobile / Android Bottom Thumb-Zone Navigation (56px height, keeps sticky <= 15% of viewport) */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#DFE4F0] pb-safe"
      >
        <div className="grid grid-cols-5 h-14 items-center">
          {[
            { id: 'dashboard' as NavSection, label: tUi('mobileHome', uiLanguage), icon: Home },
            { id: 'lessons' as NavSection, label: tUi('shortLessons', uiLanguage), icon: BookOpen },
            { id: 'textbook' as NavSection, label: tUi('shortTextbook', uiLanguage), icon: BookText },
            { id: 'arena' as NavSection, label: tUi('mobileTranslate', uiLanguage), icon: Languages },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleMobileNav(tab.id)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition ${
                  active ? 'text-[#4338CA] font-semibold' : 'text-[#4E5673]'
                } ${isSd ? 'font-sindhi' : ''}`}
              >
                <Icon className="h-5 w-5" />
                <span className="truncate max-w-full px-1">{tab.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
              ['games', 'word-helper', 'word-bank', 'mistakes', 'daily-test', 'progress', 'about'].includes(
                activeSection
              )
                ? 'text-[#4338CA] font-semibold'
                : 'text-[#4E5673]'
            } ${isSd ? 'font-sindhi' : ''}`}
          >
            <Menu className="h-5 w-5" />
            <span>{tUi('mobileMore', uiLanguage)}</span>
          </button>
        </div>
      </nav>

      {/* Mobile "More" Bottom Sheet for remaining sections + Language Toggle */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-[#14182B]/50 backdrop-blur-xs flex items-end">
          <div className="w-full rounded-t-3xl bg-white p-5 pb-8 shadow-2xl max-h-[84vh] overflow-y-auto">
            <div className="w-10 h-1.5 bg-[#DFE4F0] rounded-full mx-auto mb-3" />
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className={`font-display text-lg font-bold text-[#14182B] ${isSd ? 'font-sindhi' : ''}`}>
                  {tUi('allSections', uiLanguage)}
                </h2>
                <p className="text-xs text-[#4E5673] tabular-nums">
                  {rankTitle} · {xp} {tUi('pointsUnit', uiLanguage)} · {tUi('streakLabel', uiLanguage)} {streak}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#4E5673] hover:bg-[#EEF1F8]"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Mobile Language Mode Switcher */}
            <div className="mb-4 p-2.5 rounded-2xl bg-[#F8F9FC] border border-[#DFE4F0]">
              <div className={`text-xs font-semibold text-[#4E5673] mb-2 ${isSd ? 'font-sindhi text-right' : ''}`}>
                {tUi('languageModeLabel', uiLanguage)}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {LANG_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onChangeUiLanguage(m.id)}
                    className={`min-h-[40px] rounded-xl px-2 py-1.5 text-xs font-semibold border transition cursor-pointer ${
                      uiLanguage === m.id
                        ? 'bg-[#4338CA] text-white border-[#4338CA]'
                        : 'bg-white text-[#14182B] border-[#DFE4F0]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleMobileNav(item.id)}
                    className={`min-h-[52px] flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium border transition ${
                      active
                        ? 'bg-[#4338CA] text-white border-[#4338CA]'
                        : 'bg-[#F8F9FC] text-[#14182B] border-[#DFE4F0]'
                    }`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-white' : 'text-[#4338CA]'}`} />
                    <span className={`truncate ${isSd ? 'font-sindhi text-base' : ''}`}>
                      {tUi(item.labelKey, uiLanguage)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

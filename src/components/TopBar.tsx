import type { NavTab, UserProfile } from '../types';

interface TopBarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  profile: UserProfile | null;
  authLoading: boolean;
  onOpenAuth: () => void;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string }> = [
  { id: 'overview', label: 'Tổng quan' },
  { id: 'practice', label: 'Luyện đề' },
  { id: 'learn', label: 'Học' },
  { id: 'samples', label: 'Bài mẫu' },
  { id: 'notebook', label: 'Sổ tay' },
];

export function TopBar({
  activeTab,
  onSelectTab,
  profile,
  authLoading,
  onOpenAuth,
}: TopBarProps) {
  return (
    <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E6E8EE]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('overview')}
          className="text-2xl font-bold tracking-tight text-[#141418] whitespace-nowrap shrink-0 hover:opacity-80 transition-opacity"
        >
          astra
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden md:flex items-center gap-7 text-[15px] font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'text-[#141418] font-semibold'
                    : 'text-[#52525E] hover:text-[#141418]'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute left-0 right-0 -bottom-[1px] h-[2.5px] rounded-full bg-[#EF3D8B]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          {authLoading ? (
            <div className="h-9 w-24 rounded-xl bg-[#F4F4F5] animate-pulse" />
          ) : profile ? (
            <button
              type="button"
              onClick={onOpenAuth}
              className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl border border-[#E6E8EE] bg-white hover:bg-[#FFFEF3] transition-colors text-sm font-medium text-[#141418] whitespace-nowrap shrink-0"
            >
              {profile.photoURL ? (
                <img
                  src={profile.photoURL}
                  alt={profile.displayName}
                  referrerPolicy="no-referrer"
                  className="w-6 h-6 rounded-full object-cover"
                />
              ) : (
                <span className="w-6 h-6 rounded-full bg-[#FFE26F] text-[#141418] text-xs font-bold flex items-center justify-center">
                  {profile.displayName.charAt(0).toUpperCase()}
                </span>
              )}
              <span className="max-w-[110px] truncate">{profile.displayName}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-4 py-2 rounded-xl bg-[#EF3D8B] text-white text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
            >
              Đăng nhập
            </button>
          )}
        </div>
      </div>

      {/* Compact mobile single-row nav (kept within mobile sticky cap) */}
      <nav
        aria-label="Điều hướng di động"
        className="md:hidden flex items-center justify-between px-3 border-t border-[#F1F3F7] overflow-x-auto"
      >
        {NAV_ITEMS.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`px-2.5 py-2.5 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                active
                  ? 'border-[#EF3D8B] text-[#141418] font-semibold'
                  : 'border-transparent text-[#52525E]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}

import { BookOpen, BookText, Compass, FileText, Layers, NotebookPen, PenLine } from 'lucide-react';
import type { NavTab, UserProfile } from '../types';

interface TopBarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  profile: UserProfile | null;
  authLoading: boolean;
  onOpenAuth: () => void;
}

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  icon: typeof Compass;
  iconColor: string;
}> = [
  { id: 'overview', label: 'Tổng quan', icon: Compass, iconColor: 'text-[#EF3D8B]' },
  { id: 'practice', label: 'Luyện đề', icon: FileText, iconColor: 'text-[#3E76E8]' },
  { id: 'learn', label: 'Học', icon: BookOpen, iconColor: 'text-[#55A630]' },
  { id: 'reading', label: 'Luyện đọc hiểu', icon: BookText, iconColor: 'text-[#8B5CF6]' },
  { id: 'nlxh', label: 'Luyện viết NLXH', icon: PenLine, iconColor: 'text-[#2456C4]' },
  { id: 'samples', label: 'Bài mẫu', icon: Layers, iconColor: 'text-[#D99B00]' },
  { id: 'notebook', label: 'Sổ tay', icon: NotebookPen, iconColor: 'text-[#28A8E0]' },
];

export function TopBar({
  activeTab,
  onSelectTab,
  profile,
  authLoading,
  onOpenAuth,
}: TopBarProps) {
  return (
    <header className="no-print sticky top-0 z-30 pt-3 px-3 sm:px-6">
      <div className="floating-nav max-w-[1180px] mx-auto px-3 sm:px-5 h-[60px] rounded-[20px] flex items-center justify-between gap-2 md:gap-4">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('overview')}
          className="text-[22px] font-bold tracking-tight text-[#141418] whitespace-nowrap shrink-0 hover:opacity-80 transition-opacity"
        >
          astra
        </button>

        {/* Zone 2: Navigation items */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden md:flex items-center gap-1 lg:gap-1.5 text-[13px] lg:text-[13.5px] font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-xl whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#E0E8FA]/65 text-[#141418] font-semibold'
                    : 'text-[#444854] hover:text-[#141418] hover:bg-[#F4F6FB]'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${item.iconColor}`} strokeWidth={2.1} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Login text + primary glossy Start button (or profile button) */}
        <div className="flex items-center gap-2.5 shrink-0">
          {authLoading ? (
            <div className="h-9 w-24 rounded-xl bg-[#EEF1F7] animate-pulse" />
          ) : profile ? (
            <button
              type="button"
              onClick={onOpenAuth}
              className="btn-astra-white flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm font-medium whitespace-nowrap shrink-0"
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
              <span className="max-w-[100px] truncate">{profile.displayName}</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onOpenAuth}
                className="hidden sm:inline-block px-3 py-2 text-[14px] font-medium text-[#2F3340] hover:text-[#141418] transition-colors whitespace-nowrap shrink-0"
              >
                Đăng nhập
              </button>
              <button
                type="button"
                onClick={() => onSelectTab('practice')}
                className="btn-astra-gloss px-4 py-2 rounded-[14px] text-[14px] font-semibold whitespace-nowrap shrink-0"
              >
                Bắt đầu
              </button>
            </>
          )}
        </div>
      </div>

      {/* Compact mobile nav bar */}
      <nav
        aria-label="Điều hướng di động"
        className="md:hidden floating-nav max-w-[1140px] mx-auto mt-2 px-2 py-1 rounded-2xl flex items-center justify-between overflow-x-auto gap-1"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                active ? 'bg-[#E0E8FA]/80 text-[#141418] font-semibold' : 'text-[#52525E]'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${item.iconColor}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}

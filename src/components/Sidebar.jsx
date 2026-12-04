import {
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Settings,
  Sprout,
  Target,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useDailyMe } from '../context/DailyMeContext';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', Icon: LayoutDashboard },
  { to: '/routines', label: 'My Routines', Icon: CheckSquare },
  { to: '/weekly-report', label: 'Weekly Report', Icon: BarChart3 },
  { to: '/monthly-report', label: 'Monthly Report', Icon: CalendarDays },
  { to: '/goals', label: 'My Goals', Icon: Target },
  { to: '/journal', label: 'My Journal', Icon: BookOpen },
  { to: '/settings', label: 'Settings', Icon: Settings },
];

export default function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const { todaySummary, currentStreak } = useDailyMe();

  const sidebarContent = (isMobile = false) => (
    <div
      className="h-full flex flex-col justify-between py-5 px-3 select-none"
      style={{
        backgroundColor: 'var(--bg-sidebar)',
        color: 'var(--text-on-dark)',
      }}
    >
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between px-2 mb-8">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-sm"
              style={{ backgroundColor: '#6D8196', color: '#FFFFE3' }}
            >
              <Sprout className="w-5 h-5" />
            </div>
            {(!collapsed || isMobile) && (
              <div className="min-w-0">
                <span className="text-lg font-bold font-display tracking-tight block leading-tight text-[#FFFFE3]">
                  DailyMe
                </span>
                <span className="text-[11px] opacity-75 block truncate text-[#CBCBCB]">
                  Personal Growth
                </span>
              </div>
            )}
          </div>

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="p-2 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Close navigation menu"
            >
              <X className="w-5 h-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="hidden lg:flex p-1.5 rounded-full hover:bg-white/10 transition-colors cursor-pointer opacity-80 hover:opacity-100"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1.5" aria-label="Primary Navigation">
          {NAV_ITEMS.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => {
                if (isMobile) setMobileOpen(false);
              }}
              className={({ isActive }) =>
                `group flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-full text-sm font-medium transition-all duration-150 ${
                  isActive ? 'shadow-sm' : 'hover:bg-white/10'
                }`
              }
              style={({ isActive }) => ({
                backgroundColor: isActive ? 'var(--bg-sidebar-active)' : 'transparent',
                color: isActive ? '#FFFFFF' : '#EAEAD6',
              })}
              title={collapsed && !isMobile ? label : undefined}
            >
              <div className="flex items-center gap-3 min-w-0">
                <Icon className="w-[18px] h-[18px] shrink-0" />
                {(!collapsed || isMobile) && <span className="truncate">{label}</span>}
              </div>

              {(!collapsed || isMobile) && to === '/' && todaySummary.pending > 0 && (
                <span
                  className="px-2 py-0.5 rounded-full text-[11px] font-semibold"
                  style={{
                    backgroundColor: 'rgba(255, 255, 227, 0.16)',
                    color: '#FFFFE3',
                  }}
                >
                  {todaySummary.pending}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Bottom Streak / Tagline Pill */}
      <div className="px-1 pt-4 border-t border-white/10">
        {!collapsed || isMobile ? (
          <div
            className="rounded-2xl p-3.5"
            style={{ backgroundColor: 'rgba(255, 255, 227, 0.08)' }}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-medium text-[#CBCBCB]">Active Streak</span>
              <span
                className="px-2.5 py-0.5 rounded-full text-xs font-semibold"
                style={{ backgroundColor: '#6D8196', color: '#FFFFFF' }}
              >
                {currentStreak} {currentStreak === 1 ? 'day' : 'days'}
              </span>
            </div>
            <p className="text-[11px] leading-relaxed text-[#FFFFE3]/80">
              “Build better days, one routine at a time.”
            </p>
          </div>
        ) : (
          <div
            className="mx-auto w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold"
            style={{ backgroundColor: 'rgba(255, 255, 227, 0.12)', color: '#FFFFE3' }}
            title={`${currentStreak} day streak`}
          >
            {currentStreak}d
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 sticky top-0 h-screen ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#4A4A4A]/50 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl">
            {sidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}

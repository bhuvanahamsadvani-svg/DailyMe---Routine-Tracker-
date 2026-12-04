import {
  Bell,
  CheckCircle2,
  ChevronDown,
  LogOut,
  Menu,
  Search,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useDailyMe } from '../context/DailyMeContext';
import { ROUTINE_STATUSES } from '../data/mockData';
import { formatTime12h } from '../services/routineService';

const PAGE_TITLES = {
  '/': 'Dashboard',
  '/routines': 'My Routines',
  '/weekly-report': 'Weekly Report',
  '/monthly-report': 'Monthly Report',
  '/goals': 'My Goals',
  '/journal': 'My Journal',
  '/settings': 'Settings',
};

function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Header({ onOpenMobileMenu }) {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    todayDate,
    settings,
    searchQuery,
    setSearchQuery,
    todaySummary,
    routines,
    goals,
    journalEntries,
    updateRoutineStatus,
  } = useDailyMe();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchFocused(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const { user: authUser, logout } = useAuth();
  const pageTitle = PAGE_TITLES[location.pathname] || 'DailyMe';
  const userName = authUser?.name || settings?.profile?.name || 'Aarav Mehta';
  const initials = userName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const formattedDate = todayDate.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const pendingToday = todaySummary.items.filter(
    (item) => item.status === ROUTINE_STATUSES.PENDING
  );

  // Quick global search suggestions across routines, goals, and journal
  const q = searchQuery.trim().toLowerCase();
  const searchResults =
    q.length >= 2
      ? [
          ...routines
            .filter((r) => r.title.toLowerCase().includes(q) || r.category.toLowerCase().includes(q))
            .slice(0, 3)
            .map((r) => ({ id: r.id, title: r.title, type: 'Routine', to: '/routines' })),
          ...goals
            .filter((g) => g.title.toLowerCase().includes(q))
            .slice(0, 2)
            .map((g) => ({ id: g.id, title: g.title, type: 'Goal', to: '/goals' })),
          ...journalEntries
            .filter((j) => j.title.toLowerCase().includes(q) || j.content.toLowerCase().includes(q))
            .slice(0, 2)
            .map((j) => ({ id: j.id, title: j.title, type: 'Journal', to: '/journal' })),
        ]
      : [];

  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-md"
      style={{
        backgroundColor: 'rgba(255, 255, 227, 0.88)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
        {/* Left: Mobile menu toggle + Page Title & Greeting */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-full border transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1
                className="text-xl sm:text-2xl font-bold font-display tracking-tight truncate"
                style={{ color: 'var(--text-primary)' }}
              >
                {pageTitle}
              </h1>
              <span
                className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent-primary)',
                }}
              >
                {formattedDate}
              </span>
            </div>
            <p className="text-xs sm:text-sm truncate" style={{ color: 'var(--text-secondary)' }}>
              {getTimeGreeting()}, {userName.split(' ')[0]} —{' '}
              <span className="hidden md:inline">Build better days, one routine at a time.</span>
              <span className="md:hidden">{formattedDate}</span>
            </p>
          </div>
        </div>

        {/* Right: Search + Notifications + Profile */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Search Bar */}
          <div ref={searchRef} className="relative hidden md:block w-56 lg:w-68">
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--text-muted)' }}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              placeholder="Search routines, goals..."
              className="w-full pl-9 pr-8 py-2 rounded-full text-sm border outline-none transition-all"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: searchFocused ? 'var(--accent-primary)' : 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-black/5 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
              </button>
            )}

            {searchFocused && searchResults.length > 0 && (
              <div
                className="absolute left-0 right-0 mt-2 rounded-2xl border p-2 shadow-xl z-40"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <p
                  className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Quick Jump
                </p>
                {searchResults.map((item) => (
                  <button
                    key={`${item.type}-${item.id}`}
                    type="button"
                    onClick={() => {
                      navigate(item.to);
                      setSearchFocused(false);
                    }}
                    className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-left text-sm hover:bg-black/5 transition-colors cursor-pointer"
                  >
                    <span className="truncate font-medium" style={{ color: 'var(--text-primary)' }}>
                      {item.title}
                    </span>
                    <span
                      className="text-[11px] px-2 py-0.5 rounded-full shrink-0"
                      style={{
                        backgroundColor: 'var(--bg-secondary-card)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {item.type}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Notifications Dropdown */}
          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((o) => !o);
                setProfileOpen(false);
              }}
              className="relative w-10 h-10 rounded-full border flex items-center justify-center transition-colors cursor-pointer hover:border-[#6D8196]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {pendingToday.length > 0 && (
                <span
                  className="absolute top-2 right-2.5 w-2 h-2 rounded-full"
                  style={{ backgroundColor: 'var(--accent-primary)' }}
                />
              )}
            </button>

            {notifOpen && (
              <div
                className="absolute right-0 mt-2 w-80 rounded-2xl border p-4 shadow-xl z-40"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    Today’s Reminders
                  </h3>
                  <span
                    className="px-2.5 py-0.5 rounded-full text-xs font-medium"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      color: 'var(--accent-primary)',
                    }}
                  >
                    {pendingToday.length} pending
                  </span>
                </div>

                {pendingToday.length === 0 ? (
                  <p className="text-xs py-4 text-center" style={{ color: 'var(--text-secondary)' }}>
                    All scheduled routines for today are wrapped up.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {pendingToday.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 p-2.5 rounded-xl border"
                        style={{
                          backgroundColor: 'var(--bg-surface-tinted)',
                          borderColor: 'var(--border-subtle)',
                        }}
                      >
                        <div className="min-w-0">
                          <p
                            className="text-xs font-semibold truncate"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {item.title}
                          </p>
                          <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                            Scheduled at {formatTime12h(item.targetTime)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            updateRoutineStatus(
                              todaySummary.dateKey,
                              item.id,
                              ROUTINE_STATUSES.COMPLETED
                            )
                          }
                          className="p-1.5 rounded-full hover:bg-[#6D8196]/15 transition-colors cursor-pointer shrink-0"
                          title="Mark completed"
                          style={{ color: 'var(--accent-primary)' }}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* User Profile Dropdown */}
          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen((o) => !o);
                setNotifOpen(false);
              }}
              className="flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full border transition-colors cursor-pointer hover:border-[#6D8196]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: '#FFFFFF',
                }}
              >
                {initials}
              </div>
              <span
                className="hidden sm:inline text-sm font-medium max-w-[110px] truncate"
                style={{ color: 'var(--text-primary)' }}
              >
                {userName.split(' ')[0]}
              </span>
              <ChevronDown className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
            </button>

            {profileOpen && (
              <div
                className="absolute right-0 mt-2 w-52 rounded-2xl border p-2 shadow-xl z-40"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    logout();
                    navigate('/login', { replace: true });
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm hover:bg-black/5 transition-colors cursor-pointer text-left font-medium"
                  style={{ color: 'var(--text-primary)' }}
                >
                  <LogOut className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
                  <span>Log out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

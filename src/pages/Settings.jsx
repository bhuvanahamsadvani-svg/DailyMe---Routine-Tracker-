import { Bell, Clock, Download, Palette, RotateCcw, ShieldCheck, User } from 'lucide-react';
import { useState } from 'react';
import { useDailyMe } from '../context/DailyMeContext';
import { INITIAL_SETTINGS } from '../data/mockData';

function ToggleRow({ label, description, checked, onChange }) {
  return (
    <div
      className="flex items-center justify-between gap-4 py-3 border-b last:border-b-0"
      style={{ borderColor: 'var(--border-subtle)' }}
    >
      <div>
        <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
          {label}
        </p>
        {description && (
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            {description}
          </p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className="w-12 h-7 rounded-full p-1 transition-colors cursor-pointer shrink-0 flex items-center"
        style={{
          backgroundColor: checked ? 'var(--accent-primary)' : 'var(--color-soft-grey)',
          justifyContent: checked ? 'flex-end' : 'flex-start',
        }}
      >
        <span className="w-5 h-5 rounded-full bg-white shadow-sm block transition-transform" />
      </button>
    </div>
  );
}

export default function Settings() {
  const {
    settings,
    updateSettings,
    resetDemoData,
    routines,
    records,
    goals,
    journalEntries,
    showToast,
  } = useDailyMe();

  const [profileForm, setProfileForm] = useState(settings.profile);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!profileForm.name.trim()) {
      showToast('Display name cannot be empty.', 'error');
      return;
    }
    updateSettings((prev) => ({
      ...prev,
      profile: {
        ...profileForm,
        name: profileForm.name.trim(),
        email: profileForm.email.trim(),
        dailyTargetPercent: Math.max(10, Math.min(100, Number(profileForm.dailyTargetPercent) || 80)),
      },
    }));
  };

  const handleExportData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: 'DailyMe',
      routines,
      records,
      goals,
      journalEntries,
      settings,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dailyme-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Personal data exported as JSON.');
  };

  return (
    <div className="space-y-6 pb-8 max-w-5xl">
      {/* Personal Profile Details */}
      <section className="dm-card p-6 sm:p-7 space-y-5">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-2xl flex items-center justify-center"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
          >
            <User className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold font-display" style={{ color: 'var(--text-primary)' }}>
              Personal Profile Details
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Manage how your identity and daily streak goals appear across DailyMe.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Full Name</label>
              <input
                type="text"
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="dm-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Email Address</label>
              <input
                type="email"
                value={profileForm.email}
                onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                className="dm-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Role / Focus</label>
              <input
                type="text"
                value={profileForm.role}
                onChange={(e) => setProfileForm({ ...profileForm, role: e.target.value })}
                className="dm-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Daily Streak Threshold ({profileForm.dailyTargetPercent}%)
              </label>
              <input
                type="range"
                min="50"
                max="100"
                step="5"
                value={profileForm.dailyTargetPercent}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, dailyTargetPercent: Number(e.target.value) })
                }
                className="w-full accent-[#6D8196] mt-2 cursor-pointer"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Personal Growth Bio</label>
            <textarea
              rows={2}
              value={profileForm.bio}
              onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
              className="dm-input resize-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full text-sm font-semibold shadow-sm cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)', color: '#FFFFFF' }}
            >
              Save Profile
            </button>
          </div>
        </form>
      </section>

      {/* Theme & Surface Preferences */}
      <section className="dm-card p-6 sm:p-7 space-y-4">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-2xl flex items-center justify-center"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
          >
            <Palette className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold font-display" style={{ color: 'var(--text-primary)' }}>
              Theme Preferences
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Subtle canvas variations calibrated to the DailyMe colour palette.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {[
            {
              key: 'ivory',
              title: 'Warm Ivory Canvas',
              desc: 'Classic #FFFFE3 signature workspace background',
              swatch: '#FFFFE3',
            },
            {
              key: 'neutral',
              title: 'Soft Paper Neutral',
              desc: 'Muted warm-stone variation for low-glare reading',
              swatch: '#F6F6F0',
            },
          ].map((opt) => {
            const active = settings.theme.surfaceMode === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() =>
                  updateSettings((prev) => ({
                    ...prev,
                    theme: { ...prev.theme, surfaceMode: opt.key },
                  }))
                }
                className="flex items-center gap-3.5 p-4 rounded-2xl border text-left transition-all cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--accent-softer)' : 'var(--bg-surface)',
                  borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                }}
              >
                <span
                  className="w-9 h-9 rounded-full border shrink-0"
                  style={{ backgroundColor: opt.swatch, borderColor: 'var(--border-strong)' }}
                />
                <div>
                  <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {opt.title}
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {opt.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <ToggleRow
          label="Show Daily Motivation Card"
          description="Display curated mindfulness and consistency quotes on your Dashboard."
          checked={settings.theme.showMotivationalBanner}
          onChange={(val) =>
            updateSettings((prev) => ({
              ...prev,
              theme: { ...prev.theme, showMotivationalBanner: val },
            }))
          }
        />
      </section>

      {/* Notification & Reminder Preferences */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="dm-card p-6 space-y-2">
          <div className="flex items-center gap-3 mb-3">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
            >
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold font-display" style={{ color: 'var(--text-primary)' }}>
                Notifications
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Control digest and milestone alerts.
              </p>
            </div>
          </div>

          <ToggleRow
            label="Daily Morning Digest"
            description="Summary of scheduled routines each morning."
            checked={settings.notifications.dailyDigest}
            onChange={(val) =>
              updateSettings((prev) => ({
                ...prev,
                notifications: { ...prev.notifications, dailyDigest: val },
              }))
            }
          />
          <ToggleRow
            label="Streak Milestones"
            description="Celebrate 7, 14, and 30-day consistency streaks."
            checked={settings.notifications.streakMilestones}
            onChange={(val) =>
              updateSettings((prev) => ({
                ...prev,
                notifications: { ...prev.notifications, streakMilestones: val },
              }))
            }
          />
          <ToggleRow
            label="End-of-Day Summary"
            description="Review unfinished routines before midnight."
            checked={settings.notifications.missedRoutineSummary}
            onChange={(val) =>
              updateSettings((prev) => ({
                ...prev,
                notifications: { ...prev.notifications, missedRoutineSummary: val },
              }))
            }
          />
        </section>

        <section className="dm-card p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
            >
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold font-display" style={{ color: 'var(--text-primary)' }}>
                Routine Reminders
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Configure default lead times and quiet hours.
              </p>
            </div>
          </div>

          <ToggleRow
            label="Enable Routine Reminders"
            description="Show upcoming alerts in the header notification tray."
            checked={settings.reminders.enabled}
            onChange={(val) =>
              updateSettings((prev) => ({
                ...prev,
                reminders: { ...prev.reminders, enabled: val },
              }))
            }
          />

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Lead Time (mins)</label>
              <select
                value={settings.reminders.leadMinutes}
                onChange={(e) =>
                  updateSettings((prev) => ({
                    ...prev,
                    reminders: { ...prev.reminders, leadMinutes: Number(e.target.value) },
                  }))
                }
                className="dm-input"
              >
                <option value={5}>5 minutes before</option>
                <option value={10}>10 minutes before</option>
                <option value={15}>15 minutes before</option>
                <option value={30}>30 minutes before</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Quiet Hours Start</label>
              <input
                type="time"
                value={settings.reminders.quietHoursStart}
                onChange={(e) =>
                  updateSettings((prev) => ({
                    ...prev,
                    reminders: { ...prev.reminders, quietHoursStart: e.target.value },
                  }))
                }
                className="dm-input"
              />
            </div>
          </div>
        </section>
      </div>

      {/* Account & Data Management */}
      <section className="dm-card p-6 sm:p-7 space-y-4">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-2xl flex items-center justify-center"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
          >
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold font-display" style={{ color: 'var(--text-primary)' }}>
              Account &amp; Data Settings
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Local demo persistence is active. Ready for Spring Boot REST API sync.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={handleExportData}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold border hover:bg-black/5 transition-colors cursor-pointer"
            style={{ borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
          >
            <Download className="w-4 h-4" />
            <span>Export JSON Backup</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold border hover:bg-black/5 transition-colors cursor-pointer"
              style={{ borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Demo Data</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                Restore original sample data?
              </span>
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setProfileForm(INITIAL_SETTINGS.profile);
                  setConfirmReset(false);
                }}
                className="px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: '#4A4A4A', color: '#FFFFE3' }}
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-4 py-2 rounded-full text-xs font-medium border cursor-pointer"
                style={{ borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

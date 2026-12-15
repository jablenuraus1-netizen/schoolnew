import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { TopBar } from '../../components/TopBar';
import { getThemeById } from '../../data/themes';

export const StaffPortal: React.FC = () => {
  const { user, signOut, role, setRole } = useAuth();
  const [activeTab, setActiveTab] = useState<'attendance' | 'grades' | 'timetable'>('attendance');

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col">
      <TopBar
        activeView="overview"
        activeTheme={getThemeById('neural-kpi-dark')}
        onNavigate={() => {}}
        onOpenThemes={() => {}}
        onOpenMobileMenu={() => {}}
        onOpenAddStudent={() => {}}
        onSignOut={() => void signOut()}
        userName={user?.displayName ?? null}
        userRole={role}
        userEmail={user?.email ?? null}
      />
      <div className="bg-[var(--surface)] border-b border-[var(--border)] px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="px-3 py-1 bg-amber-500/10 text-amber-400 rounded-full text-xs font-semibold uppercase tracking-wider">
            Staff Portal
          </span>
          <span className="text-sm text-[var(--text-muted)]">Faculty Member: {user?.email || 'Staff'}</span>
        </div>
        <div className="flex items-center gap-2">
          <select 
            value={role} 
            onChange={(e) => setRole(e.target.value as any)} 
            className="bg-[var(--surface-2)] border border-[var(--border)] rounded-lg px-3 py-1 text-xs"
          >
            <option value="admin">Role: Admin</option>
            <option value="staff">Role: Staff</option>
            <option value="teacher">Role: Teacher</option>
            <option value="worker">Role: Worker</option>
            <option value="student">Role: Student</option>
            <option value="parent">Role: Parent</option>
          </select>
        </div>
      </div>

      <div className="flex border-b border-[var(--border)] bg-[var(--surface-2)] px-6 gap-6">
        <button 
          onClick={() => setActiveTab('attendance')}
          className={`py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'attendance' ? 'border-[var(--accent)] text-[var(--accent)]' : 'border-transparent text-[var(--text-muted)]'}`}
        >
          Attendance Entry
        </button>
        <button 
          onClick={() => setActiveTab('grades')}
          className={`py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'grades' ? 'border-[var(--accent)] text-[var(--accent)]' : 'border-transparent text-[var(--text-muted)]'}`}
        >
          Grade Entry
        </button>
        <button 
          onClick={() => setActiveTab('timetable')}
          className={`py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'timetable' ? 'border-[var(--accent)] text-[var(--accent)]' : 'border-transparent text-[var(--text-muted)]'}`}
        >
          Assigned Timetable
        </button>
      </div>

      <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
        {activeTab === 'attendance' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold font-display">Class Attendance Entry</h1>
            <div className="bg-[var(--surface)] p-6 rounded-[var(--radius)] border border-[var(--border)]">
              <p className="text-sm text-[var(--text-muted)] mb-4">Select course and mark student attendance for today's session.</p>
              <button className="px-4 py-2 bg-[var(--accent)] text-[var(--on-accent)] font-semibold rounded-xl text-sm">
                Save Attendance Batch
              </button>
            </div>
          </div>
        )}

        {activeTab === 'grades' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold font-display">Student Grade Entry</h1>
            <div className="bg-[var(--surface)] p-6 rounded-[var(--radius)] border border-[var(--border)]">
              <p className="text-sm text-[var(--text-muted)] mb-4">Input semester examination scores and continuous assessment marks.</p>
            </div>
          </div>
        )}

        {activeTab === 'timetable' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold font-display">Assigned Classes Timetable</h1>
            <div className="bg-[var(--surface)] p-6 rounded-[var(--radius)] border border-[var(--border)]">
              <p className="text-sm text-[var(--text-muted)]">Your teaching schedule and classroom assignments for the week.</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

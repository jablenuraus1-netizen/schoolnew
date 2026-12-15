import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { TopBar } from '../../components/TopBar';
import { getThemeById } from '../../data/themes';

export const ParentPortal: React.FC = () => {
  const { user, signOut, role, setRole } = useAuth();
  const [activeTab, setActiveTab] = useState<'child' | 'fees' | 'attendance' | 'announcements'>('child');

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
        userEmail={user?.email ?? null}
      />
      <div className="bg-[var(--surface)] border-b border-[var(--border)] px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="px-3 py-1 bg-purple-500/10 text-purple-400 rounded-full text-xs font-semibold uppercase tracking-wider">
            Parent Portal
          </span>
          <span className="text-sm text-[var(--text-muted)]">Guardian Account: {user?.email || 'Parent'}</span>
        </div>
        <div className="flex items-center gap-2">
          <select 
            value={role} 
            onChange={(e) => setRole(e.target.value as any)} 
            className="bg-[var(--surface-2)] border border-[var(--border)] rounded-lg px-3 py-1 text-xs"
          >
            <option value="admin">Role: Admin</option>
            <option value="staff">Role: Staff</option>
            <option value="student">Role: Student</option>
            <option value="parent">Role: Parent</option>
          </select>
        </div>
      </div>

      <div className="flex border-b border-[var(--border)] bg-[var(--surface-2)] px-6 gap-6">
        <button 
          onClick={() => setActiveTab('child')}
          className={`py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'child' ? 'border-[var(--accent)] text-[var(--accent)]' : 'border-transparent text-[var(--text-muted)]'}`}
        >
          Child Overview
        </button>
        <button 
          onClick={() => setActiveTab('fees')}
          className={`py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'fees' ? 'border-[var(--accent)] text-[var(--accent)]' : 'border-transparent text-[var(--text-muted)]'}`}
        >
          Fee Status & Invoices
        </button>
        <button 
          onClick={() => setActiveTab('attendance')}
          className={`py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'attendance' ? 'border-[var(--accent)] text-[var(--accent)]' : 'border-transparent text-[var(--text-muted)]'}`}
        >
          Attendance Records
        </button>
        <button 
          onClick={() => setActiveTab('announcements')}
          className={`py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'announcements' ? 'border-[var(--accent)] text-[var(--accent)]' : 'border-transparent text-[var(--text-muted)]'}`}
        >
          Announcements
        </button>
      </div>

      <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
        {activeTab === 'child' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold font-display">Enrolled Child Overview</h1>
            <div className="bg-[var(--surface)] p-6 rounded-[var(--radius)] border border-[var(--border)] flex items-center gap-6">
              <div className="w-20 h-20 rounded-full bg-[var(--surface-2)] flex items-center justify-center text-2xl font-bold text-[var(--accent)]">
                RK
              </div>
              <div>
                <h2 className="text-xl font-bold">Rayhan Kim</h2>
                <p className="text-sm text-[var(--text-muted)]">Grade 11 · Section A · ID: STU-2026-004</p>
                <div className="flex gap-4 mt-3">
                  <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 text-xs rounded-full">Status: Active & Enrolled</span>
                  <span className="px-3 py-1 bg-cyan-500/10 text-[var(--accent)] text-xs rounded-full">GPA: 3.92 / 4.00</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'fees' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold font-display">Fee Status & Ledger</h1>
            <div className="bg-[var(--surface)] p-6 rounded-[var(--radius)] border border-[var(--border)]">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <p className="text-sm text-[var(--text-muted)]">Current Term Balance</p>
                  <p className="text-2xl font-bold text-[var(--accent)]">৳ 0.00 (Fully Paid)</p>
                </div>
                <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 text-xs rounded-full">No Dues</span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'attendance' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold font-display">Attendance History</h1>
            <div className="bg-[var(--surface)] p-6 rounded-[var(--radius)] border border-[var(--border)]">
              <p className="text-sm text-[var(--text-muted)]">Rayhan Kim has maintained an exceptional 98.5% attendance record this term.</p>
            </div>
          </div>
        )}

        {activeTab === 'announcements' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold font-display">Parent Announcements</h1>
            <div className="bg-[var(--surface)] p-6 rounded-[var(--radius)] border border-[var(--border)]">
              <h3 className="font-semibold text-lg text-[var(--accent)]">Parent-Teacher Conference Scheduled</h3>
              <p className="text-sm text-[var(--text-muted)] mt-1">Join us this Friday at 4:00 PM in the Main Auditorium for term progress reviews.</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

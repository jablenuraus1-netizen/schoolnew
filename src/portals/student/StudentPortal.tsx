import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { TopBar } from '../../components/TopBar';
import { getThemeById } from '../../data/themes';

export const StudentPortal: React.FC = () => {
  const { user, signOut, role, setRole } = useAuth();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'grades' | 'attendance' | 'announcements'>('dashboard');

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
          <span className="px-3 py-1 bg-cyan-500/10 text-[var(--accent)] rounded-full text-xs font-semibold uppercase tracking-wider">
            Student Portal
          </span>
          <span className="text-sm text-[var(--text-muted)]">Welcome, {user?.displayName || user?.email || 'Student'}</span>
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
          onClick={() => setActiveTab('dashboard')}
          className={`py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'dashboard' ? 'border-[var(--accent)] text-[var(--accent)]' : 'border-transparent text-[var(--text-muted)]'}`}
        >
          Dashboard & Timetable
        </button>
        <button 
          onClick={() => setActiveTab('grades')}
          className={`py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'grades' ? 'border-[var(--accent)] text-[var(--accent)]' : 'border-transparent text-[var(--text-muted)]'}`}
        >
          My Grades
        </button>
        <button 
          onClick={() => setActiveTab('attendance')}
          className={`py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'attendance' ? 'border-[var(--accent)] text-[var(--accent)]' : 'border-transparent text-[var(--text-muted)]'}`}
        >
          My Attendance
        </button>
        <button 
          onClick={() => setActiveTab('announcements')}
          className={`py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'announcements' ? 'border-[var(--accent)] text-[var(--accent)]' : 'border-transparent text-[var(--text-muted)]'}`}
        >
          Announcements
        </button>
      </div>

      <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold font-display">Student Dashboard</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[var(--surface)] p-6 rounded-[var(--radius)] border border-[var(--border)]">
                <h3 className="text-lg font-semibold mb-4">Today's Timetable</h3>
                <div className="space-y-3">
                  <div className="p-3 bg-[var(--surface-2)] rounded-xl flex justify-between items-center">
                    <div>
                      <p className="font-semibold">Advanced Mathematics</p>
                      <p className="text-xs text-[var(--text-muted)]">08:30 AM - 10:00 AM · Room 302</p>
                    </div>
                    <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 text-xs rounded-full">Scheduled</span>
                  </div>
                  <div className="p-3 bg-[var(--surface-2)] rounded-xl flex justify-between items-center">
                    <div>
                      <p className="font-semibold">Physics Laboratory</p>
                      <p className="text-xs text-[var(--text-muted)]">10:15 AM - 11:45 AM · Lab 2</p>
                    </div>
                    <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 text-xs rounded-full">Scheduled</span>
                  </div>
                </div>
              </div>
              <div className="bg-[var(--surface)] p-6 rounded-[var(--radius)] border border-[var(--border)]">
                <h3 className="text-lg font-semibold mb-4">Latest Grades Summary</h3>
                <div className="space-y-3">
                  <div className="p-3 bg-[var(--surface-2)] rounded-xl flex justify-between items-center">
                    <span>Mathematics Midterm</span>
                    <span className="font-bold text-[var(--accent)]">94% (A+)</span>
                  </div>
                  <div className="p-3 bg-[var(--surface-2)] rounded-xl flex justify-between items-center">
                    <span>Physics Quiz 3</span>
                    <span className="font-bold text-[var(--accent)]">88% (A)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'grades' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold font-display">My Academic Grades</h1>
            <div className="bg-[var(--surface)] p-6 rounded-[var(--radius)] border border-[var(--border)]">
              <p className="text-[var(--text-muted)]">All graded assignments and examinations for the current semester are listed below.</p>
              <div className="mt-4 space-y-3">
                <div className="p-4 bg-[var(--surface-2)] rounded-xl flex justify-between items-center">
                  <div>
                    <h4 className="font-semibold">Calculus II Final Exam</h4>
                    <p className="text-xs text-[var(--text-muted)]">Semester 1 · Weight: 40%</p>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold text-[var(--accent)]">92 / 100</span>
                    <p className="text-xs text-emerald-400">Passed (A)</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'attendance' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold font-display">My Attendance Record</h1>
            <div className="bg-[var(--surface)] p-6 rounded-[var(--radius)] border border-[var(--border)]">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-sm text-[var(--text-muted)]">Overall Attendance Rate</p>
                  <p className="text-3xl font-bold text-emerald-400">98.5%</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-[var(--text-muted)]">Present / Total Days</p>
                  <p className="text-lg font-semibold">132 / 134</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'announcements' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold font-display">Campus Announcements</h1>
            <div className="space-y-4">
              <div className="bg-[var(--surface)] p-6 rounded-[var(--radius)] border border-[var(--border)]">
                <h3 className="font-semibold text-lg text-[var(--accent)]">Winter Semester Examination Schedule Released</h3>
                <p className="text-sm text-[var(--text-muted)] mt-1">Please check your student portal timetable for exact room allocations and exam guidelines.</p>
                <span className="inline-block mt-3 text-xs text-[var(--text-muted)]">Posted 2 days ago</span>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

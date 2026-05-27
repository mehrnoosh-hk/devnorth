/**
 * UserDashboard Component
 *
 * Main dashboard for regular users to take assessments and view their history.
 * Fetches competencies and assessment history from backend.
 */

import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Trash2,
  Calendar,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
} from 'lucide-react';
import { MatrixCard } from './MatrixCard';
import { CompetencyRadar } from './CompetencyRadar';
import { SkillCard } from './SkillCard';
import { InterviewSimulator } from './InterviewSimulator';
import { Modal } from './Modal';
import { Sidebar } from './Sidebar';
import { useAuth } from '../contexts/AuthContext';
import { getCompetencies } from '../services/competencyService';
import { getAssessmentHistory, deleteAssessment, startAssessment } from '../services/assessmentService';
import type { Competency, InterviewSession, ViewState } from '../types';

export const UserDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [view, setView] = useState<ViewState>('DASHBOARD');
  const [roleTitle, setRoleTitle] = useState('Senior Backend Engineer');
  const [competencies, setCompetencies] = useState<Competency[]>([]);
  const [history, setHistory] = useState<InterviewSession[]>([]);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isRadarModalOpen, setIsRadarModalOpen] = useState(false);

  // Loading and error states
  const [isLoadingCompetencies, setIsLoadingCompetencies] = useState(true);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Interview state
  const [generatingId, setGeneratingId] = useState<string | null>(null);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [activeCompetency, setActiveCompetency] = useState<Competency | null>(null);
  const [initialQuestionData, setInitialQuestionData] = useState<{
    question: string;
    questionNumber: number;
    totalQuestions: number;
    hasMore: boolean;
  } | null>(null);

  /**
   * Fetch competencies from backend on mount
   */
  useEffect(() => {
    const fetchCompetencies = async () => {
      setIsLoadingCompetencies(true);
      setError(null);
      try {
        const data = await getCompetencies();
        setCompetencies(data);
      } catch (err: any) {
        // Handle 404 gracefully during development
        if (err.statusCode === 404) {
          console.warn('Competencies endpoint not yet implemented');
          setCompetencies([]);
        } else {
          setError(err.message || 'Failed to load competencies');
        }
      } finally {
        setIsLoadingCompetencies(false);
      }
    };

    fetchCompetencies();
  }, []);

  /**
   * Fetch assessment history from backend
   */
  useEffect(() => {
    const fetchHistory = async () => {
      setIsLoadingHistory(true);
      try {
        const data = await getAssessmentHistory();
        setHistory(data);
      } catch (err: any) {
        // Handle 404 gracefully during development
        if (err.statusCode === 404) {
          console.warn('Assessment history endpoint not yet implemented');
          setHistory([]);
        } else {
          console.error('Failed to load history:', err);
        }
      } finally {
        setIsLoadingHistory(false);
      }
    };

    fetchHistory();
  }, []);

  /**
   * Track which competencies have been assessed
   */
  const assessedCompetencyIds = useMemo(() => {
    return new Set(history.filter(s => s.isComplete).map(s => s.competency.id));
  }, [history]);

  /**
   * Start new assessment
   */
  const handleStartInterview = async (competency: Competency) => {
    setGeneratingId(competency.id);
    setError(null);
    try {
      const response = await startAssessment({
        competencyId: competency.id,
        roleTitle,
      });

      // Store competency and initial question data for InterviewSimulator
      setActiveCompetency(competency);
      setInitialQuestionData({
        question: response.question,
        questionNumber: response.questionNumber,
        totalQuestions: response.totalQuestions,
        hasMore: response.hasMore,
      });

      // Set active session ID to open InterviewSimulator
      setActiveSessionId(response.sessionId);
    } catch (err: any) {
      setError(err.message || 'Failed to start assessment');
      alert('Failed to start assessment. Please try again.');
    } finally {
      setGeneratingId(null);
    }
  };

  /**
   * Handle assessment completion
   */
  const handleAssessmentComplete = async () => {
    setActiveSessionId(null);
    setActiveCompetency(null);
    setInitialQuestionData(null);

    // Refresh history to show new completed assessment
    try {
      const data = await getAssessmentHistory();
      setHistory(data);
    } catch (err: any) {
      // Handle 404 gracefully during development
      if (err.statusCode !== 404) {
        console.error('Failed to refresh history:', err);
      }
    }
  };

  /**
   * Delete assessment from history
   */
  const handleDeleteHistory = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();

    if (!confirm('Are you sure you want to delete this assessment?')) {
      return;
    }

    try {
      await deleteAssessment(id);
      setHistory(history.filter(s => s.id !== id));
    } catch (err: any) {
      alert('Failed to delete assessment');
    }
  };

  /**
   * Open completed assessment for review
   */
  const handleOpenHistory = (session: InterviewSession) => {
    setActiveSessionId(session.id || null);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-brand-black text-slate-100 antialiased overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        view={view}
        setView={setView}
        history={history}
        isSidebarCollapsed={isSidebarCollapsed}
      />

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-brand-forest/10 via-brand-black to-brand-black">
        {view === 'DASHBOARD' ? (
          <>
            {/* Header */}
            <header className="sticky top-0 z-20 bg-brand-black/90 backdrop-blur-xl border-b border-brand-forest/20 px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 h-[88px]">
              <div className="flex items-center gap-4">
                {/* Sidebar Toggle */}
                <button
                  onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                  className="text-brand-turquoise hover:text-brand-aqua p-3 rounded-lg hover:bg-brand-forest/20 transition-all border border-brand-forest/20 shadow-md bg-brand-black/40 shrink-0"
                  title={isSidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
                >
                  {isSidebarCollapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
                </button>

                <div className="space-y-1 group">
                  <label className="block text-[10px] font-extrabold text-brand-turquoise uppercase tracking-wider mb-1 opacity-70 group-hover:opacity-100 transition-opacity">
                    Strategic Objective
                  </label>
                  <input
                    type="text"
                    value={roleTitle}
                    onChange={(e) => setRoleTitle(e.target.value)}
                    className="text-2xl font-bold bg-transparent border-none focus:ring-0 p-0 text-white placeholder-brand-forest/30 w-full sm:w-auto tracking-tight"
                  />
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right mr-2">
                  <p className="text-xs text-brand-forest">Logged in as</p>
                  <p className="text-sm font-bold text-white">
                    {user?.firstName && user?.lastName
                      ? `${user.firstName} ${user.lastName}`
                      : user?.email}
                  </p>
                </div>
                <button
                  onClick={async () => {
                    await logout();
                    navigate('/login');
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-brand-forest/20 hover:bg-brand-forest/30 text-brand-aqua font-semibold rounded-lg transition-all border border-brand-forest/30"
                  title="Logout"
                >
                  <LogOut size={16} />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            </header>

            {/* Error Message */}
            {error && (
              <div className="mx-8 mt-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400">
                {error}
              </div>
            )}

            {/* Dashboard Content */}
            <div className="p-8 max-w-7xl mx-auto space-y-10">
              {/* Matrix Card and Radar */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
                <MatrixCard roleTitle={roleTitle} />
                <div className="lg:col-span-1">
                  <CompetencyRadar
                    competencies={competencies}
                    onClick={() => setIsRadarModalOpen(true)}
                  />
                </div>
              </div>

              {/* Competencies Grid */}
              {isLoadingCompetencies ? (
                <div className="flex items-center justify-center py-32">
                  <div className="text-center">
                    <div className="w-12 h-12 border-4 border-brand-aqua/30 border-t-brand-aqua rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-brand-forest">Loading competencies...</p>
                  </div>
                </div>
              ) : competencies.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-32 text-center space-y-6">
                  <div className="w-20 h-20 bg-brand-forest/20 text-brand-turquoise rounded-lg flex items-center justify-center border border-brand-forest/30">
                    <BookOpen size={40} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">No Competencies Available</h3>
                    <p className="text-brand-forest mt-2">
                      Contact your administrator to add competencies.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pb-32">
                  {competencies.map((competency) => (
                    <div key={competency.id} className="relative group/card h-full">
                      <SkillCard
                        competency={competency}
                        onEdit={() => {}} // Users can't edit
                        onGenerate={handleStartInterview}
                        loading={generatingId === competency.id}
                        isAssessed={assessedCompetencyIds.has(competency.id)}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          /* History View */
          <div className="p-8 max-w-5xl mx-auto space-y-10">
            <div className="flex items-end justify-between border-b border-brand-forest/20 pb-8">
              <div className="space-y-3">
                <h2 className="text-4xl font-bold text-white tracking-tight">Practice Logs</h2>
                <p className="text-brand-turquoise font-medium text-lg opacity-80">
                  Chronological analysis of evaluation performance.
                </p>
              </div>
            </div>

            {isLoadingHistory ? (
              <div className="flex items-center justify-center py-32">
                <div className="text-center">
                  <div className="w-12 h-12 border-4 border-brand-aqua/30 border-t-brand-aqua rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-brand-forest">Loading history...</p>
                </div>
              </div>
            ) : history.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-48 text-center space-y-8">
                <div className="w-24 h-24 bg-brand-forest/20 text-brand-turquoise rounded-lg flex items-center justify-center border border-brand-forest/30 shadow-lg animate-pulse">
                  <BookOpen size={48} />
                </div>
                <div className="space-y-3">
                  <h3 className="text-2xl font-bold text-white tracking-tight">
                    No active records found
                  </h3>
                  <p className="text-slate-500 max-w-xs mx-auto">
                    Simulation results will be logged here for performance benchmarking.
                  </p>
                </div>
                <button
                  onClick={() => setView('DASHBOARD')}
                  className="px-12 py-5 bg-brand-aqua text-brand-black font-bold uppercase tracking-wider text-[11px] rounded-lg shadow-glow-aqua hover:scale-105 transition-all"
                >
                  Initiate Practice
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 pb-20">
                {history.map((session, idx) => {
                  const avg =
                    session.feedbacks.reduce((a, b) => a + (b?.score || 0), 0) /
                    (session.feedbacks.length || 1);
                  const date = session.timestamp
                    ? new Date(session.timestamp).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })
                    : 'Archive';

                  return (
                    <div
                      key={session.id || idx}
                      onClick={() => handleOpenHistory(session)}
                      className="bg-brand-black/60 rounded-lg border border-brand-forest/20 p-6 flex items-center gap-6 cursor-pointer hover:border-brand-aqua/40 hover:bg-brand-black transition-all group relative overflow-hidden"
                    >
                      <div className="absolute top-0 left-0 w-[3px] h-full bg-brand-aqua opacity-0 group-hover:opacity-100 transition-all duration-500" />

                      <div className="w-20 h-20 bg-brand-forest/20 rounded-lg flex flex-col items-center justify-center text-brand-aqua shrink-0 border border-brand-forest/30 group-hover:bg-brand-aqua group-hover:text-brand-black transition-all duration-300">
                        <span className="text-xl font-bold">{avg.toFixed(1)}</span>
                        <span className="text-[9px] font-bold uppercase tracking-wide opacity-60">
                          Score
                        </span>
                      </div>

                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-center gap-4">
                          <span className="px-3 py-1 bg-brand-forest/30 text-[9px] font-bold text-brand-turquoise rounded-md uppercase tracking-wide border border-brand-turquoise/20">
                            {session.competency.category}
                          </span>
                          <span className="flex items-center gap-1.5 text-[11px] text-slate-400 font-bold">
                            <Calendar size={14} className="opacity-50" />
                            {date}
                          </span>
                        </div>
                        <h3 className="text-xl font-bold text-white truncate tracking-tight group-hover:text-brand-aqua transition-colors">
                          {session.competency.name}
                        </h3>
                        <p className="text-sm text-slate-400 font-medium">{session.roleTitle}</p>
                      </div>

                      <div className="flex items-center gap-4">
                        <button
                          onClick={(e) => handleDeleteHistory(session.id || '', e)}
                          className="p-4 text-slate-600 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                        >
                          <Trash2 size={24} />
                        </button>
                        <ChevronRight
                          className="text-brand-forest group-hover:text-brand-aqua transition-all group-hover:translate-x-1"
                          size={32}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modals */}
      {activeSessionId && (
        <InterviewSimulator
          sessionId={activeSessionId}
          competency={activeCompetency}
          initialQuestionData={initialQuestionData}
          onClose={() => {
            setActiveSessionId(null);
            setActiveCompetency(null);
            setInitialQuestionData(null);
          }}
          onComplete={handleAssessmentComplete}
        />
      )}

      <Modal
        isOpen={isRadarModalOpen}
        onClose={() => setIsRadarModalOpen(false)}
        className="w-full max-w-5xl aspect-square md:aspect-video"
      >
        <div className="w-full h-full">
          <CompetencyRadar competencies={competencies} />
        </div>
      </Modal>
    </div>
  );
};

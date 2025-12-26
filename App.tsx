import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  Target,
  Settings,
  Sparkles,
  BookOpen,
  History as HistoryIcon,
  Trash2,
  Calendar,
  ChevronRight,
  Plus,
  Edit2,
  ChevronDown,
  ChevronUp,
  PanelLeftClose,
  PanelLeftOpen
} from 'lucide-react';
import { CompetencyRadar } from './components/CompetencyRadar';
import { SkillCard } from './components/SkillCard';
import { InterviewSimulator } from './components/InterviewSimulator';
import { AddSkillModal } from './components/AddSkillModal';
import { EditMatrixModal } from './components/EditMatrixModal';
import { DEFAULT_SKILLS } from './constants';
import { Skill, Category, InterviewSession, EvaluationFeedback, ViewState } from './types';
import { generateInterviewGuide } from './services/geminiService';

const STORAGE_KEY = 'techlead_scout_history';
const SKILLS_STORAGE_KEY = 'techlead_scout_skills';
const MATRIX_CONFIG_KEY = 'techlead_scout_matrix_config';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('DASHBOARD');
  const [roleTitle, setRoleTitle] = useState('Senior Backend Engineer');
  const [skills, setSkills] = useState<Skill[]>(DEFAULT_SKILLS);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [history, setHistory] = useState<InterviewSession[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<Skill | undefined>(undefined);
  const [isEditMatrixModalOpen, setIsEditMatrixModalOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const [matrixTitle, setMatrixTitle] = useState('Requirement Matrix');
  const [matrixDescription, setMatrixDescription] = useState('Define your organizational benchmarks. Adjust importance levels and initiate analysis simulations to identify skill gaps. Define your organizational benchmarks. Adjust importance levels and initiate analysis simulations to identify skill gaps.');
  const [isDescExpanded, setIsDescExpanded] = useState(false);

  const [generatingId, setGeneratingId] = useState<string | null>(null);
  const [interviewSession, setInterviewSession] = useState<InterviewSession | null>(null);

  useEffect(() => {
    const savedHistory = localStorage.getItem(STORAGE_KEY);
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }

    const savedSkills = localStorage.getItem(SKILLS_STORAGE_KEY);
    if (savedSkills) {
      try {
        setSkills(JSON.parse(savedSkills));
      } catch (e) {
        console.error("Failed to parse skills", e);
      }
    }

    const savedMatrixConfig = localStorage.getItem(MATRIX_CONFIG_KEY);
    if (savedMatrixConfig) {
      try {
        const config = JSON.parse(savedMatrixConfig);
        setMatrixTitle(config.title);
        setMatrixDescription(config.description);
      } catch (e) {
        console.error("Failed to parse matrix config", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(SKILLS_STORAGE_KEY, JSON.stringify(skills));
  }, [skills]);

  // Track which skills have been assessed at least once
  const assessedSkillIds = useMemo(() => {
    return new Set(history.filter(s => s.isComplete).map(s => s.skill.id));
  }, [history]);

  const saveToHistory = (session: InterviewSession) => {
    const updated = [session, ...history];
    setHistory(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const deleteFromHistory = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = history.filter(s => s.id !== id);
    setHistory(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const categories = ['All', ...Object.values(Category)];

  const filteredSkills = selectedCategory === 'All'
    ? skills
    : skills.filter(s => s.category === selectedCategory);

  const handleStartInterview = async (skill: Skill) => {
    setGeneratingId(skill.id);
    try {
      const guide = await generateInterviewGuide(roleTitle, skill);
      setInterviewSession({
        id: Math.random().toString(36).substr(2, 9),
        skill,
        roleTitle,
        questions: guide.questions,
        criteria: guide.criteria,
        currentIndex: 0,
        answers: new Array(guide.questions.length).fill(''),
        feedbacks: [],
        isComplete: false,
        timestamp: Date.now()
      });
    } catch (e) {
      console.error(e);
      alert("Failed to start session. Check your API key.");
    } finally {
      setGeneratingId(null);
    }
  };

  const handleFinishSession = (feedbacks: EvaluationFeedback[]) => {
    if (!interviewSession) return;
    const completedSession = {
      ...interviewSession,
      feedbacks,
      isComplete: true
    };
    setInterviewSession(completedSession);
    saveToHistory(completedSession);
  };

  const handleAddSkill = (skill: Skill) => {
    if (editingSkill) {
      setSkills(skills.map(s => s.id === skill.id ? skill : s));
    } else {
      setSkills([...skills, skill]);
    }
    setIsAddModalOpen(false);
    setEditingSkill(undefined);
  };

  const handleEditSkillRequest = (skill: Skill) => {
    setEditingSkill(skill);
    setIsAddModalOpen(true);
  };

  const handleSaveMatrixConfig = (title: string, description: string) => {
    setMatrixTitle(title);
    setMatrixDescription(description);
    localStorage.setItem(MATRIX_CONFIG_KEY, JSON.stringify({ title, description }));
    setIsEditMatrixModalOpen(false);
  };

  const openHistoryItem = (session: InterviewSession) => {
    setInterviewSession(session);
  };

  const truncatedDescription = matrixDescription.length > 160 && !isDescExpanded
    ? matrixDescription.slice(0, 160) + '...'
    : matrixDescription;

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-brand-black text-slate-100 antialiased overflow-hidden">

      {/* Sidebar */}
      <aside className={`relative flex flex-col bg-brand-black border-r border-brand-forest/20 flex-shrink-0 z-30 shadow-lg transition-all duration-300 ease-in-out ${isSidebarCollapsed ? 'w-20' : 'w-full md:w-72'}`}>

        <div className={`p-6 border-b border-brand-forest/20 flex flex-col transition-all duration-300 ${isSidebarCollapsed ? 'items-center px-0' : 'items-start'}`}>
          <div className={`flex items-center justify-between w-full ${isSidebarCollapsed ? 'flex-col gap-4' : ''}`}>
            <div className={`flex items-center gap-3 text-brand-aqua group cursor-default ${isSidebarCollapsed ? 'justify-center' : ''}`}>
              <div className={`bg-brand-forest/40 p-2 rounded-lg border border-brand-aqua/20 group-hover:border-brand-aqua/50 transition-colors shrink-0`}>
                <Target size={26} />
              </div>
              {!isSidebarCollapsed && (
                <span className="font-bold text-xl tracking-tight group-hover:text-white transition-colors">DevNorth</span>
              )}
            </div>
          </div>
          {!isSidebarCollapsed && (
            <p className="text-[10px] text-brand-turquoise font-extrabold uppercase tracking-wider mt-3 opacity-80">Engineering Competency Assessment Tool</p>
          )}
        </div>

        <nav className={`p-4 space-y-2 flex-1 ${isSidebarCollapsed ? 'px-3' : ''}`}>
          <button
            onClick={() => setView('DASHBOARD')}
            className={`flex items-center w-full rounded-lg transition-all duration-300 ${isSidebarCollapsed ? 'justify-center p-4' : 'gap-4 px-5 py-4 text-sm font-semibold'} ${view === 'DASHBOARD' ? 'bg-brand-aqua text-brand-black shadow-glow-aqua' : 'text-slate-400 hover:bg-brand-forest/30 hover:text-brand-aqua'
              }`}
            title={isSidebarCollapsed ? "Competency Map" : ""}
          >
            <Users size={20} className="shrink-0" />
            {!isSidebarCollapsed && <span>Competency Map</span>}
          </button>
          <button
            onClick={() => setView('HISTORY')}
            className={`flex items-center w-full rounded-lg transition-all duration-300 relative ${isSidebarCollapsed ? 'justify-center p-4' : 'gap-4 px-5 py-4 text-sm font-semibold'} ${view === 'HISTORY' ? 'bg-brand-aqua text-brand-black shadow-glow-aqua' : 'text-slate-400 hover:bg-brand-forest/30 hover:text-brand-aqua'
              }`}
            title={isSidebarCollapsed ? "Practice Logs" : ""}
          >
            <HistoryIcon size={20} className="shrink-0" />
            {!isSidebarCollapsed && (
              <>
                <span>Practice Logs</span>
                {history.length > 0 && (
                  <span className={`ml-auto px-2 py-0.5 text-[10px] rounded-md font-bold ${view === 'HISTORY' ? 'bg-brand-black text-brand-aqua' : 'bg-brand-forest text-brand-aqua'}`}>
                    {history.length}
                  </span>
                )}
              </>
            )}
            {isSidebarCollapsed && history.length > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 bg-brand-aqua rounded-full shadow-glow-aqua" />
            )}
          </button>
          <button
            className={`flex items-center w-full rounded-lg transition-all duration-300 opacity-40 cursor-not-allowed ${isSidebarCollapsed ? 'justify-center p-4' : 'gap-4 px-5 py-4 text-sm font-semibold'} text-slate-600`}
            title={isSidebarCollapsed ? "Configuration" : ""}
          >
            <Settings size={20} className="shrink-0" />
            {!isSidebarCollapsed && <span>Configuration</span>}
          </button>
        </nav>

        <div className={`p-5 transition-all duration-300 ${isSidebarCollapsed ? 'p-2' : ''}`}>
          <div className={`bg-brand-forest/20 rounded-lg border border-brand-turquoise/20 shadow-md overflow-hidden relative group transition-all duration-300 ${isSidebarCollapsed ? 'p-3 flex justify-center' : 'p-5'}`}>
            <div className="absolute -top-10 -right-10 w-24 h-24 bg-brand-aqua/5 blur-3xl group-hover:bg-brand-aqua/10 transition-colors" />
            <div className={`flex items-center ${isSidebarCollapsed ? 'justify-center' : 'gap-2 mb-3'}`}>
              <Sparkles size={16} className="text-brand-aqua animate-pulse shrink-0" />
              {!isSidebarCollapsed && (
                <span className="font-extrabold text-[10px] uppercase tracking-wide text-brand-turquoise">AI Intelligence</span>
              )}
            </div>
            {!isSidebarCollapsed && (
              <p className="text-[11px] text-slate-400 leading-relaxed font-medium">
                Evaluations calibrated against <span className="text-brand-aqua">Staff+ standards</span>. Data persists locally.
              </p>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-brand-forest/10 via-brand-black to-brand-black">
        {view === 'DASHBOARD' ? (
          <>
            <header className="sticky top-0 z-20 bg-brand-black/90 backdrop-blur-xl border-b border-brand-forest/20 px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                {/* Sidebar Toggle - Moved to Upper Left of Main Panel (next to Strategic Objective) */}
                <button
                  onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                  className="text-brand-turquoise hover:text-brand-aqua p-3 rounded-lg hover:bg-brand-forest/20 transition-all border border-brand-forest/20 shadow-md bg-brand-black/40 shrink-0"
                  title={isSidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
                >
                  {isSidebarCollapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
                </button>

                <div className="space-y-1 group">
                  <label className="block text-[10px] font-extrabold text-brand-turquoise uppercase tracking-wider mb-1 opacity-70 group-hover:opacity-100 transition-opacity">Strategic Objective</label>
                  <input
                    type="text"
                    value={roleTitle}
                    onChange={(e) => setRoleTitle(e.target.value)}
                    className="text-2xl font-bold bg-transparent border-none focus:ring-0 p-0 text-white placeholder-brand-forest/30 w-full sm:w-auto tracking-tight"
                  />
                </div>
              </div>

              <div className="flex items-center gap-4">
                <button
                  onClick={() => {
                    setEditingSkill(undefined);
                    setIsAddModalOpen(true);
                  }}
                  className="flex items-center gap-3 px-6 py-3 bg-brand-aqua text-brand-black font-bold uppercase tracking-wide text-xs rounded-lg hover:bg-white hover:shadow-glow-aqua transition-all duration-300 active:scale-95 shadow-md"
                >
                  <Plus size={18} />
                  New Competency
                </button>
              </div>
            </header>

            <div className="p-8 max-w-7xl mx-auto space-y-10">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
                <div className="lg:col-span-2 bg-brand-black/60 rounded-lg shadow-lg border border-brand-forest/30 p-8 flex flex-col relative group overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-brand-aqua/50 via-brand-forest/50 to-transparent" />

                  <button
                    onClick={() => setIsEditMatrixModalOpen(true)}
                    className="absolute top-6 right-6 p-3 bg-brand-forest/20 text-brand-turquoise hover:text-brand-aqua hover:bg-brand-forest/40 rounded-lg transition-all shadow-md border border-brand-forest/30 z-10"
                  >
                    <Edit2 size={18} />
                  </button>

                  <div className="space-y-4 mb-8">
                    <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-3">
                      {matrixTitle}
                    </h2>
                    <div className="relative">
                      <p className="text-slate-300 font-medium leading-relaxed text-lg max-w-2xl transition-all duration-300">
                        {truncatedDescription}
                        {matrixDescription.length > 160 && (
                          <button
                            onClick={() => setIsDescExpanded(!isDescExpanded)}
                            className="ml-2 text-brand-aqua hover:text-white text-sm font-bold uppercase tracking-wide inline-flex items-center gap-1 group/more"
                          >
                            {isDescExpanded ? 'See less' : 'See more'}
                            {isDescExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} className="group-hover/more:translate-y-0.5 transition-transform" />}
                          </button>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 mt-auto">
                    {categories.map(cat => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-6 py-3 rounded-lg text-[10px] font-bold uppercase tracking-wide transition-all duration-300 border ${selectedCategory === cat
                          ? 'bg-brand-turquoise text-white shadow-glow-teal border-brand-aqua/30'
                          : 'bg-brand-forest/20 text-brand-turquoise border-brand-forest/40 hover:bg-brand-forest/40 hover:text-brand-aqua'
                          }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-1">
                  <CompetencyRadar skills={skills} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pb-32">
                {filteredSkills.map(skill => (
                  <div key={skill.id} className="relative group/card h-full">
                    <SkillCard
                      skill={skill}
                      onEdit={handleEditSkillRequest}
                      onGenerate={handleStartInterview}
                      loading={generatingId === skill.id}
                      isAssessed={assessedSkillIds.has(skill.id)}
                    />
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          /* History View */
          <div className="p-8 max-w-5xl mx-auto space-y-10">
            <div className="flex items-end justify-between border-b border-brand-forest/20 pb-8">
              <div className="space-y-3">
                <h2 className="text-4xl font-bold text-white tracking-tight">Practice Logs</h2>
                <p className="text-brand-turquoise font-medium text-lg opacity-80">Chronological analysis of evaluation performance.</p>
              </div>
            </div>

            {history.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-48 text-center space-y-8">
                <div className="w-24 h-24 bg-brand-forest/20 text-brand-turquoise rounded-lg flex items-center justify-center border border-brand-forest/30 shadow-lg animate-pulse">
                  <BookOpen size={48} />
                </div>
                <div className="space-y-3">
                  <h3 className="text-2xl font-bold text-white tracking-tight">No active records found</h3>
                  <p className="text-slate-500 max-w-xs mx-auto">Simulation results will be logged here for performance benchmarking.</p>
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
                  const avg = session.feedbacks.reduce((a, b) => a + (b?.score || 0), 0) / (session.feedbacks.length || 1);
                  const date = session.timestamp ? new Date(session.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'Archive';

                  return (
                    <div
                      key={session.id || idx}
                      onClick={() => openHistoryItem(session)}
                      className="bg-brand-black/60 rounded-lg border border-brand-forest/20 p-6 flex items-center gap-6 cursor-pointer hover:border-brand-aqua/40 hover:bg-brand-black transition-all group relative overflow-hidden"
                    >
                      <div className="absolute top-0 left-0 w-[3px] h-full bg-brand-aqua opacity-0 group-hover:opacity-100 transition-all duration-500" />

                      <div className="w-20 h-20 bg-brand-forest/20 rounded-lg flex flex-col items-center justify-center text-brand-aqua shrink-0 border border-brand-forest/30 group-hover:bg-brand-aqua group-hover:text-brand-black transition-all duration-300">
                        <span className="text-xl font-bold">{avg.toFixed(1)}</span>
                        <span className="text-[9px] font-bold uppercase tracking-wide opacity-60">Score</span>
                      </div>

                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-center gap-4">
                          <span className="px-3 py-1 bg-brand-forest/30 text-[9px] font-bold text-brand-turquoise rounded-md uppercase tracking-wide border border-brand-turquoise/20">{session.skill.category}</span>
                          <span className="flex items-center gap-1.5 text-[11px] text-slate-400 font-bold">
                            <Calendar size={14} className="opacity-50" />
                            {date}
                          </span>
                        </div>
                        <h3 className="text-xl font-bold text-white truncate tracking-tight group-hover:text-brand-aqua transition-colors">{session.skill.name}</h3>
                        <p className="text-sm text-slate-400 font-medium">{session.roleTitle}</p>
                      </div>

                      <div className="flex items-center gap-4">
                        <button
                          onClick={(e) => deleteFromHistory(session.id || '', e)}
                          className="p-4 text-slate-600 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                        >
                          <Trash2 size={24} />
                        </button>
                        <ChevronRight className="text-brand-forest group-hover:text-brand-aqua transition-all group-hover:translate-x-1" size={32} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modals & Overlays */}
      {interviewSession && (
        <InterviewSimulator
          session={interviewSession}
          onClose={() => setInterviewSession(null)}
          onFinish={handleFinishSession}
        />
      )}

      {isAddModalOpen && (
        <AddSkillModal
          onClose={() => {
            setIsAddModalOpen(false);
            setEditingSkill(undefined);
          }}
          onAdd={handleAddSkill}
          initialSkill={editingSkill}
        />
      )}

      {isEditMatrixModalOpen && (
        <EditMatrixModal
          title={matrixTitle}
          description={matrixDescription}
          onClose={() => setIsEditMatrixModalOpen(false)}
          onSave={handleSaveMatrixConfig}
        />
      )}
    </div>
  );
};

export default App;
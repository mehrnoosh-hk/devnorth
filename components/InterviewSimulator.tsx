import React, { useState } from 'react';
import { X, ChevronRight, ChevronDown, ChevronUp, Brain, Award, Star, Info, Check, AlertCircle, FileText, TrendingUp, Target, User, Bot } from 'lucide-react';
import { InterviewSession, EvaluationFeedback } from '../types';
import { evaluateFullSession, generateSessionSummaryReport } from '../services/geminiService';

interface Props {
  session: InterviewSession;
  onClose: () => void;
  onFinish: (feedbacks: EvaluationFeedback[]) => void;
}

export const InterviewSimulator: React.FC<Props> = ({ session, onClose, onFinish }) => {
  const [answers, setAnswers] = useState<string[]>(session.answers || new Array(session.questions.length).fill(''));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [expandedAnswers, setExpandedAnswers] = useState<Record<number, boolean>>({});
  const [showSummaryReport, setShowSummaryReport] = useState(false);
  const [summaryText, setSummaryText] = useState('');
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);

  const currentQuestion = session.questions[currentIndex];
  const isLastQuestion = currentIndex === session.questions.length - 1;

  const handleNext = () => {
    if (!answers[currentIndex].trim()) return;
    if (isLastQuestion) {
      handleCompleteSession();
    } else {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentIndex > 0) setCurrentIndex(prev => prev - 1);
  };

  const handleCompleteSession = async () => {
    setIsEvaluating(true);
    try {
      const feedbacks = await evaluateFullSession(
        session.roleTitle,
        session.skill.name,
        session.questions,
        answers,
        session.criteria
      );
      onFinish(feedbacks);
    } catch (e) {
      console.error(e);
      alert("Analysis failed. Please try again.");
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleFinishReview = async () => {
    setIsGeneratingSummary(true);
    try {
      const validFeedbacks = session.feedbacks.filter((f): f is EvaluationFeedback => f !== null);
      const summary = await generateSessionSummaryReport(
        session.roleTitle,
        session.skill.name,
        validFeedbacks
      );
      setSummaryText(summary);
      setShowSummaryReport(true);
    } catch (e) {
      console.error(e);
      onClose();
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  const updateCurrentAnswer = (val: string) => {
    const newAnswers = [...answers];
    newAnswers[currentIndex] = val;
    setAnswers(newAnswers);
  };

  const toggleAnswer = (idx: number) => {
    setExpandedAnswers(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  const getScoreColor = (score: number) => {
    if (score >= 4) return 'bg-brand-aqua/20 text-brand-aqua border-brand-aqua/40 shadow-glow-aqua';
    if (score >= 3) return 'bg-amber-500/10 text-amber-500 border-amber-500/30';
    return 'bg-red-500/10 text-red-400 border-red-400/30';
  };

  const formatText = (text: string) => {
    return text.split('\n').map((line, i) => {
      const trimmedLine = line.trim();
      if (!trimmedLine) return null;

      const isListItem = trimmedLine.startsWith('- ') || trimmedLine.startsWith('* ');
      const content = trimmedLine.replace(/^[-*]\s+/, '');
      
      const parts = content.split(/(\*\*.*?\*\*)/g).map((part, j) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={j} className="font-bold text-white drop-shadow-sm">{part.slice(2, -2)}</strong>;
        }
        return part;
      });

      if (isListItem) {
        return (
          <div key={i} className="flex gap-2 mb-2 last:mb-0">
            <span className="text-brand-aqua mt-2 shrink-0 w-1.5 h-1.5 rounded-full bg-brand-aqua/60" />
            <span className="text-sm text-slate-300 leading-relaxed">{parts}</span>
          </div>
        );
      }
      
      return (
        <p key={i} className="text-sm text-slate-300 leading-relaxed mb-4 last:mb-0 font-medium">
          {parts}
        </p>
      );
    });
  };

  if (showSummaryReport) {
    const validFeedbacks = session.feedbacks.filter((f): f is EvaluationFeedback => f !== null);
    const averageScore = validFeedbacks.reduce((acc, f) => acc + f.score, 0) / (validFeedbacks.length || 1);

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-black/98 backdrop-blur-3xl animate-in fade-in duration-500">
        <div className="bg-brand-black rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col border border-brand-forest/40">
          <div className="p-8 bg-gradient-to-br from-brand-forest to-brand-black text-white text-center space-y-6 relative overflow-hidden">
             <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-brand-aqua/5 via-transparent to-transparent" />
             <div className="mx-auto w-16 h-16 bg-brand-aqua text-brand-black rounded-lg flex items-center justify-center shadow-glow-aqua relative z-10">
                <FileText size={32} strokeWidth={2.5} />
             </div>
             <div className="relative z-10">
                <h2 className="text-2xl font-black tracking-tight mb-1">Readiness Dossier</h2>
                <p className="text-brand-aqua font-black uppercase tracking-[0.3em] text-[8px] opacity-80">{session.skill.name}</p>
             </div>
          </div>

          <div className="p-8 space-y-8 flex-1 overflow-y-auto">
            <div className="grid grid-cols-2 gap-4">
               <div className="bg-brand-forest/10 p-6 rounded-xl border border-brand-forest/40 flex flex-col items-center justify-center space-y-2">
                  <div className="flex items-center gap-2 text-brand-turquoise">
                    <TrendingUp size={12} />
                    <span className="text-[8px] font-black uppercase tracking-widest">Composite Score</span>
                  </div>
                  <div className="text-3xl font-black text-white">{averageScore.toFixed(1)} <span className="text-sm text-slate-500">/ 5.0</span></div>
               </div>
               <div className="bg-brand-forest/10 p-6 rounded-xl border border-brand-forest/40 flex flex-col items-center justify-center space-y-2">
                  <div className="flex items-center gap-2 text-brand-turquoise">
                    <Target size={12} />
                    <span className="text-[8px] font-black uppercase tracking-widest">Benchmarked Role</span>
                  </div>
                  <div className="text-sm font-black text-white truncate text-center max-w-full">{session.roleTitle}</div>
               </div>
            </div>

            <div className="space-y-3">
               <h3 className="text-[8px] font-black text-brand-turquoise uppercase tracking-[0.3em] opacity-60">Strategic Assessment</h3>
               <div className="text-slate-300 leading-relaxed text-base prose prose-invert font-medium italic">
                 {summaryText.split('\n').map((para, i) => (
                    <p key={i} className="mb-4 last:mb-0 border-l-2 border-brand-aqua/20 pl-4 py-0.5">{para}</p>
                 ))}
               </div>
            </div>
          </div>

          <div className="p-8 border-t border-brand-forest/20 text-center bg-brand-black">
            <button 
              onClick={onClose}
              className="w-full py-4 bg-brand-aqua text-brand-black font-black uppercase tracking-[0.3em] text-[10px] rounded-lg hover:bg-white hover:shadow-glow-aqua transition-all duration-300"
            >
              Return to Analysis Hub
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (session.isComplete) {
    const validFeedbacks = session.feedbacks.filter((f): f is EvaluationFeedback => f !== null);
    const averageScore = validFeedbacks.reduce((acc, f) => acc + f.score, 0) / (validFeedbacks.length || 1);
    
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-black/98 backdrop-blur-3xl overflow-y-auto animate-in fade-in duration-500">
        <div className="bg-brand-black rounded-2xl shadow-2xl w-full max-w-4xl my-6 flex flex-col overflow-hidden border border-brand-forest/40">
          <div className="p-8 border-b border-brand-forest/20 flex justify-between items-center bg-brand-black sticky top-0 z-10 backdrop-blur-md bg-brand-black/90">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-brand-forest/30 text-brand-aqua rounded-lg flex items-center justify-center border border-brand-aqua/20 shadow-glow-aqua">
                <Award size={24} strokeWidth={2.5} />
              </div>
              <div>
                <h2 className="text-xl font-black text-white tracking-tight">Evaluation Terminal</h2>
                <p className="text-brand-turquoise text-[8px] font-black uppercase tracking-[0.2em] mt-0.5 opacity-70">{session.skill.name} Assessment</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-4xl font-black text-brand-aqua leading-none flex items-baseline gap-2">
                {averageScore.toFixed(1)} <span className="text-sm font-bold text-slate-500">/ 5.0</span>
              </div>
              <p className="text-[8px] uppercase font-black text-brand-turquoise tracking-[0.2em] mt-1.5">Readiness Calibration</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-8 space-y-8 bg-brand-black/20">
            <div className="bg-brand-forest/10 rounded-xl p-6 text-white flex items-start gap-6 border border-brand-turquoise/20 relative group">
                <div className="bg-brand-aqua/20 p-2.5 rounded-lg border border-brand-aqua/20 shadow-glow-aqua">
                    <Info size={20} className="text-brand-aqua" />
                </div>
                <div className="relative z-10">
                    <h4 className="font-black text-sm mb-1 text-white uppercase tracking-tight">Contextual Standards</h4>
                    <p className="text-slate-400 leading-relaxed font-medium text-sm">
                      Responses are evaluated for <span className="text-brand-aqua">Staff-level behavioral depth</span>, targeting architectural trade-offs and leadership signals.
                    </p>
                </div>
            </div>

            {session.questions.map((q, idx) => {
              const feedback = session.feedbacks[idx];
              const isExpanded = expandedAnswers[idx];
              const score = feedback?.score || 0;
              const aiScore = feedback?.aiOriginScore || 0;
              
              return (
                <div key={idx} className="bg-brand-black/40 rounded-xl border border-brand-forest/30 shadow-xl overflow-hidden transition-all duration-500 hover:border-brand-aqua/30">
                  <div className="p-8 space-y-8">
                    <div className="flex justify-between items-start gap-8">
                      <div className="flex gap-4">
                        <div className="w-10 h-10 rounded-md bg-brand-black border border-brand-forest/50 flex items-center justify-center text-sm font-black text-brand-aqua shrink-0 shadow-glow-aqua/10">
                          {idx + 1}
                        </div>
                        <h3 className="text-xl font-black text-white leading-tight tracking-tight">{q}</h3>
                      </div>
                      <div className="flex flex-col gap-3 shrink-0">
                        {feedback && (
                          <div className={`flex items-center gap-3 border px-4 py-2 rounded-lg shadow-lg ${getScoreColor(score)}`}>
                            <Star size={16} className="fill-current" />
                            <span className="text-xl font-black">{score}.0</span>
                          </div>
                        )}
                        {feedback && (
                          <div className="relative group/origin">
                            <div className="bg-brand-black/60 rounded-lg border border-brand-forest/40 p-2.5 px-3 flex flex-col gap-1.5 cursor-help transition-all hover:bg-brand-black/80 hover:border-brand-aqua/30">
                               <div className="flex items-center justify-between text-[7px] font-black uppercase tracking-widest">
                                 <span className={aiScore < 50 ? "text-brand-aqua" : "text-slate-500"}>HUMAN</span>
                                 <span className={aiScore >= 50 ? "text-amber-400" : "text-slate-500"}>AI</span>
                               </div>
                               <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden flex">
                                 <div className="h-full bg-brand-aqua transition-all duration-1000" style={{ width: `${100 - aiScore}%` }} />
                                 <div className="h-full bg-amber-400 transition-all duration-1000" style={{ width: `${aiScore}%` }} />
                               </div>
                               <div className="flex items-center gap-1.5 mt-0.5">
                                  {aiScore < 40 ? <User size={10} className="text-brand-aqua" /> : <Bot size={10} className="text-amber-400" />}
                                  <span className="text-[8px] font-bold text-slate-400">
                                    {aiScore < 40 ? 'High Human Probability' : aiScore > 70 ? 'High AI Probability' : 'Mixed Signals'}
                                  </span>
                               </div>
                            </div>
                            <div className="absolute bottom-full right-0 mb-3 w-72 p-5 bg-brand-black rounded-xl border border-brand-forest/60 shadow-[0_20px_50px_rgba(0,0,0,0.6)] z-20 opacity-0 invisible group-hover/origin:opacity-100 group-hover/origin:visible transition-all duration-300 backdrop-blur-xl scale-95 group-hover/origin:scale-100">
                                <h5 className="text-[8px] font-black text-brand-aqua uppercase tracking-[0.3em] mb-2">Detection Signal</h5>
                                <p className="text-[11px] text-slate-300 font-medium leading-relaxed italic border-l-2 border-brand-aqua/30 pl-4 py-1">
                                  {feedback.aiOriginReason}
                                </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="bg-brand-black/40 rounded-lg border border-brand-forest/30 overflow-hidden group">
                      <button 
                        onClick={() => toggleAnswer(idx)}
                        className="w-full flex items-center justify-between p-4 px-6 text-[9px] font-black text-brand-turquoise uppercase tracking-[0.2em] hover:bg-brand-forest/10 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          VERBATIM LOGS
                        </div>
                      </button>
                      {isExpanded && (
                        <div className="px-6 pb-6 pt-0 animate-in slide-in-from-top-2 duration-300">
                          <div className="p-6 bg-brand-black rounded-lg border border-dashed border-brand-forest/50">
                            <p className="text-slate-400 italic text-base leading-relaxed font-medium">
                              "{session.answers[idx] || "No verbal input provided."}"
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    {feedback && (
                      <div className="flex flex-col gap-5">
                        <div className="p-8 rounded-xl bg-brand-aqua/5 border border-brand-aqua/10 relative overflow-hidden group/feedback">
                          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover/feedback:opacity-10 transition-opacity">
                            <Check size={48} className="text-brand-aqua" />
                          </div>
                          <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-brand-aqua/20 rounded-lg border border-brand-aqua/20">
                              <Check size={14} className="text-brand-aqua" strokeWidth={3} />
                            </div>
                            <span className="text-[9px] font-black text-brand-aqua uppercase tracking-[0.3em]">Signal Strengths</span>
                          </div>
                          <div className="relative z-10">{formatText(feedback.strengths)}</div>
                        </div>
                        <div className="p-8 rounded-xl bg-amber-400/5 border border-amber-400/10 relative overflow-hidden group/feedback">
                          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover/feedback:opacity-10 transition-opacity">
                            <AlertCircle size={48} className="text-amber-400" />
                          </div>
                          <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-amber-400/20 rounded-lg border border-amber-400/20">
                              <AlertCircle size={14} className="text-amber-400" strokeWidth={3} />
                            </div>
                            <span className="text-[9px] font-black text-amber-400 uppercase tracking-[0.3em]">Growth Vectors</span>
                          </div>
                          <div className="relative z-10">{formatText(feedback.improvements)}</div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-8 border-t border-brand-forest/20 bg-brand-black sticky bottom-0 flex justify-end backdrop-blur-md bg-brand-black/90">
            <button 
              onClick={handleFinishReview}
              disabled={isGeneratingSummary}
              className="flex items-center gap-4 px-10 py-4 bg-brand-aqua text-brand-black font-black text-[10px] uppercase tracking-[0.3em] rounded-lg hover:bg-white hover:shadow-glow-aqua transition-all duration-300 disabled:opacity-50"
            >
              {isGeneratingSummary ? 'Synthesizing...' : 'Synthesize Report'}
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-brand-black/98 backdrop-blur-3xl animate-in fade-in duration-500">
      <div className="bg-brand-black rounded-2xl shadow-2xl w-full max-w-3xl flex flex-col overflow-hidden border border-brand-forest/40">
        <div className="p-8 border-b border-brand-forest/20 flex justify-between items-center bg-brand-black relative overflow-hidden">
          <div className="absolute top-0 left-0 w-24 h-24 bg-brand-aqua/5 blur-[40px]" />
          
          <div className="flex items-center gap-5 relative z-10">
            <div className="p-3 bg-brand-aqua text-brand-black rounded-lg shadow-glow-aqua">
                <Brain size={28} strokeWidth={2.5} />
            </div>
            <div>
                <h2 className="font-black text-white tracking-tight text-2xl leading-none">Scenario Probe</h2>
                <p className="text-[9px] text-brand-turquoise uppercase tracking-[0.3em] font-black mt-2 opacity-70">Step {currentIndex + 1} of {session.questions.length}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-white p-2 hover:bg-brand-forest/20 rounded-lg transition-all relative z-10">
            <X size={28} />
          </button>
        </div>

        <div className="w-full bg-brand-forest/20 h-[4px] overflow-hidden">
          <div 
            className="bg-brand-aqua h-full transition-all duration-1000 ease-out shadow-glow-aqua"
            style={{ width: `${((currentIndex + 1) / session.questions.length) * 100}%` }}
          />
        </div>

        <div className="flex-1 overflow-y-auto p-12 space-y-10">
          {isEvaluating ? (
             <div className="flex flex-col items-center justify-center h-full space-y-8 animate-in zoom-in-95 fade-in duration-700">
                <div className="relative">
                    <div className="w-20 h-20 border-[6px] border-brand-forest/20 border-t-brand-aqua rounded-full animate-spin shadow-glow-aqua/20" />
                    <Sparkles size={28} className="absolute inset-0 m-auto text-brand-aqua animate-pulse" />
                </div>
                <div className="text-center space-y-3">
                    <h3 className="text-2xl font-black text-white tracking-tight uppercase leading-none">Calibrating Analysis</h3>
                    <p className="text-brand-turquoise font-medium text-sm max-w-xs mx-auto opacity-70">Synthesizing behavioral signals with senior benchmarks...</p>
                </div>
             </div>
          ) : (
            <>
              <div className="space-y-6">
                <h3 className="text-2xl font-black text-white leading-tight tracking-tight">
                  {currentQuestion}
                </h3>
                <div className="flex items-center gap-3 p-4 bg-brand-forest/10 border border-brand-turquoise/20 rounded-lg text-brand-turquoise text-sm font-bold uppercase tracking-wider italic shadow-sm">
                    <Info size={18} className="shrink-0 text-brand-aqua" />
                    Focus on trade-offs and team leadership evidence.
                </div>
              </div>

              <div className="space-y-3">
                <label className="block text-[8px] font-black text-brand-turquoise uppercase tracking-[0.4em] ml-2 opacity-60">Secure Performance Stream</label>
                <textarea
                  autoFocus
                  value={answers[currentIndex]}
                  onChange={(e) => updateCurrentAnswer(e.target.value)}
                  placeholder="Provide scenarios, technical constraints, and decisions..."
                  className="w-full h-64 p-8 rounded-xl border-2 border-brand-forest/40 bg-brand-black/40 text-white placeholder:text-brand-forest/30 focus:bg-brand-black/60 focus:border-brand-aqua focus:ring-4 focus:ring-brand-aqua/5 outline-none transition-all text-lg font-medium tracking-tight leading-relaxed shadow-inner"
                />
              </div>
            </>
          )}
        </div>

        {!isEvaluating && (
          <div className="p-8 border-t border-brand-forest/20 bg-brand-black flex justify-between items-center px-10">
            <button
              onClick={handleBack}
              disabled={currentIndex === 0}
              className="px-6 py-3 text-[9px] font-black uppercase tracking-[0.3em] text-brand-forest hover:text-brand-turquoise disabled:opacity-0 transition-all"
            >
              Previous
            </button>
            <button
              onClick={handleNext}
              disabled={!answers[currentIndex].trim()}
              className="flex items-center gap-4 px-10 py-4 bg-brand-aqua text-brand-black font-black uppercase tracking-[0.3em] text-[10px] rounded-lg hover:bg-white hover:shadow-glow-aqua transition-all duration-300 disabled:opacity-20"
            >
              {isLastQuestion ? 'Finalize Analysis' : 'Next Step'}
              <ChevronRight size={18} strokeWidth={3} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const Sparkles: React.FC<{ size?: number; className?: string }> = ({ size = 24, className }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
    </svg>
);
/**
 * InterviewSimulator Component
 *
 * Question-by-question assessment interface powered by backend API.
 * Backend maintains session state and delivers questions incrementally.
 */

import React, { useState, useEffect } from 'react';
import { X, ChevronRight, ChevronLeft, Brain, Award, AlertCircle, Loader } from 'lucide-react';
import { submitAnswer, getAssessmentById } from '../services/assessmentService';
import type { Competency, EvaluationFeedback, InterviewSession } from '../types';

interface Props {
  sessionId: string;
  competency?: Competency | null;
  initialQuestionData?: {
    question: string;
    questionNumber: number;
    totalQuestions: number;
    hasMore: boolean;
  } | null;
  onClose: () => void;
  onComplete: () => void;
}

export const InterviewSimulator: React.FC<Props> = ({
  sessionId,
  competency,
  initialQuestionData,
  onClose,
  onComplete,
}) => {
  // Session state
  const [session, setSession] = useState<InterviewSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Current question state
  const [currentQuestion, setCurrentQuestion] = useState<string>('');
  const [currentAnswer, setCurrentAnswer] = useState<string>('');
  const [currentQuestionNumber, setCurrentQuestionNumber] = useState<number>(0);
  const [totalQuestions, setTotalQuestions] = useState<number>(0);
  const [hasMore, setHasMore] = useState<boolean>(true);

  // Submit state
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Results state (when complete)
  const [feedbacks, setFeedbacks] = useState<EvaluationFeedback[]>([]);
  const [isComplete, setIsComplete] = useState(false);

  /**
   * Load session data on mount
   */
  useEffect(() => {
    const loadSession = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // If initial question data is provided, this is a new session
        if (initialQuestionData) {
          setCurrentQuestion(initialQuestionData.question);
          setCurrentQuestionNumber(initialQuestionData.questionNumber);
          setTotalQuestions(initialQuestionData.totalQuestions);
          setHasMore(initialQuestionData.hasMore);
          setIsLoading(false);
          return;
        }

        // Otherwise, fetch completed session from backend (for history view)
        const data = await getAssessmentById(sessionId);
        setSession(data);

        // Session should be complete if we're viewing from history
        if (data.isComplete) {
          setIsComplete(true);
          setFeedbacks(data.feedbacks.filter((f): f is EvaluationFeedback => f !== null));
        } else {
          // This shouldn't happen, but handle just in case
          setError('Session is not complete yet');
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load assessment');
      } finally {
        setIsLoading(false);
      }
    };

    loadSession();
  }, [sessionId, initialQuestionData]);

  /**
   * Submit current answer and get next question or results
   */
  const handleSubmit = async () => {
    if (!currentAnswer.trim()) {
      alert('Please provide an answer before continuing');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await submitAnswer(sessionId, { answer: currentAnswer });

      if (response.hasMore && response.question) {
        // More questions - show next question
        setCurrentQuestion(response.question);
        setCurrentQuestionNumber(response.questionNumber || currentQuestionNumber + 1);
        setTotalQuestions(response.totalQuestions);
        setHasMore(true);
        setCurrentAnswer(''); // Clear answer for next question
      } else {
        // Assessment complete - show results
        setIsComplete(true);
        setFeedbacks(response.feedback || []);
        setHasMore(false);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to submit answer');
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Handle closing and completing assessment
   */
  const handleClose = () => {
    if (isComplete) {
      onComplete();
    }
    onClose();
  };

  /**
   * Get score color for feedback
   */
  const getScoreColor = (score: number) => {
    if (score >= 4) return 'bg-brand-aqua/20 text-brand-aqua border-brand-aqua/40';
    if (score >= 3) return 'bg-amber-500/10 text-amber-500 border-amber-500/30';
    return 'bg-red-500/10 text-red-400 border-red-400/30';
  };

  /**
   * Format text with markdown-like syntax
   */
  const formatText = (text: string) => {
    return text.split('\n').map((line, i) => {
      const trimmedLine = line.trim();
      if (!trimmedLine) return null;

      const isListItem = trimmedLine.startsWith('- ') || trimmedLine.startsWith('* ');
      const content = trimmedLine.replace(/^[-*]\s+/, '');

      const parts = content.split(/(\*\*.*?\*\*)/g).map((part, j) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={j} className="font-bold text-white">
              {part.slice(2, -2)}
            </strong>
          );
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
        <p key={i} className="text-sm text-slate-300 leading-relaxed mb-4 last:mb-0">
          {parts}
        </p>
      );
    });
  };

  /**
   * Loading state
   */
  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-black/98 backdrop-blur-3xl">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-brand-aqua/30 border-t-brand-aqua rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-brand-forest text-lg">Loading assessment...</p>
        </div>
      </div>
    );
  }

  /**
   * Error state
   */
  if (error && !session) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-black/98 backdrop-blur-3xl">
        <div className="bg-brand-black rounded-xl shadow-lg w-full max-w-md border border-red-500/30 p-8">
          <div className="flex items-center gap-3 mb-4 text-red-400">
            <AlertCircle size={24} />
            <h2 className="font-bold text-xl">Error</h2>
          </div>
          <p className="text-slate-300 mb-6">{error}</p>
          <button
            onClick={onClose}
            className="w-full py-3 bg-brand-forest/20 hover:bg-brand-forest/30 text-brand-aqua font-bold rounded-lg transition-all"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  /**
   * Completed assessment - show results
   */
  if (isComplete && session) {
    const averageScore = feedbacks.reduce((acc, f) => acc + f.score, 0) / (feedbacks.length || 1);

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-black/98 backdrop-blur-3xl overflow-y-auto">
        <div className="bg-brand-black rounded-lg shadow-lg w-full max-w-4xl my-6 flex flex-col border border-brand-forest/40">
          {/* Header */}
          <div className="p-8 border-b border-brand-forest/20 flex justify-between items-center bg-brand-black sticky top-0 z-10">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-brand-aqua/20 text-brand-aqua rounded-md flex items-center justify-center">
                <Award size={24} strokeWidth={2.5} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Assessment Complete</h2>
                <p className="text-brand-turquoise text-xs uppercase tracking-wide mt-0.5">
                  {session.competency.name}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-brand-forest uppercase tracking-wide">Avg Score</p>
              <p className="text-2xl font-bold text-brand-aqua">{averageScore.toFixed(1)}</p>
            </div>
          </div>

          {/* Feedback List */}
          <div className="p-8 space-y-6 flex-1 overflow-y-auto">
            {feedbacks.map((feedback, idx) => (
              <div
                key={idx}
                className="bg-brand-forest/10 rounded-lg border border-brand-forest/30 p-6 space-y-4"
              >
                {/* Question Number and Score */}
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-sm font-bold text-brand-turquoise uppercase tracking-wide">
                    Question {idx + 1}
                  </h3>
                  <div
                    className={`px-4 py-2 rounded-md border font-bold ${getScoreColor(
                      feedback.score
                    )}`}
                  >
                    {feedback.score}/5
                  </div>
                </div>

                {/* Strengths */}
                {feedback.strengths && (
                  <div>
                    <h4 className="text-xs font-bold text-green-400 uppercase tracking-wide mb-2">
                      Strengths
                    </h4>
                    <div className="text-slate-300">{formatText(feedback.strengths)}</div>
                  </div>
                )}

                {/* Improvements */}
                {feedback.improvements && (
                  <div>
                    <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wide mb-2">
                      Areas for Improvement
                    </h4>
                    <div className="text-slate-300">{formatText(feedback.improvements)}</div>
                  </div>
                )}

                {/* AI Origin Detection */}
                {feedback.aiOriginScore > 70 && (
                  <div className="mt-4 p-4 bg-amber-500/10 border border-amber-500/30 rounded-md">
                    <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wide mb-1">
                      <Brain size={14} />
                      AI Detection Alert
                    </div>
                    <p className="text-xs text-slate-400">{feedback.aiOriginReason}</p>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="p-8 border-t border-brand-forest/20 bg-brand-black">
            <button
              onClick={handleClose}
              className="w-full py-4 bg-brand-aqua text-brand-black font-bold uppercase tracking-wide text-xs rounded-lg hover:bg-white transition-all"
            >
              Return to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  /**
   * Active assessment - show current question
   */
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-black/98 backdrop-blur-3xl">
      <div className="bg-brand-black rounded-lg shadow-lg w-full max-w-3xl flex flex-col border border-brand-forest/40 max-h-[90vh]">
        {/* Header */}
        <div className="p-6 border-b border-brand-forest/20 flex justify-between items-center bg-brand-black">
          <div>
            <h2 className="text-lg font-bold text-white">
              {competency?.name || session?.competency.name}
            </h2>
            <p className="text-xs text-brand-turquoise uppercase tracking-wide mt-1">
              Question {currentQuestionNumber} of {totalQuestions}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-white hover:bg-brand-forest/20 rounded-lg transition-all"
          >
            <X size={20} />
          </button>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="mx-6 mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Question and Answer */}
        <div className="p-6 flex-1 overflow-y-auto">
          {/* Question */}
          <div className="mb-6">
            <label className="block text-xs font-bold text-brand-turquoise uppercase tracking-wide mb-3">
              Question
            </label>
            <div className="bg-brand-forest/10 rounded-lg border border-brand-forest/30 p-5">
              <p className="text-white leading-relaxed">{currentQuestion}</p>
            </div>
          </div>

          {/* Answer Textarea */}
          <div>
            <label className="block text-xs font-bold text-brand-turquoise uppercase tracking-wide mb-3">
              Your Answer
            </label>
            <textarea
              value={currentAnswer}
              onChange={(e) => setCurrentAnswer(e.target.value)}
              className="w-full h-64 p-4 bg-brand-black border border-brand-forest/30 rounded-lg text-white placeholder-brand-forest/50 focus:outline-none focus:border-brand-aqua focus:ring-2 focus:ring-brand-aqua/20 transition-all resize-none"
              placeholder="Type your answer here..."
              disabled={isSubmitting}
            />
          </div>
        </div>

        {/* Footer - Progress and Actions */}
        <div className="p-6 border-t border-brand-forest/20 bg-brand-black">
          {/* Progress Bar */}
          <div className="mb-4">
            <div className="w-full h-2 bg-brand-forest/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-brand-aqua transition-all duration-300"
                style={{ width: `${(currentQuestionNumber / totalQuestions) * 100}%` }}
              />
            </div>
            <p className="text-xs text-brand-forest mt-2 text-center">
              {currentQuestionNumber} of {totalQuestions} questions completed
            </p>
          </div>

          {/* Action Button */}
          <button
            onClick={handleSubmit}
            disabled={isSubmitting || !currentAnswer.trim()}
            className="w-full py-4 bg-brand-aqua text-brand-black font-bold uppercase tracking-wide text-xs rounded-lg hover:bg-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader size={16} className="animate-spin" />
                Submitting...
              </>
            ) : hasMore ? (
              <>
                Next Question
                <ChevronRight size={16} />
              </>
            ) : (
              'Complete Assessment'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

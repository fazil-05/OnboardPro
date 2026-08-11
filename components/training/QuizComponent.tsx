'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import {
  CheckCircle2, XCircle, Clock, ArrowLeft, Award, RefreshCw, Loader2,
} from 'lucide-react';
import type { Quiz } from '@/types';

interface QuizComponentProps {
  quiz: Quiz;
  employeeId: string;
  userId: string;
  trainingId: string;
  trainingTitle: string;
  onPass: () => void;
  onBack: () => void;
}

export default function QuizComponent({
  quiz, employeeId, userId, trainingId, trainingTitle, onPass, onBack,
}: QuizComponentProps) {
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<{ score: number; total: number; percentage: number; passed: boolean; attemptNumber: number } | null>(null);
  const [timeLeft, setTimeLeft] = useState<number | null>(quiz.time_limit_minutes ? quiz.time_limit_minutes * 60 : null);
  const [submitting, setSubmitting] = useState(false);
  const [attemptNumber, setAttemptNumber] = useState(1);

  const questions = quiz.questions || [];

  useEffect(() => {
    if (!timeLeft || submitted) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev && prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return (prev || 0) - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, submitted]);

  const handleSelect = (questionId: string, optionId: string, type: string) => {
    if (submitted) return;
    setAnswers((prev) => {
      if (type === 'multiple_choice') {
        const current = prev[questionId] || [];
        if (current.includes(optionId)) {
          return { ...prev, [questionId]: current.filter((id) => id !== optionId) };
        }
        return { ...prev, [questionId]: [...current, optionId] };
      }
      return { ...prev, [questionId]: [optionId] };
    });
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    const supabase = createClient();

    // Calculate score
    let score = 0;
    let total = 0;

    questions.forEach((q) => {
      const correctOptions = q.options?.filter((o) => o.is_correct).map((o) => o.id) || [];
      const selectedOptions = answers[q.id] || [];
      total += q.marks;

      if (q.question_type === 'multiple_choice') {
        const allCorrect = correctOptions.every((id) => selectedOptions.includes(id)) &&
          selectedOptions.every((id) => correctOptions.includes(id));
        if (allCorrect) score += q.marks;
      } else {
        if (selectedOptions[0] === correctOptions[0]) score += q.marks;
      }
    });

    const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
    const passed = percentage >= quiz.passing_score;

    // Get current attempt number
    const { data: prevAttempts } = await supabase
      .from('quiz_attempts')
      .select('attempt_number')
      .eq('employee_id', employeeId)
      .eq('quiz_id', quiz.id)
      .order('attempt_number', { ascending: false })
      .limit(1);

    const currentAttempt = prevAttempts?.[0]?.attempt_number ? prevAttempts[0].attempt_number + 1 : 1;
    setAttemptNumber(currentAttempt);

    // Save attempt
    await supabase.from('quiz_attempts').insert({
      employee_id: employeeId,
      quiz_id: quiz.id,
      score,
      total_marks: total,
      percentage,
      passed,
      attempt_number: currentAttempt,
      answers,
    });

    // Issue certificate if passed
    if (passed) {
      const certNumber = `CERT-${new Date().getFullYear()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      await supabase.from('certificates').upsert({
        employee_id: employeeId,
        training_id: trainingId,
        certificate_number: certNumber,
        score: percentage,
        issued_at: new Date().toISOString(),
      });

      await supabase.from('notifications').insert({
        user_id: userId,
        title: `🏆 Quiz Passed: ${trainingTitle}`,
        message: `Congratulations! You scored ${percentage}% and passed the quiz. Your certificate has been issued.`,
        type: 'success',
      });
    }

    setResult({ score, total, percentage, passed, attemptNumber: currentAttempt });
    setSubmitted(true);
    setSubmitting(false);

    if (passed) {
      setTimeout(() => onPass(), 1500);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const allAnswered = questions.every((q) => answers[q.id]?.length > 0);

  if (submitted && result) {
    return (
      <div style={{ maxWidth: 560, margin: '0 auto', textAlign: 'center', padding: '40px 20px' }}>
        <div style={{
          width: 100, height: 100, borderRadius: '50%',
          background: result.passed ? 'linear-gradient(135deg, #10b981, #059669)' : 'linear-gradient(135deg, #ef4444, #dc2626)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 24px',
          boxShadow: `0 12px 32px ${result.passed ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
        }}>
          {result.passed
            ? <CheckCircle2 className="w-12 h-12" style={{ color: 'white' }} />
            : <XCircle className="w-12 h-12" style={{ color: 'white' }} />}
        </div>

        <h2 style={{ fontSize: 32, fontWeight: 900, color: '#0f172a', marginBottom: 8 }}>
          {result.passed ? '🎉 Passed!' : '😕 Not Passed'}
        </h2>
        <p style={{ color: '#64748b', fontSize: 16, marginBottom: 24 }}>
          {result.passed
            ? 'Congratulations! You have successfully completed this training.'
            : `You need ${quiz.passing_score}% to pass. Please try again.`}
        </p>

        {/* Score display */}
        <div style={{
          display: 'flex', gap: 16, justifyContent: 'center', marginBottom: 32,
        }}>
          <div style={{
            background: '#f8fafc', borderRadius: 12, padding: '20px 32px', border: '1px solid #e2e8f0',
          }}>
            <div style={{ fontSize: 40, fontWeight: 900, color: result.passed ? '#10b981' : '#ef4444' }}>
              {result.percentage}%
            </div>
            <div style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>Your Score</div>
          </div>
          <div style={{
            background: '#f8fafc', borderRadius: 12, padding: '20px 32px', border: '1px solid #e2e8f0',
          }}>
            <div style={{ fontSize: 40, fontWeight: 900, color: '#0f172a' }}>
              {result.score}/{result.total}
            </div>
            <div style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>Points</div>
          </div>
          <div style={{
            background: '#f8fafc', borderRadius: 12, padding: '20px 32px', border: '1px solid #e2e8f0',
          }}>
            <div style={{ fontSize: 40, fontWeight: 900, color: '#6366f1' }}>{quiz.passing_score}%</div>
            <div style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>Pass Mark</div>
          </div>
        </div>

        {/* Answer review */}
        {quiz.show_correct_answers && (
          <div style={{ textAlign: 'left', marginBottom: 24 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12 }}>Answer Review</h3>
            {questions.map((q, i) => {
              const correctIds = q.options?.filter((o) => o.is_correct).map((o) => o.id) || [];
              const selectedIds = answers[q.id] || [];
              const isCorrect = correctIds.every((id) => selectedIds.includes(id)) &&
                selectedIds.every((id) => correctIds.includes(id));
              return (
                <div key={q.id} style={{
                  padding: '12px', borderRadius: 8, marginBottom: 8,
                  background: isCorrect ? '#f0fdf4' : '#fef2f2',
                  border: `1px solid ${isCorrect ? '#bbf7d0' : '#fecaca'}`,
                }}>
                  <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                    {isCorrect ? <CheckCircle2 className="w-4 h-4" style={{ color: '#10b981' }} /> : <XCircle className="w-4 h-4" style={{ color: '#ef4444' }} />}
                    Q{i + 1}. {q.question}
                  </div>
                  <div style={{ fontSize: 12, color: '#64748b' }}>
                    Correct: {q.options?.filter((o) => o.is_correct).map((o) => o.option_text).join(', ')}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <button onClick={onBack} className="btn btn-secondary">
            <ArrowLeft className="w-4 h-4" /> Back to Content
          </button>
          {!result.passed && result.attemptNumber < quiz.max_attempts && (
            <button onClick={() => { setSubmitted(false); setResult(null); setAnswers({}); }} className="btn btn-primary">
              <RefreshCw className="w-4 h-4" /> Retry Quiz ({quiz.max_attempts - result.attemptNumber} left)
            </button>
          )}
          {result.passed && (
            <a href="/employee/certificates" className="btn btn-success">
              <Award className="w-4 h-4" /> View Certificate
            </a>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 700, margin: '0 auto' }}>
      {/* Quiz header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', marginBottom: 4 }}>{quiz.title}</h2>
          <p style={{ color: '#64748b', fontSize: 14 }}>
            {questions.length} questions • Pass: {quiz.passing_score}% • {quiz.max_attempts} attempts allowed
          </p>
        </div>
        {timeLeft !== null && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: timeLeft < 60 ? '#fef2f2' : '#f8fafc',
            border: `1px solid ${timeLeft < 60 ? '#fecaca' : '#e2e8f0'}`,
            borderRadius: 8, padding: '8px 14px',
            color: timeLeft < 60 ? '#ef4444' : '#0f172a',
          }}>
            <Clock className="w-4 h-4" />
            <span style={{ fontWeight: 700, fontFamily: 'monospace', fontSize: 16 }}>
              {formatTime(timeLeft)}
            </span>
          </div>
        )}
      </div>

      {/* Progress */}
      <div className="progress-bar" style={{ marginBottom: 24 }}>
        <div
          className="progress-bar-fill"
          style={{ width: `${(Object.keys(answers).length / questions.length) * 100}%` }}
        />
      </div>

      {/* Questions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        {questions.map((q, i) => (
          <div key={q.id} style={{
            background: 'white', borderRadius: 12, padding: '24px',
            border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
          }}>
            <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
              <div style={{
                width: 28, height: 28, borderRadius: 7,
                background: answers[q.id]?.length ? '#eef2ff' : '#f8fafc',
                border: `2px solid ${answers[q.id]?.length ? '#6366f1' : '#e2e8f0'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 700, fontSize: 13, color: answers[q.id]?.length ? '#6366f1' : '#94a3b8',
                flexShrink: 0,
              }}>
                {i + 1}
              </div>
              <div>
                <p style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', marginBottom: 4, lineHeight: 1.5 }}>
                  {q.question}
                </p>
                <span style={{ fontSize: 11, color: '#94a3b8' }}>
                  {q.question_type === 'multiple_choice' ? 'Select all that apply' : 'Select one answer'} • {q.marks} mark{q.marks > 1 ? 's' : ''}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {q.options?.map((opt) => {
                const isSelected = answers[q.id]?.includes(opt.id);
                return (
                  <div
                    key={opt.id}
                    className={`quiz-option ${isSelected ? 'selected' : ''}`}
                    onClick={() => handleSelect(q.id, opt.id, q.question_type)}
                  >
                    <div style={{
                      width: q.question_type === 'multiple_choice' ? 18 : 18,
                      height: 18,
                      borderRadius: q.question_type === 'multiple_choice' ? 4 : '50%',
                      border: `2px solid ${isSelected ? '#6366f1' : '#e2e8f0'}`,
                      background: isSelected ? '#6366f1' : 'white',
                      flexShrink: 0, transition: 'all 0.1s',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      {isSelected && (
                        <div style={{
                          width: q.question_type === 'multiple_choice' ? 10 : 8,
                          height: q.question_type === 'multiple_choice' ? 10 : 8,
                          background: 'white',
                          borderRadius: q.question_type === 'multiple_choice' ? 2 : '50%',
                        }} />
                      )}
                    </div>
                    <span>{opt.option_text}</span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Submit */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 24 }}>
        <button onClick={onBack} className="btn btn-secondary">
          <ArrowLeft className="w-4 h-4" /> Back to Content
        </button>
        <button
          onClick={handleSubmit}
          className="btn btn-primary btn-lg"
          disabled={!allAnswered || submitting}
        >
          {submitting ? (
            <><Loader2 className="w-4 h-4 animate-spin" /> Submitting...</>
          ) : (
            <>Submit Quiz ({Object.keys(answers).length}/{questions.length} answered)</>
          )}
        </button>
      </div>
    </div>
  );
}

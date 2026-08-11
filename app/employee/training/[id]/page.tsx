'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import {
  ArrowLeft, CheckCircle2, Clock, PlayCircle, FileText,
  ChevronRight, Award, Loader2, BookOpen, Circle,
} from 'lucide-react';
import type { TrainingModule, TrainingAssignment, TrainingProgress, Quiz } from '@/types';
import QuizComponent from '@/components/training/QuizComponent';

export default function TrainingPlayerPage() {
  const params = useParams();
  const router = useRouter();
  const trainingId = params.id as string;

  const [training, setTraining] = useState<TrainingModule | null>(null);
  const [allModules, setAllModules] = useState<TrainingAssignment[]>([]);
  const [assignment, setAssignment] = useState<TrainingAssignment | null>(null);
  const [progress, setProgress] = useState<TrainingProgress | null>(null);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);
  const [employeeId, setEmployeeId] = useState('');
  const [userId, setUserId] = useState('');
  const [contentRead, setContentRead] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [completed, setCompleted] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);

      const { data: profile } = await supabase
        .from('employee_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single();
      if (!profile) return;
      setEmployeeId(profile.id);

      const [{ data: trainingData }, { data: allAssignments }, { data: assignmentData }, { data: progressData }, { data: quizData }] = await Promise.all([
        supabase.from('training_modules').select('*').eq('id', trainingId).single(),
        supabase.from('training_assignments').select(`*, training:training_modules(id, title, content_type, duration_minutes)`).eq('employee_id', profile.id).order('status'),
        supabase.from('training_assignments').select('*').eq('employee_id', profile.id).eq('training_id', trainingId).single(),
        supabase.from('training_progress').select('*').eq('employee_id', profile.id).eq('training_id', trainingId).single(),
        supabase.from('quizzes').select(`*, questions:quiz_questions(*, options:quiz_options(*))`).eq('training_id', trainingId).single(),
      ]);

      setTraining(trainingData as TrainingModule);
      setAllModules((allAssignments as TrainingAssignment[]) || []);
      setAssignment(assignmentData as TrainingAssignment);
      setProgress(progressData as TrainingProgress);
      setQuiz(quizData as Quiz);
      setCompleted(assignmentData?.status === 'completed');
      setLoading(false);

      // Mark as in-progress if not started
      if (assignmentData?.status === 'not_started') {
        await supabase
          .from('training_assignments')
          .update({ status: 'in_progress', progress: 5 })
          .eq('id', assignmentData.id);

        await supabase.from('training_progress').upsert({
          employee_id: profile.id,
          training_id: trainingId,
          progress_percentage: 5,
          last_accessed: new Date().toISOString(),
        });
      }
    };
    fetchData();
  }, [trainingId]);

  const markContentRead = async () => {
    if (contentRead) return;
    setContentRead(true);
    const supabase = createClient();

    await supabase.from('training_assignments').update({ progress: 70 }).eq('employee_id', employeeId).eq('training_id', trainingId);
    await supabase.from('training_progress').upsert({
      employee_id: employeeId,
      training_id: trainingId,
      progress_percentage: 70,
      last_accessed: new Date().toISOString(),
    });
  };

  const markCompleted = async () => {
    const supabase = createClient();
    await supabase.from('training_assignments').update({ status: 'completed', progress: 100, completed_at: new Date().toISOString() })
      .eq('employee_id', employeeId).eq('training_id', trainingId);
    await supabase.from('training_progress').upsert({
      employee_id: employeeId,
      training_id: trainingId,
      progress_percentage: 100,
      completed_at: new Date().toISOString(),
    });

    // Award certificate if passing
    if (training?.passing_score && training.passing_score > 0) {
      // Certificate awarded after quiz - handled in QuizComponent
    } else {
      // Direct completion - issue certificate
      const certNumber = `CERT-${new Date().getFullYear()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      await supabase.from('certificates').upsert({
        employee_id: employeeId,
        training_id: trainingId,
        certificate_number: certNumber,
        issued_at: new Date().toISOString(),
      });
    }

    // Notification
    await supabase.from('notifications').insert({
      user_id: userId,
      title: `✅ Training Completed: ${training?.title}`,
      message: `Congratulations! You have successfully completed "${training?.title}".`,
      type: 'success',
    });

    setCompleted(true);
    setAssignment((prev) => prev ? { ...prev, status: 'completed', progress: 100 } : prev);
  };

  const handleScroll = () => {
    if (!contentRef.current || contentRead) return;
    const el = contentRef.current;
    const scrolled = el.scrollTop + el.clientHeight;
    const total = el.scrollHeight;
    if (scrolled / total > 0.8) {
      markContentRead();
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#6366f1' }} />
      </div>
    );
  }

  if (!training) {
    return (
      <div className="card">
        <div className="empty-state">
          <h3>Training not found</h3>
          <Link href="/employee/training" className="btn btn-primary">Back to Training</Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Link href="/employee/training" className="btn btn-ghost btn-sm" style={{ marginBottom: 16 }}>
        <ArrowLeft className="w-4 h-4" /> Back to Training
      </Link>

      <div className="training-layout">
        {/* Left: Module list */}
        <div className="training-sidebar">
          <h3 style={{ fontSize: 13, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>
            Training Modules
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {allModules.map((m) => {
              const mod = (m.training as any) || {};
              const isActive = m.training_id === trainingId;
              return (
                <Link key={m.id} href={`/employee/training/${m.training_id}`} style={{ textDecoration: 'none' }}>
                  <div className={`training-module-item ${isActive ? 'active' : ''} ${m.status === 'completed' ? 'completed' : ''}`}>
                    <div className="module-icon">
                      {m.status === 'completed' ? (
                        <CheckCircle2 className="w-4 h-4" style={{ color: '#10b981' }} />
                      ) : isActive ? (
                        <PlayCircle className="w-4 h-4" style={{ color: '#6366f1' }} />
                      ) : (
                        <Circle className="w-4 h-4" />
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{
                        fontSize: 13, fontWeight: isActive ? 700 : 500,
                        color: isActive ? '#6366f1' : '#0f172a',
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                      }}>
                        {mod?.title as string}
                      </div>
                      <div style={{ fontSize: 11, color: '#94a3b8' }}>
                        {mod?.duration_minutes as number} min
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Center: Content */}
        <div className="training-content" ref={contentRef} onScroll={handleScroll}>
          {showQuiz && quiz ? (
            <QuizComponent
              quiz={quiz}
              employeeId={employeeId}
              userId={userId}
              trainingId={trainingId}
              trainingTitle={training.title}
              onPass={markCompleted}
              onBack={() => setShowQuiz(false)}
            />
          ) : completed ? (
            <div style={{ textAlign: 'center', padding: '60px 40px' }}>
              <div style={{
                width: 80, height: 80,
                background: 'linear-gradient(135deg, #10b981, #059669)',
                borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 20px',
                boxShadow: '0 8px 24px rgba(16,185,129,0.3)',
              }}>
                <CheckCircle2 className="w-10 h-10" style={{ color: 'white' }} />
              </div>
              <h2 style={{ fontSize: 28, fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>
                🎉 Training Completed!
              </h2>
              <p style={{ color: '#64748b', marginBottom: 24, fontSize: 16 }}>
                You have successfully completed <strong>{training.title}</strong>
              </p>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                <Link href="/employee/certificates" className="btn btn-primary">
                  <Award className="w-4 h-4" /> View Certificate
                </Link>
                <Link href="/employee/training" className="btn btn-secondary">
                  Back to Training
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div style={{ marginBottom: 24 }}>
                <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
                  {training.is_mandatory && (
                    <span style={{
                      background: '#fef2f2', color: '#ef4444', border: '1px solid #fecaca',
                      fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 99,
                    }}>MANDATORY</span>
                  )}
                  <span style={{
                    background: '#f8fafc', color: '#64748b', border: '1px solid #e2e8f0',
                    fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 99,
                    display: 'flex', alignItems: 'center', gap: 4,
                  }}>
                    <Clock style={{ width: 10, height: 10 }} /> {training.duration_minutes} min
                  </span>
                </div>
                <h1 style={{ fontSize: 28, fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>
                  {training.title}
                </h1>
                <p style={{ color: '#64748b', fontSize: 15, lineHeight: 1.7 }}>
                  {training.description}
                </p>
              </div>

              <div style={{ height: 1, background: '#e2e8f0', marginBottom: 24 }} />

              {/* Main content */}
              <div style={{
                background: 'white', borderRadius: 12, border: '1px solid #e2e8f0',
                padding: '32px', minHeight: 300,
                fontSize: 15, lineHeight: 1.9, color: '#374151',
              }}>
                {training.content_type === 'text' || !training.content_url ? (
                  <div>
                    <h2 style={{ fontSize: 20, fontWeight: 700, color: '#0f172a', marginBottom: 16 }}>
                      {training.title}
                    </h2>
                    <p style={{ marginBottom: 16 }}>{training.description}</p>

                    {/* Sample content */}
                    <div style={{ padding: '20px', background: '#f8fafc', borderRadius: 10, marginBottom: 20, border: '1px solid #e2e8f0' }}>
                      <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12, color: '#0f172a' }}>Key Learning Objectives</h3>
                      <ul style={{ paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <li>Understand the core concepts and principles of {training.category?.replace('_', ' ')}</li>
                        <li>Apply best practices in your day-to-day work</li>
                        <li>Follow company policies and guidelines</li>
                        <li>Know who to contact for support and escalation</li>
                      </ul>
                    </div>

                    <p style={{ marginBottom: 16 }}>
                      This training module has been designed to help you understand important aspects of working at our organization.
                      Please read through the content carefully and take the quiz at the end to complete this module.
                    </p>

                    <div style={{ padding: '20px', background: '#eef2ff', borderRadius: 10, border: '1px solid #e0e7ff' }}>
                      <h3 style={{ fontSize: 15, fontWeight: 700, color: '#4338ca', marginBottom: 8 }}>
                        📋 Important Points to Remember
                      </h3>
                      <ul style={{ paddingLeft: 20, color: '#4338ca', display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <li>Always follow company guidelines and policies</li>
                        <li>Report any violations or concerns to your manager or HR</li>
                        <li>This training content is confidential and for internal use only</li>
                        <li>Completion of this module is mandatory for all employees</li>
                      </ul>
                    </div>

                    <div style={{ marginTop: 32, padding: '16px', background: '#f0fdf4', borderRadius: 10, border: '1px solid #bbf7d0', textAlign: 'center' }}>
                      <CheckCircle2 className="w-6 h-6" style={{ color: '#10b981', margin: '0 auto 8px' }} />
                      <p style={{ color: '#14532d', fontWeight: 600, fontSize: 14 }}>
                        Scroll to the bottom and click the button below to mark this content as read
                      </p>
                    </div>
                  </div>
                ) : training.content_type === 'pdf' ? (
                  <div style={{ textAlign: 'center', padding: '40px' }}>
                    <FileText className="w-12 h-12" style={{ color: '#6366f1', margin: '0 auto 16px' }} />
                    <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>PDF Document</h3>
                    <a href={training.content_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                      Open PDF in New Tab
                    </a>
                    <p style={{ marginTop: 12, fontSize: 13, color: '#64748b' }}>
                      After reading the document, click the completion button below.
                    </p>
                  </div>
                ) : training.content_type === 'video' ? (
                  <div>
                    <video
                      src={training.content_url}
                      controls
                      style={{ width: '100%', borderRadius: 10, background: '#000' }}
                      onTimeUpdate={(e) => {
                        const video = e.currentTarget;
                        if (video.duration && video.currentTime / video.duration > 0.85) {
                          markContentRead();
                        }
                      }}
                    />
                    <p style={{ marginTop: 12, fontSize: 13, color: '#64748b', textAlign: 'center' }}>
                      Watch at least 85% of the video to mark it as complete.
                    </p>
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px' }}>
                    <BookOpen className="w-12 h-12" style={{ color: '#6366f1', margin: '0 auto 16px' }} />
                    <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Training Content</h3>
                    {training.content_url && (
                      <a href={training.content_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                        Open Content
                      </a>
                    )}
                  </div>
                )}
              </div>

              {/* Action buttons */}
              <div style={{ marginTop: 24, display: 'flex', gap: 12, justifyContent: 'flex-end', alignItems: 'center' }}>
                {!contentRead ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#94a3b8', fontSize: 13 }}>
                    <Clock className="w-4 h-4" />
                    Read through the content above to enable completion
                  </div>
                ) : quiz ? (
                  <button onClick={() => setShowQuiz(true)} className="btn btn-primary">
                    Take Quiz to Complete <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button onClick={markCompleted} className="btn btn-success">
                    <CheckCircle2 className="w-4 h-4" /> Mark Complete
                  </button>
                )}
              </div>
            </>
          )}
        </div>

        {/* Right: Progress panel */}
        <div className="training-progress-panel">
          <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', marginBottom: 16 }}>Your Progress</h3>

          <div style={{
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            borderRadius: 12, padding: '16px', color: 'white', marginBottom: 16,
          }}>
            <div style={{ fontSize: 32, fontWeight: 900, marginBottom: 4 }}>
              {completed ? 100 : assignment?.progress || 0}%
            </div>
            <div style={{ fontSize: 12, opacity: 0.85 }}>Module Complete</div>
            <div style={{ marginTop: 10, height: 6, background: 'rgba(255,255,255,0.2)', borderRadius: 99, overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${completed ? 100 : assignment?.progress || 0}%`,
                background: 'rgba(255,255,255,0.8)',
                borderRadius: 99,
                transition: 'width 0.5s',
              }} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', background: '#f8fafc', borderRadius: 8 }}>
              <span style={{ color: '#64748b' }}>Status</span>
              <span style={{ fontWeight: 700, color: completed ? '#10b981' : '#6366f1' }}>
                {completed ? '✅ Completed' : assignment?.status?.replace('_', ' ')}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', background: '#f8fafc', borderRadius: 8 }}>
              <span style={{ color: '#64748b' }}>Duration</span>
              <span style={{ fontWeight: 600 }}>{training.duration_minutes} min</span>
            </div>
            {training.passing_score > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', background: '#f8fafc', borderRadius: 8 }}>
                <span style={{ color: '#64748b' }}>Pass Score</span>
                <span style={{ fontWeight: 600 }}>{training.passing_score}%</span>
              </div>
            )}
            {quiz && (
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', background: '#f8fafc', borderRadius: 8 }}>
                <span style={{ color: '#64748b' }}>Quiz</span>
                <span style={{ fontWeight: 600 }}>{quiz.max_attempts} attempts</span>
              </div>
            )}
          </div>

          {completed && (
            <Link href="/employee/certificates" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 16 }}>
              <Award className="w-4 h-4" /> View Certificate
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

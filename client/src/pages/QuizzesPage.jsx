import React, { useEffect, useState } from 'react';
import { CheckSquare, Plus, Clock, Award, Trash2, History } from 'lucide-react';
import { studyService } from '../services/studyService.js';
import { useToast } from '../hooks/useToast.js';
import { formatDate, getApiErrorMessage } from '../utils/formatters.js';
import { Card } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { EmptyState } from '../components/feedback/EmptyState.jsx';

const emptyQuestion = () => ({
  prompt: '',
  options: ['', '', '', ''],
  correctIndex: 0,
  explanation: '',
});

export function QuizzesPage() {
  const toast = useToast();
  const [quizzes, setQuizzes] = useState([]);
  const [analytics, setAnalytics] = useState({ attempts: [], weakTopics: [] });
  const [createOpen, setCreateOpen] = useState(false);

  const [activeQuiz, setActiveQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [secondsElapsed, setSecondsElapsed] = useState(0);

  const [quizMeta, setQuizMeta] = useState({
    title: '',
    subject: '',
    durationMinutes: 10,
    negativeMarking: 0.25,
  });
  const [draftQuestions, setDraftQuestions] = useState([emptyQuestion()]);

  const load = async () => {
    try {
      const [qRes, aRes] = await Promise.all([
        studyService.listQuizzes(),
        studyService.getQuizAnalytics(),
      ]);
      setQuizzes(qRes.data.quizzes || []);
      setAnalytics(aRes.data);
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!activeQuiz || result) return undefined;
    const timer = setInterval(() => setSecondsElapsed((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [activeQuiz, result]);

  const startQuiz = async (id) => {
    try {
      const res = await studyService.getQuizForAttempt(id);
      setActiveQuiz(res.data);
      setAnswers({});
      setResult(null);
      setSecondsElapsed(0);
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const submitAttempt = async () => {
    try {
      const payload = {
        answers: activeQuiz.questions.map((q) => ({
          questionId: q._id,
          selectedIndex: answers[q._id] ?? -1,
        })),
        timeTakenSeconds: secondsElapsed,
      };
      const res = await studyService.submitQuizAttempt(activeQuiz.quiz._id, payload);
      setResult(res.data);
      toast('Quiz graded! (+25 XP)', 'success');
      load();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const cleanedQuestions = draftQuestions.map((q) => ({
        prompt: q.prompt,
        options: q.options.filter(Boolean),
        correctIndex: Number(q.correctIndex),
        explanation: q.explanation,
      }));
      await studyService.createQuiz({
        ...quizMeta,
        durationMinutes: Number(quizMeta.durationMinutes),
        negativeMarking: Number(quizMeta.negativeMarking),
        questions: cleanedQuestions,
      });
      toast('Quiz published!', 'success');
      setCreateOpen(false);
      setQuizMeta({ title: '', subject: '', durationMinutes: 10, negativeMarking: 0.25 });
      setDraftQuestions([emptyQuestion()]);
      load();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const updateQuestionField = (idx, field, value) => {
    setDraftQuestions((prev) =>
      prev.map((q, i) => (i === idx ? { ...q, [field]: value } : q))
    );
  };

  const updateOption = (qIdx, optIdx, value) => {
    setDraftQuestions((prev) =>
      prev.map((q, i) =>
        i === qIdx
          ? { ...q, options: q.options.map((o, oi) => (oi === optIdx ? value : o)) }
          : q
      )
    );
  };

  const answeredCount = activeQuiz
    ? activeQuiz.questions.filter((q) => answers[q._id] !== undefined).length
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            Practice Quizzes & Weak Topic Radar
          </h1>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Timed MCQs with negative marking, instant explanations, and score history.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" /> Create Multi-Question Quiz
        </Button>
      </div>

      {activeQuiz ? (
        <Card className="space-y-6 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <h2 className="text-lg font-bold text-ink">{activeQuiz.quiz.title}</h2>
              <p className="text-xs text-ink-secondary">
                {activeQuiz.quiz.subject} • {answeredCount}/{activeQuiz.questions.length} answered • Negative marking: {activeQuiz.quiz.negativeMarking}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 rounded-lg border border-border bg-subtle px-2.5 py-1 font-mono text-xs text-brand-accent">
                <Clock className="h-3.5 w-3.5" /> {Math.floor(secondsElapsed / 60)}m {secondsElapsed % 60}s
              </span>
              <Button variant="secondary" size="sm" onClick={() => setActiveQuiz(null)}>
                Exit
              </Button>
            </div>
          </div>

          {result ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-xl border border-border bg-subtle/60 p-4">
                <div>
                  <p className="text-base font-bold text-ink">
                    Score: {result.attempt.score} / {result.attempt.maxScore}
                  </p>
                  <p className="text-xs text-ink-secondary">
                    Accuracy: {result.attempt.accuracy}% • Completed in {result.attempt.timeTakenSeconds}s
                  </p>
                </div>
                <Badge tone={result.attempt.accuracy >= 60 ? 'green' : 'amber'}>
                  {result.attempt.accuracy >= 60 ? 'Passed' : 'Needs Review'}
                </Badge>
              </div>
              {result.breakdown.map((b, i) => (
                <div key={b.questionId} className="rounded-lg border border-border p-3.5 text-xs">
                  <p className="font-semibold text-ink">
                    Q{i + 1}: {b.isCorrect ? 'Correct ✓' : 'Incorrect ✗'}
                  </p>
                  {b.explanation && <p className="mt-1 text-ink-secondary">{b.explanation}</p>}
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-5">
              {activeQuiz.questions.map((q, idx) => (
                <div key={q._id} className="space-y-2.5 rounded-xl border border-border p-4">
                  <p className="text-sm font-semibold text-ink">
                    {idx + 1}. {q.prompt}
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {q.options.map((opt, optIdx) => (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => setAnswers({ ...answers, [q._id]: optIdx })}
                        className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                          answers[q._id] === optIdx
                            ? 'border-brand-accent bg-lavender-soft font-semibold text-ink'
                            : 'border-border bg-canvas hover:bg-subtle'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <Button onClick={submitAttempt}>Submit & Grade Quiz</Button>
            </div>
          )}
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
            {quizzes.length === 0 ? (
              <div className="sm:col-span-2">
                <EmptyState
                  icon={CheckSquare}
                  title="No quizzes published yet"
                  description="Create a practice quiz with MCQs to test yourself and peers."
                />
              </div>
            ) : (
              quizzes.map((q) => (
                <Card key={q._id} hover className="flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between">
                      <Badge tone="blue">{q.subject}</Badge>
                      <span className="font-mono text-[11px] text-ink-muted">
                        {q.attemptsCount || 0} attempts
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-sm font-semibold text-ink">{q.title}</h3>
                    <p className="mt-1 text-xs text-ink-muted">
                      {q.questionsCount} questions • {q.durationMinutes} min
                    </p>
                  </div>
                  <Button size="sm" className="mt-4" onClick={() => startQuiz(q._id)}>
                    Start Practice Test
                  </Button>
                </Card>
              ))
            )}
          </div>

          <div className="space-y-4 lg:col-span-4">
            <Card className="p-5">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
                <Award className="h-4 w-4 text-lavender" /> Weak Topic Detector
              </h2>
              {analytics.weakTopics.length === 0 ? (
                <p className="text-xs text-ink-muted">Complete quizzes to detect weak subjects.</p>
              ) : (
                <div className="space-y-2.5">
                  {analytics.weakTopics.map((wt) => (
                    <div key={wt.subject} className="flex items-center justify-between text-xs">
                      <span className="font-medium text-ink">{wt.subject}</span>
                      <Badge tone={wt.averageAccuracy < 60 ? 'red' : 'green'}>
                        {wt.averageAccuracy}% avg
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card className="p-5">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
                <History className="h-4 w-4 text-brand-accent" /> Score History
              </h2>
              {analytics.attempts.length === 0 ? (
                <p className="text-xs text-ink-muted">No attempts recorded yet.</p>
              ) : (
                <div className="space-y-2">
                  {analytics.attempts.slice(0, 5).map((att) => (
                    <div key={att._id} className="flex items-center justify-between rounded-lg border border-border p-2.5 text-xs">
                      <div className="min-w-0">
                        <p className="truncate font-medium text-ink">{att.quizId?.title || 'Quiz'}</p>
                        <p className="text-[10px] text-ink-muted">{formatDate(att.createdAt)}</p>
                      </div>
                      <Badge tone="blue">{att.accuracy}%</Badge>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Practice Quiz" maxWidth="max-w-2xl">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Quiz Title"
            required
            value={quizMeta.title}
            onChange={(e) => setQuizMeta({ ...quizMeta, title: e.target.value })}
          />
          <div className="grid gap-3 sm:grid-cols-3">
            <Input
              label="Subject"
              required
              value={quizMeta.subject}
              onChange={(e) => setQuizMeta({ ...quizMeta, subject: e.target.value })}
            />
            <Input
              label="Minutes"
              type="number"
              value={quizMeta.durationMinutes}
              onChange={(e) => setQuizMeta({ ...quizMeta, durationMinutes: e.target.value })}
            />
            <Input
              label="Neg. Marking"
              type="number"
              step="0.25"
              value={quizMeta.negativeMarking}
              onChange={(e) => setQuizMeta({ ...quizMeta, negativeMarking: e.target.value })}
            />
          </div>

          <div className="space-y-3 border-t border-border pt-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink">
                Questions ({draftQuestions.length})
              </span>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => setDraftQuestions((prev) => [...prev, emptyQuestion()])}
              >
                <Plus className="h-3.5 w-3.5" /> Add Question
              </Button>
            </div>

            {draftQuestions.map((q, qIdx) => (
              <div key={qIdx} className="space-y-2 rounded-xl border border-border bg-subtle/40 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-brand-accent">Question {qIdx + 1}</span>
                  {draftQuestions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setDraftQuestions((prev) => prev.filter((_, i) => i !== qIdx))}
                      className="text-ink-muted hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <Input
                  placeholder="Question prompt"
                  required
                  value={q.prompt}
                  onChange={(e) => updateQuestionField(qIdx, 'prompt', e.target.value)}
                />
                <div className="grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, optIdx) => (
                    <Input
                      key={optIdx}
                      placeholder={`Option ${optIdx + 1}`}
                      required={optIdx < 2}
                      value={opt}
                      onChange={(e) => updateOption(qIdx, optIdx, e.target.value)}
                    />
                  ))}
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <Input
                    label="Correct Option Index (0-3)"
                    type="number"
                    min="0"
                    max="3"
                    value={q.correctIndex}
                    onChange={(e) => updateQuestionField(qIdx, 'correctIndex', e.target.value)}
                  />
                  <Input
                    label="Explanation"
                    value={q.explanation}
                    onChange={(e) => updateQuestionField(qIdx, 'explanation', e.target.value)}
                  />
                </div>
              </div>
            ))}
          </div>

          <Button type="submit" className="w-full">Publish Quiz</Button>
        </form>
      </Modal>
    </div>
  );
}

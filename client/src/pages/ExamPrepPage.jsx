import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, BookOpen, FileText, CheckSquare, ListChecks } from 'lucide-react';
import { uniqueService } from '../services/uniqueService.js';
import { useAcademicFacets } from '../hooks/useAcademicFacets.js';
import { Card } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';

export function ExamPrepPage() {
  const [subject, setSubject] = useState('');
  const [bundle, setBundle] = useState({ notes: [], pyqs: [], quizzes: [], tasks: [] });
  const { subjects: facetSubjects, isGuideOnly } = useAcademicFacets();

  useEffect(() => {
    uniqueService
      .getExamPrep(subject)
      .then((res) => setBundle(res.data))
      .catch(() => {});
  }, [subject]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-ink">
            <GraduationCap className="h-5 w-5 text-lavender" />
            Exam Preparation Mode
          </h1>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Unified cockpit combining notes, previous-year papers (PYQs), quizzes, and revision tasks.
          </p>
        </div>

        <select
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="h-9 rounded-lg border border-border bg-surface px-3 text-xs text-ink"
        >
          <option value="">All Subjects</option>
          {facetSubjects.map((s) => (
            <option key={s} value={isGuideOnly ? '' : s} disabled={isGuideOnly}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
            <BookOpen className="h-4 w-4 text-brand-accent" /> Top Notes ({bundle.notes.length})
          </h2>
          <div className="space-y-2">
            {bundle.notes.length === 0 ? (
              <p className="text-xs text-ink-muted">No notes found for this filter.</p>
            ) : (
              bundle.notes.map((n) => (
                <Link key={n._id} to={`/notes/${n._id}`} className="flex items-center justify-between rounded-lg border border-border p-2.5 text-xs hover:bg-subtle">
                  <span className="font-medium text-ink">{n.title}</span>
                  <Badge tone="blue">{n.fileType}</Badge>
                </Link>
              ))
            )}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
            <FileText className="h-4 w-4 text-lavender" /> PYQ Library ({bundle.pyqs.length})
          </h2>
          <div className="space-y-2">
            {bundle.pyqs.length === 0 ? (
              <p className="text-xs text-ink-muted">No PYQs uploaded for this subject yet.</p>
            ) : (
              bundle.pyqs.map((p) => (
                <Link key={p._id} to={`/notes/${p._id}`} className="flex items-center justify-between rounded-lg border border-border p-2.5 text-xs hover:bg-subtle">
                  <span className="font-medium text-ink">{p.title}</span>
                  <Badge tone="lavender">PYQ</Badge>
                </Link>
              ))
            )}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
            <CheckSquare className="h-4 w-4 text-emerald-600" /> Practice Quizzes ({bundle.quizzes.length})
          </h2>
          <div className="space-y-2">
            {bundle.quizzes.length === 0 ? (
              <p className="text-xs text-ink-muted">No quizzes available yet.</p>
            ) : (
              bundle.quizzes.map((q) => (
                <Link key={q._id} to="/quizzes" className="flex items-center justify-between rounded-lg border border-border p-2.5 text-xs hover:bg-subtle">
                  <span className="font-medium text-ink">{q.title}</span>
                  <span className="text-ink-muted">{q.questionsCount} Qs</span>
                </Link>
              ))
            )}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
            <ListChecks className="h-4 w-4 text-amber-600" /> Revision Tasks ({bundle.tasks.length})
          </h2>
          <div className="space-y-2">
            {bundle.tasks.length === 0 ? (
              <p className="text-xs text-ink-muted">No revision tasks scheduled.</p>
            ) : (
              bundle.tasks.map((t) => (
                <div key={t._id} className="flex items-center justify-between rounded-lg border border-border p-2.5 text-xs">
                  <span className="font-medium text-ink">{t.title}</span>
                  <Badge tone={t.status === 'done' ? 'green' : 'neutral'}>{t.status}</Badge>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { HelpCircle, Plus, ThumbsUp, ThumbsDown, CheckCircle2, Search } from 'lucide-react';
import { communityService } from '../services/communityService.js';
import { useAcademicFacets } from '../hooks/useAcademicFacets.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { useToast } from '../hooks/useToast.js';
import { formatDate, getApiErrorMessage } from '../utils/formatters.js';
import { Card } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { EmptyState } from '../components/feedback/EmptyState.jsx';

export function DoubtsPage() {
  const user = useSelector((state) => state.auth.user);
  const toast = useToast();
  const { subjects: facetSubjects, isGuideOnly } = useAcademicFacets();
  const [questions, setQuestions] = useState([]);
  const [searchQ, setSearchQ] = useState('');
  const debouncedQ = useDebounce(searchQ, 300);
  const [subjectFilter, setSubjectFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [askOpen, setAskOpen] = useState(false);
  const [form, setForm] = useState({ title: '', subject: '', body: '' });
  const [answerText, setAnswerText] = useState('');

  const loadQuestions = async () => {
    try {
      const res = await communityService.listQuestions({
        q: debouncedQ || undefined,
        subject: subjectFilter || undefined,
      });
      setQuestions(res.data.questions || []);
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  useEffect(() => {
    loadQuestions();
  }, [debouncedQ, subjectFilter]);

  const openDetail = async (id) => {
    try {
      const res = await communityService.getQuestionDetail(id);
      setSelected(res.data);
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const handleAsk = async (e) => {
    e.preventDefault();
    try {
      await communityService.createQuestion(form);
      toast('Question posted! (+10 XP)', 'success');
      setAskOpen(false);
      setForm({ title: '', subject: '', body: '' });
      loadQuestions();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const handleAnswer = async (e) => {
    e.preventDefault();
    if (!selected?.question?._id || !answerText.trim()) return;
    try {
      await communityService.addAnswer(selected.question._id, answerText.trim());
      setAnswerText('');
      toast('Answer posted! (+20 XP)', 'success');
      openDetail(selected.question._id);
      loadQuestions();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const handleVote = async (answerId, vote) => {
    try {
      await communityService.voteAnswer(selected.question._id, answerId, vote);
      openDetail(selected.question._id);
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const handleAccept = async (answerId) => {
    try {
      await communityService.acceptAnswer(selected.question._id, answerId);
      toast('Answer accepted!', 'success');
      openDetail(selected.question._id);
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Academic Doubt Solving</h1>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Ask conceptual questions, upvote helpful answers, and earn XP.
          </p>
        </div>
        <Button onClick={() => setAskOpen(true)}>
          <Plus className="h-4 w-4" />
          Ask a Doubt
        </Button>
      </div>

      <Card className="grid gap-3 p-3.5 sm:grid-cols-12">
        <div className="relative sm:col-span-8">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
            placeholder="Search academic doubts..."
            className="h-9 w-full rounded-lg border border-border bg-canvas pl-9 pr-3 text-xs text-ink focus:border-brand-accent focus:outline-none"
          />
        </div>
        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="h-9 rounded-lg border border-border bg-canvas px-3 text-xs text-ink sm:col-span-4"
        >
          <option value="">All Subjects</option>
          {facetSubjects.map((s) => (
            <option key={s} value={isGuideOnly ? '' : s} disabled={isGuideOnly}>
              {s}
            </option>
          ))}
        </select>
      </Card>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          {questions.length === 0 ? (
            <EmptyState
              icon={HelpCircle}
              title="No questions posted yet"
              description="Ask your first academic question to get peer explanations."
            />
          ) : (
            questions.map((q) => (
              <Card
                key={q._id}
                hover
                onClick={() => openDetail(q._id)}
                className={`cursor-pointer p-4 ${
                  selected?.question?._id === q._id ? 'border-brand-accent' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <Badge tone="blue">{q.subject}</Badge>
                  {q.acceptedAnswerId && <Badge tone="green">Solved</Badge>}
                </div>
                <h3 className="mt-2 text-sm font-semibold text-ink">{q.title}</h3>
                <p className="mt-1 text-[11px] text-ink-muted">
                  By {q.authorId?.name} • {q.answersCount} answers • {formatDate(q.createdAt)}
                </p>
              </Card>
            ))
          )}
        </div>

        <div className="lg:col-span-7">
          {!selected ? (
            <Card className="p-8 text-center text-xs text-ink-muted">
              Select a question to read peer answers or contribute your own explanation.
            </Card>
          ) : (
            <Card className="space-y-5 p-6">
              <div className="border-b border-border pb-4">
                <Badge tone="blue">{selected.question.subject}</Badge>
                <h2 className="mt-2 text-lg font-bold text-ink">{selected.question.title}</h2>
                <p className="mt-2 whitespace-pre-wrap text-sm text-ink-secondary">
                  {selected.question.body}
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  Answers ({selected.answers.length})
                </h3>
                {selected.answers.map((ans) => (
                  <div
                    key={ans._id}
                    className={`rounded-xl border p-4 ${
                      ans.isAccepted
                        ? 'border-emerald-300 bg-emerald-50/40 dark:border-emerald-900 dark:bg-emerald-950/20'
                        : 'border-border bg-canvas'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-ink">{ans.authorId?.name}</span>
                      {ans.isAccepted && (
                        <Badge tone="green">
                          <CheckCircle2 className="h-3 w-3" /> Accepted
                        </Badge>
                      )}
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-sm text-ink-secondary">{ans.body}</p>
                    <div className="mt-3 flex items-center gap-2">
                      <Button size="sm" variant="ghost" onClick={() => handleVote(ans._id, 'up')}>
                        <ThumbsUp className="h-3.5 w-3.5" /> {ans.upvotes?.length || 0}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleVote(ans._id, 'down')}>
                        <ThumbsDown className="h-3.5 w-3.5" /> {ans.downvotes?.length || 0}
                      </Button>
                      {selected.question.authorId?._id === user?.id && !ans.isAccepted && (
                        <Button size="sm" variant="secondary" onClick={() => handleAccept(ans._id)}>
                          Accept Answer
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAnswer} className="space-y-2 border-t border-border pt-4">
                <textarea
                  rows={3}
                  required
                  value={answerText}
                  onChange={(e) => setAnswerText(e.target.value)}
                  placeholder="Write a clear, helpful explanation..."
                  className="w-full rounded-lg border border-border bg-canvas p-3 text-sm text-ink focus:border-brand-accent focus:outline-none"
                />
                <Button type="submit" size="sm">Post Answer</Button>
              </form>
            </Card>
          )}
        </div>
      </div>

      <Modal open={askOpen} onClose={() => setAskOpen(false)} title="Ask an Academic Doubt">
        <form onSubmit={handleAsk} className="space-y-3.5">
          <Input
            label="Question Title"
            required
            placeholder="e.g. How does Dijkstra handle negative edge weights?"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <Input
            label="Subject"
            required
            placeholder="e.g. Data Structures & Algorithms"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
          />
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-ink-secondary">Details</label>
            <textarea
              rows={4}
              required
              value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })}
              className="w-full rounded-lg border border-border bg-surface p-2.5 text-sm text-ink"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setAskOpen(false)}>Cancel</Button>
            <Button type="submit">Post Question</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

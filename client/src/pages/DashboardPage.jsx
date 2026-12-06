import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Flame,
  Clock,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Upload,
  MessageSquare,
  Headphones,
  CheckSquare,
  Layers,
  CalendarClock,
  Star,
  Download,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { notesService } from '../services/notesService.js';
import { studyService } from '../services/studyService.js';
import { Card } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { CardSkeletonGrid } from '../components/feedback/Skeleton.jsx';
import { EmptyState } from '../components/feedback/EmptyState.jsx';

const QUICK_MODULES = [
  {
    label: 'Discover Notes',
    to: '/notes',
    icon: BookOpen,
    tone: 'border-sky-200 bg-sky-50/80 text-sky-700 dark:border-sky-900/50 dark:bg-sky-950/30 dark:text-sky-300',
  },
  {
    label: 'Real-Time Chat',
    to: '/chat',
    icon: MessageSquare,
    tone: 'border-emerald-200 bg-emerald-50/80 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300',
  },
  {
    label: 'Focus Rooms',
    to: '/focus-rooms',
    icon: Headphones,
    tone: 'border-indigo-200 bg-indigo-50/80 text-indigo-700 dark:border-indigo-900/50 dark:bg-indigo-950/30 dark:text-indigo-300',
  },
  {
    label: 'Quizzes & Tests',
    to: '/quizzes',
    icon: CheckSquare,
    tone: 'border-amber-200 bg-amber-50/80 text-amber-700 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300',
  },
  {
    label: '3D Flashcards',
    to: '/flashcards',
    icon: Layers,
    tone: 'border-violet-200 bg-violet-50/80 text-violet-700 dark:border-violet-900/50 dark:bg-violet-950/30 dark:text-violet-300',
  },
  {
    label: 'Study Planner',
    to: '/planner',
    icon: CalendarClock,
    tone: 'border-rose-200 bg-rose-50/80 text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300',
  },
];

export function DashboardPage() {
  const user = useSelector((state) => state.auth.user);
  const [loading, setLoading] = useState(true);
  const [recommended, setRecommended] = useState([]);
  const [library, setLibrary] = useState({ bookmarks: [] });
  const [tasks, setTasks] = useState([]);
  const [sessions, setSessions] = useState({ sessions: [], totalMinutes: 0 });
  const [quizStats, setQuizStats] = useState({ attempts: [], weakTopics: [] });

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      notesService.recommendations(),
      notesService.getLibrary(),
      studyService.listTasks(),
      studyService.listSessions(),
      studyService.getQuizAnalytics(),
    ])
      .then(([recRes, libRes, taskRes, sessRes, quizRes]) => {
        if (!active) return;
        if (recRes.status === 'fulfilled') setRecommended(recRes.value.data.notes || []);
        if (libRes.status === 'fulfilled') setLibrary(libRes.value.data || { bookmarks: [] });
        if (taskRes.status === 'fulfilled') setTasks(taskRes.value.data.tasks || []);
        if (sessRes.status === 'fulfilled') setSessions(sessRes.value.data || { sessions: [], totalMinutes: 0 });
        if (quizRes.status === 'fulfilled') setQuizStats(quizRes.value.data || { attempts: [], weakTopics: [] });
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const pendingTasks = tasks.filter((t) => t.status !== 'done').slice(0, 4);

  const toggleTaskDone = async (task) => {
    try {
      await studyService.updateTask(task._id, { status: 'done' });
      setTasks((prev) => prev.map((t) => (t._id === task._id ? { ...t, status: 'done' } : t)));
    } catch {
      // Ignore
    }
  };

  const streak = user?.streakCount || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-indigo-200/70 bg-gradient-to-r from-indigo-50/80 via-surface to-sky-50/70 p-5 shadow-card dark:border-indigo-900/40 dark:from-indigo-950/35 dark:via-surface dark:to-sky-950/25 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Academic Command Center
            </p>
            <h1 className="mt-1 text-xl font-bold tracking-tight text-ink sm:text-2xl">
              Welcome back, {user?.name?.split(' ')[0] || 'Scholar'}
            </h1>
            <p className="mt-0.5 text-xs text-ink-secondary sm:text-sm">
              Your live study progress, quick tools, and personalized recommendations.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link to="/ai">
              <Button variant="secondary" size="sm">
                <Sparkles className="h-3.5 w-3.5 text-lavender" />
                AI Assistant
              </Button>
            </Link>
            <Link to="/notes?upload=1">
              <Button size="sm" className="bg-gradient-to-r from-slate-900 via-indigo-900 to-indigo-700 text-white">
                <Upload className="h-3.5 w-3.5" />
                Upload Notes
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Strip (2x2 on mobile, 4-col on desktop) */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Link to="/leaderboard">
          <Card hover className="h-full border-indigo-200/70 bg-gradient-to-br from-indigo-50/60 to-surface p-4 dark:border-indigo-900/40 dark:from-indigo-950/30 dark:to-surface">
            <div className="flex items-center justify-between text-xs text-indigo-700 dark:text-indigo-300">
              <span className="font-medium">Academic XP</span>
              <Sparkles className="h-4 w-4 shrink-0" />
            </div>
            <p className="mt-2 font-mono text-xl font-bold text-ink sm:text-2xl">{user?.xp || 0}</p>
            <p className="mt-1 hidden text-[11px] text-ink-muted sm:block">Notes, doubts & quizzes</p>
          </Card>
        </Link>

        <Link to="/planner">
          <Card hover className="h-full border-amber-200/70 bg-gradient-to-br from-amber-50/60 to-surface p-4 dark:border-amber-900/40 dark:from-amber-950/30 dark:to-surface">
            <div className="flex items-center justify-between text-xs text-amber-700 dark:text-amber-300">
              <span className="font-medium">Study Streak</span>
              <Flame className="h-4 w-4 shrink-0" />
            </div>
            <p className="mt-2 font-mono text-xl font-bold text-ink sm:text-2xl">
              {streak} {streak === 1 ? 'day' : 'days'}
            </p>
            <p className="mt-1 hidden text-[11px] text-ink-muted sm:block">Daily active consistency</p>
          </Card>
        </Link>

        <Link to="/focus-rooms">
          <Card hover className="h-full border-sky-200/70 bg-gradient-to-br from-sky-50/60 to-surface p-4 dark:border-sky-900/40 dark:from-sky-950/30 dark:to-surface">
            <div className="flex items-center justify-between text-xs text-sky-700 dark:text-sky-300">
              <span className="font-medium">Focus Time</span>
              <Clock className="h-4 w-4 shrink-0" />
            </div>
            <p className="mt-2 font-mono text-xl font-bold text-ink sm:text-2xl">{sessions.totalMinutes}m</p>
            <p className="mt-1 hidden text-[11px] text-ink-muted sm:block">{sessions.sessions.length} logged sessions</p>
          </Card>
        </Link>

        <Link to="/library">
          <Card hover className="h-full border-emerald-200/70 bg-gradient-to-br from-emerald-50/60 to-surface p-4 dark:border-emerald-900/40 dark:from-emerald-950/30 dark:to-surface">
            <div className="flex items-center justify-between text-xs text-emerald-700 dark:text-emerald-300">
              <span className="font-medium">Saved Library</span>
              <BookOpen className="h-4 w-4 shrink-0" />
            </div>
            <p className="mt-2 font-mono text-xl font-bold text-ink sm:text-2xl">{library.bookmarks?.length || 0}</p>
            <p className="mt-1 hidden text-[11px] text-ink-muted sm:block">Bookmarked & annotated</p>
          </Card>
        </Link>
      </div>

      {/* Quick Launchpad */}
      <div>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-muted">
          Quick Launchpad
        </h2>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {QUICK_MODULES.map((m) => (
            <Link
              key={m.to}
              to={m.to}
              className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all hover:-translate-y-0.5 hover:shadow-card ${m.tone}`}
            >
              <m.icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{m.label}</span>
            </Link>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Subject Performance Chart */}
        <Card className="p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-ink">Subject Accuracy & Weak Topic Radar</h2>
              <p className="text-xs text-ink-muted">Computed from your completed quiz attempts</p>
            </div>
            <Link to="/quizzes" className="text-xs font-medium text-brand-accent hover:underline">
              Take a quiz →
            </Link>
          </div>
          {quizStats.weakTopics.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="No quiz attempts yet"
              description="Complete a practice quiz to unlock subject-level accuracy insights."
              action={
                <Link to="/quizzes">
                  <Button size="sm" variant="secondary">Explore Quizzes</Button>
                </Link>
              }
            />
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={quizStats.weakTopics}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-default)" />
                  <XAxis dataKey="subject" tick={{ fontSize: 11 }} stroke="var(--text-muted)" />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} stroke="var(--text-muted)" />
                  <Tooltip />
                  <Bar dataKey="averageAccuracy" fill="#4F46E5" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        {/* Upcoming Tasks */}
        <Card className="p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink">Upcoming Study Tasks</h2>
            <Link to="/planner" className="text-xs font-medium text-brand-accent hover:underline">
              Open Planner
            </Link>
          </div>
          {pendingTasks.length === 0 ? (
            <EmptyState
              title="No pending tasks"
              description="Add revision goals or exam countdowns in your Study Planner."
              action={
                <Link to="/planner">
                  <Button size="sm" variant="secondary">Add Task</Button>
                </Link>
              }
            />
          ) : (
            <div className="space-y-2.5">
              {pendingTasks.map((t) => (
                <button
                  key={t._id}
                  type="button"
                  onClick={() => toggleTaskDone(t)}
                  className="flex w-full items-center justify-between rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-left transition-colors hover:border-indigo-400"
                >
                  <div className="min-w-0 pr-2">
                    <p className="truncate text-xs font-medium text-ink">{t.title}</p>
                    <p className="text-[11px] text-ink-muted">{t.subject} • Tap to complete</p>
                  </div>
                  <Badge tone={t.priority === 'high' ? 'red' : 'neutral'}>{t.priority}</Badge>
                </button>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Recommended Notes */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold text-ink">Recommended Study Notes</h2>
          <Link to="/notes" className="inline-flex items-center gap-1 text-xs font-medium text-brand-accent hover:underline">
            Browse all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <CardSkeletonGrid count={3} />
        ) : recommended.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No notes uploaded yet"
            description="Be the first to share notes for your university and branch."
            action={
              <Link to="/notes?upload=1">
                <Button size="sm">Upload First Note</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recommended.slice(0, 6).map((note) => (
              <Link key={note._id} to={`/notes/${note._id}`}>
                <Card hover className="group relative h-full overflow-hidden p-4">
                  <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-indigo-500 to-sky-500 opacity-70 transition-opacity group-hover:opacity-100" />
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="blue">{note.subject}</Badge>
                    <span className="font-mono text-[11px] uppercase text-ink-muted">
                      {note.fileType}
                    </span>
                  </div>
                  <h3 className="mt-3 line-clamp-1 text-sm font-semibold text-ink">{note.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-ink-secondary">
                    {note.description || 'Academic study resource'}
                  </p>
                  <div className="mt-4 flex items-center justify-between text-[11px] text-ink-muted">
                    <span>By {note.authorId?.name || 'Student'}</span>
                    <span className="inline-flex items-center gap-2">
                      <span className="inline-flex items-center gap-0.5">
                        <Star className="h-3 w-3 text-amber-500" /> {note.averageRating || 0}
                      </span>
                      <span className="inline-flex items-center gap-0.5">
                        <Download className="h-3 w-3" /> {note.downloadCount || 0}
                      </span>
                    </span>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

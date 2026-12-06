import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Sparkles,
  MessageSquare,
  Shield,
  ArrowRight,
  Users,
  Star,
  Download,
  Smartphone,
  BellRing,
  RotateCw,
  Play,
  Pause,
  CheckCircle2,
  Zap,
} from 'lucide-react';
import { notesService } from '../services/notesService.js';
import { Button } from '../components/ui/Button.jsx';
import { Badge } from '../components/ui/Badge.jsx';

const SHOWCASE_TABS = [
  {
    id: 'reader',
    label: 'PDF + AI',
    badge: 'Smart Document Workspace',
    title: 'Operating Systems — Deadlocks & Scheduling',
    bullets: [
      '• Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait.',
      '• Banker’s Algorithm verifies safe resource allocation sequences.',
      '• Chat directly with any uploaded PDF, Markdown, or code file.',
    ],
    statLabel: 'Search Indexing',
    statValue: 'Full-Text',
    secondaryLabel: 'Annotations',
    secondaryValue: 'Synced',
  },
  {
    id: 'flashcard3d',
    label: '3D Flashcards',
    badge: 'Interactive Active Recall',
    title: 'Tap the 3D Card Below to Flip',
    isInteractiveFlip: true,
    front: 'What are the 4 Coffman conditions required for a Deadlock?',
    back: '1. Mutual Exclusion  2. Hold & Wait  3. No Preemption  4. Circular Wait',
    statLabel: 'Deck Mastery',
    statValue: '86%',
    secondaryLabel: 'Review Mode',
    secondaryValue: '3D Flip',
  },
  {
    id: 'focus',
    label: 'Focus Timer',
    badge: 'Live Peer Accountability',
    title: 'Silent Deep Work — Exam Prep Sprint',
    isInteractiveTimer: true,
    statLabel: 'Session Mode',
    statValue: 'Pomodoro',
    secondaryLabel: 'Focus Streak',
    secondaryValue: '14 Days',
  },
  {
    id: 'graph',
    label: 'Knowledge Graph',
    badge: 'Connected Learning',
    title: 'Subject & Topic Relationship Explorer',
    bullets: [
      '• Automatically links uploaded notes, PYQs, doubts, and quizzes.',
      '• Switch to Exam Prep Mode to bundle all revision materials.',
      '• Co-author shared Markdown notes live with classmates.',
    ],
    statLabel: 'Topics Mapped',
    statValue: 'Live DB',
    secondaryLabel: 'PYQ Library',
    secondaryValue: 'Indexed',
  },
];

export function LandingPage() {
  const [activeTab, setActiveTab] = useState(SHOWCASE_TABS[0]);
  const [demoFlipped, setDemoFlipped] = useState(false);
  const [demoTimerSec, setDemoTimerSec] = useState(25 * 60);
  const [demoTimerRunning, setDemoTimerRunning] = useState(false);
  const [featuredNotes, setFeaturedNotes] = useState([]);

  useEffect(() => {
    notesService
      .list({ limit: 3, sort: 'trending' })
      .then((res) => setFeaturedNotes(res.data.notes || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!demoTimerRunning) return undefined;
    const t = setInterval(() => setDemoTimerSec((s) => (s > 0 ? s - 1 : 25 * 60)), 1000);
    return () => clearInterval(t);
  }, [demoTimerRunning]);

  const mins = String(Math.floor(demoTimerSec / 60)).padStart(2, '0');
  const secs = String(demoTimerSec % 60).padStart(2, '0');

  return (
    <div className="overflow-x-hidden">
      {/* Vibrant Architectural Hero Section */}
      <section className="bg-dot-grid relative border-b border-border pb-16 pt-10 lg:pb-24 lg:pt-20">
        {/* Ambient Mesh Glows */}
        <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-indigo-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 top-10 h-80 w-80 rounded-full bg-sky-500/15 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-6"
            >
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/90 px-3 py-1 text-xs font-semibold text-indigo-700 shadow-card dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300">
                <Zap className="h-3.5 w-3.5 text-amber-500" />
                Multi-Student Academic OS • Desktop & Mobile
              </div>
              <h1 className="text-4xl font-extrabold tracking-tight text-ink sm:text-5xl lg:text-[3.4rem] lg:leading-[1.06]">
                One Workspace for <br />
                <span className="bg-gradient-to-r from-indigo-600 via-sky-500 to-violet-600 bg-clip-text text-transparent">
                  Notes, Peers & AI.
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-base">
                Share PDFs, code, and lecture slides. Co-edit study guides live, send voice & image
                messages with real-time read receipts, join Pomodoro Focus Rooms, and master exams
                with grounded AI tutoring.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link to="/login">
                  <Button
                    size="lg"
                    className="bg-gradient-to-r from-slate-900 via-indigo-900 to-indigo-700 text-white shadow-[0_12px_28px_-8px_rgba(79,70,229,0.5)] hover:opacity-95"
                  >
                    Launch Live Demo
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="secondary" size="lg">
                    Create Free Account
                  </Button>
                </Link>
                <Link to="/notes">
                  <Button variant="ghost" size="lg">
                    Browse Notes
                  </Button>
                </Link>
              </div>

              <div className="mt-8 grid grid-cols-3 gap-3 border-t border-border/80 pt-6 text-xs">
                <div>
                  <p className="font-mono text-base font-bold text-ink">16+</p>
                  <p className="text-ink-muted">Study Modules</p>
                </div>
                <div>
                  <p className="font-mono text-base font-bold text-indigo-600 dark:text-indigo-400">Live</p>
                  <p className="text-ink-muted">Chat & Co-Editing</p>
                </div>
                <div>
                  <p className="font-mono text-base font-bold text-emerald-600">Any File</p>
                  <p className="text-ink-muted">PDF, Code, Video</p>
                </div>
              </div>
            </motion.div>

            {/* 3D Perspective Interactive App Window */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08 }}
              className="perspective-1000 lg:col-span-6"
            >
              <motion.div
                whileHover={{ rotateY: -2, rotateX: 1.5 }}
                transition={{ type: 'spring', stiffness: 220, damping: 20 }}
                className="rounded-2xl border border-indigo-200/80 bg-surface p-4 shadow-[0_28px_70px_-15px_rgba(79,70,229,0.22)] dark:border-indigo-900/60 sm:p-5"
              >
                <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  </div>
                  <span className="rounded-full bg-subtle px-2.5 py-0.5 font-mono text-[10px] text-ink-muted">
                    studysphere.app/workspace
                  </span>
                </div>

                <div className="mb-4 grid grid-cols-2 gap-1.5 rounded-xl bg-subtle p-1 sm:grid-cols-4">
                  {SHOWCASE_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(tab);
                        setDemoFlipped(false);
                      }}
                      className={`rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-all ${
                        activeTab.id === tab.id
                          ? 'bg-gradient-to-r from-indigo-600 to-sky-600 text-white shadow-sm'
                          : 'text-ink-secondary hover:text-ink'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-ink">{activeTab.title}</p>
                    <p className="text-[11px] text-ink-muted">{activeTab.badge}</p>
                  </div>
                  <Badge tone="lavender">Interactive</Badge>
                </div>

                {activeTab.isInteractiveFlip ? (
                  <div className="perspective-1000 my-2">
                    <button
                      type="button"
                      onClick={() => setDemoFlipped((f) => !f)}
                      className={`preserve-3d relative min-h-[145px] w-full rounded-xl transition-transform duration-500 ${
                        demoFlipped ? 'rotate-y-180' : ''
                      }`}
                    >
                      <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-xl border border-indigo-200 bg-gradient-to-br from-indigo-50/70 to-surface p-4 text-center dark:border-indigo-900 dark:from-indigo-950/30 dark:to-surface">
                        <span className="mb-1 inline-flex items-center gap-1 text-[10px] font-semibold uppercase text-indigo-600">
                          <RotateCw className="h-3 w-3" /> Click to Flip 3D Card
                        </span>
                        <p className="text-xs font-semibold text-ink">{activeTab.front}</p>
                      </div>
                      <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col items-center justify-center rounded-xl border border-emerald-300 bg-gradient-to-br from-emerald-50/80 to-surface p-4 text-center dark:border-emerald-800 dark:from-emerald-950/30 dark:to-surface">
                        <span className="mb-1 text-[10px] font-semibold uppercase text-emerald-700 dark:text-emerald-300">
                          Answer
                        </span>
                        <p className="text-xs font-semibold text-ink">{activeTab.back}</p>
                      </div>
                    </button>
                  </div>
                ) : activeTab.isInteractiveTimer ? (
                  <div className="flex items-center justify-between rounded-xl border border-indigo-200/70 bg-gradient-to-r from-indigo-50/70 to-sky-50/70 p-4 dark:border-indigo-900 dark:from-indigo-950/30 dark:to-sky-950/30">
                    <div>
                      <p className="text-[11px] font-medium text-ink-secondary">Live Focus Timer</p>
                      <p className="font-mono text-3xl font-bold text-ink">{mins}:{secs}</p>
                    </div>
                    <Button size="sm" onClick={() => setDemoTimerRunning((r) => !r)}>
                      {demoTimerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                      {demoTimerRunning ? 'Pause' : 'Start Timer'}
                    </Button>
                  </div>
                ) : (
                  <div className="rounded-xl border border-border bg-subtle/70 p-4">
                    <ul className="space-y-2 text-xs leading-relaxed text-ink-secondary">
                      {activeTab.bullets.map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-border bg-canvas p-3">
                    <p className="text-[11px] text-ink-muted">{activeTab.statLabel}</p>
                    <p className="mt-0.5 font-mono text-base font-bold text-ink">{activeTab.statValue}</p>
                  </div>
                  <div className="rounded-xl border border-border bg-canvas p-3">
                    <p className="text-[11px] text-ink-muted">{activeTab.secondaryLabel}</p>
                    <p className="mt-0.5 font-mono text-base font-bold text-indigo-600 dark:text-indigo-400">
                      {activeTab.secondaryValue}
                    </p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Live Public Notes Preview */}
      {featuredNotes.length > 0 && (
        <section className="border-b border-border bg-surface py-12">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-ink">Trending Notes on StudySphere</h2>
                <p className="text-xs text-ink-secondary">
                  Click any note to open the multi-format reader, AI Tutor, and annotations.
                </p>
              </div>
              <Link to="/notes" className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
                Explore all notes →
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {featuredNotes.map((n) => (
                <Link
                  key={n._id}
                  to={`/notes/${n._id}`}
                  className="group relative overflow-hidden rounded-2xl border border-border bg-canvas p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-popover"
                >
                  <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 via-sky-500 to-violet-500 opacity-75 transition-opacity group-hover:opacity-100" />
                  <div className="flex items-center justify-between">
                    <Badge tone="blue">{n.subject}</Badge>
                    <span className="font-mono text-[11px] uppercase text-ink-muted">{n.fileType}</span>
                  </div>
                  <h3 className="mt-3 line-clamp-1 text-sm font-semibold text-ink">{n.title}</h3>
                  <div className="mt-3 flex items-center justify-between text-[11px] text-ink-muted">
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 text-amber-500" /> {n.averageRating || 0}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Download className="h-3.5 w-3.5" /> {n.downloadCount || 0} downloads
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Asymmetric Bento Grid + Mobile App Preview */}
      <section id="features" className="bg-subtle/50 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="max-w-2xl">
            <Badge tone="blue" className="mb-3">Built for Every Screen Size</Badge>
            <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Designed like a flagship workspace, on desktop and mobile.
            </h2>
            <p className="mt-2 text-sm text-ink-secondary">
              Every module is connected: AI generates quizzes, notes sync to chat, and mobile alerts keep your group moving.
            </p>
          </div>

          <div className="mt-10 grid gap-5 lg:grid-cols-12">
            {/* Wide Bento Card 1 */}
            <div className="rounded-2xl border border-sky-200/80 bg-gradient-to-br from-sky-50/70 via-surface to-surface p-6 shadow-card dark:border-sky-900/50 dark:from-sky-950/30 dark:via-surface dark:to-surface lg:col-span-7">
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-sky-200 bg-sky-100/80 text-sky-700 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300">
                <BookOpen className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-ink">Universal File Storage & Multi-Format Reader</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                Upload PDFs, DOCX, PPTX, Excel/CSV, Markdown, Python/JS/C++ code, images, audio, and video lectures.
                Read inline with zoom, page bookmarks, and grounded AI Document Chat.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {['PDF', 'DOCX', 'PPTX', 'PY / JS', 'MP4', 'ZIP', 'PYQ'].map((ext) => (
                  <span key={ext} className="rounded-lg border border-sky-200/80 bg-surface px-2.5 py-1 font-mono text-[11px] font-semibold text-sky-800 dark:border-sky-900 dark:text-sky-300">
                    {ext}
                  </span>
                ))}
              </div>
            </div>

            {/* Mobile App Mockup Bento Card */}
            <div className="flex flex-col justify-between rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/80 via-surface to-violet-50/60 p-6 shadow-card dark:border-indigo-900/50 dark:from-indigo-950/40 dark:via-surface dark:to-violet-950/20 lg:col-span-5 lg:row-span-2">
              <div>
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-200 bg-indigo-100/80 text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300">
                  <Smartphone className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-ink">App-Like Mobile Experience</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                  Installable Web App with thumb-friendly bottom navigation, voice notes, and real-time push alerts.
                </p>
              </div>

              {/* Phone Frame */}
              <div className="mx-auto mt-6 w-full max-w-[260px] rounded-[28px] border-4 border-slate-900 bg-surface p-3 shadow-popover dark:border-slate-700">
                <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-slate-300 dark:bg-slate-600" />
                <div className="space-y-2">
                  <div className="rounded-xl border border-indigo-200 bg-indigo-50/80 p-2.5 text-[11px] dark:border-indigo-900 dark:bg-indigo-950/40">
                    <p className="flex items-center gap-1 font-semibold text-indigo-700 dark:text-indigo-300">
                      <BellRing className="h-3 w-3" /> New Doubt Answer
                    </p>
                    <p className="text-ink-secondary">Meera replied to Dijkstra’s algorithm</p>
                  </div>
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-2.5 text-[11px] dark:border-emerald-900 dark:bg-emerald-950/30">
                    <p className="flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" /> Focus Room Live
                    </p>
                    <p className="text-ink-muted">4 classmates studying • 18:42 left</p>
                  </div>
                </div>
                <div className="mt-4 flex justify-around border-t border-border pt-2 text-[10px] font-semibold text-ink-muted">
                  <span className="text-indigo-600">Home</span>
                  <span>Notes</span>
                  <span>Chat</span>
                  <span>AI</span>
                </div>
              </div>
            </div>

            {/* Bento Card 2 */}
            <div className="rounded-2xl border border-violet-200/80 bg-gradient-to-br from-violet-50/70 via-surface to-surface p-6 shadow-card dark:border-violet-900/50 dark:from-violet-950/30 dark:via-surface dark:to-surface lg:col-span-4">
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-violet-200 bg-violet-100/80 text-violet-700 dark:border-violet-800 dark:bg-violet-950/60 dark:text-violet-300">
                <Sparkles className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-bold text-ink">AI Tutor → Quizzes & 3D Decks</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                Generate MCQs and flashcards with AI and save them straight into playable Quizzes & 3D Decks.
              </p>
            </div>

            {/* Bento Card 3 */}
            <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/70 via-surface to-surface p-6 shadow-card dark:border-emerald-900/50 dark:from-emerald-950/30 dark:via-surface dark:to-surface lg:col-span-3">
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-100/80 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                <MessageSquare className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-bold text-ink">WhatsApp-Grade Chat</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                Send voice notes, images, reactions, delete for everyone, and track live Seen receipts.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Dark-Contrast Workflow & Final CTA Section */}
      <section id="workflow" className="bg-slate-950 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-sky-400">
                How StudySphere Works
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                From messy lecture files to exam mastery in 3 steps.
              </h2>
            </div>
            <Link to="/register">
              <Button className="bg-white text-slate-950 hover:bg-slate-100">
                Start Free Now <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
              <span className="font-mono text-xs font-semibold text-sky-400">01 / UPLOAD</span>
              <h3 className="mt-2 text-base font-semibold">Share & Index Any File</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                Upload PDFs, slides, code, or media; StudySphere indexes text for smart search & AI chat.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
              <span className="font-mono text-xs font-semibold text-indigo-400">02 / COLLABORATE</span>
              <h3 className="mt-2 text-base font-semibold">Discuss & Co-Author</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                Join Focus Rooms, co-edit Markdown notes, send voice/image messages, and solve doubts.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
              <span className="font-mono text-xs font-semibold text-emerald-400">03 / MASTER</span>
              <h3 className="mt-2 text-base font-semibold">Quiz, Plan & Track</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                Turn AI summaries into quizzes & 3D flashcards while tracking weak topics and streaks.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

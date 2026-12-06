import React, { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { studyService } from '../services/studyService.js';
import { useToast } from '../hooks/useToast.js';
import { formatDate, getApiErrorMessage } from '../utils/formatters.js';
import { Card } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';

export function PlannerPage() {
  const toast = useToast();
  const [tasks, setTasks] = useState([]);
  const [sessions, setSessions] = useState({ sessions: [], totalMinutes: 0 });
  const [newTask, setNewTask] = useState({ title: '', subject: '', dueDate: '', priority: 'medium', isExam: false });

  // Pomodoro Timer (25 min default)
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  const load = async () => {
    try {
      const [tRes, sRes] = await Promise.all([studyService.listTasks(), studyService.listSessions()]);
      setTasks(tRes.data.tasks || []);
      setSessions(sRes.data);
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          studyService.logSession({ mode: 'pomodoro', durationMinutes: 25, subject: 'Focus Session' }).then(() => {
            toast('Pomodoro complete! (+15 XP)', 'success');
            load();
          });
          return 25 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const handleAddTask = async (e) => {
    e.preventDefault();
    try {
      await studyService.createTask(newTask);
      setNewTask({ title: '', subject: '', dueDate: '', priority: 'medium', isExam: false });
      toast('Task added', 'success');
      load();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const toggleDone = async (task) => {
    const nextStatus = task.status === 'done' ? 'todo' : 'done';
    try {
      await studyService.updateTask(task._id, { status: nextStatus });
      load();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const deleteTask = async (id) => {
    try {
      await studyService.deleteTask(id);
      load();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const logQuickSession = async () => {
    try {
      await studyService.logSession({ mode: 'deep_work', durationMinutes: 25, subject: 'Self Study' });
      toast('25m focus session logged (+15 XP)', 'success');
      load();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">Study Planner & Pomodoro</h1>
        <p className="mt-0.5 text-sm text-ink-secondary">
          Manage daily goals, exam countdowns, and deep-work focus blocks.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Pomodoro Card */}
        <Card className="flex flex-col items-center justify-center p-6 text-center lg:col-span-4">
          <Badge tone="lavender">Pomodoro Focus Timer</Badge>
          <p className="mt-5 font-mono text-5xl font-bold tracking-tight text-ink">
            {mins}:{secs}
          </p>
          <div className="mt-6 flex items-center gap-2.5">
            <Button onClick={() => setRunning((r) => !r)}>
              {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {running ? 'Pause' : 'Start'}
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setRunning(false);
                setSecondsLeft(25 * 60);
              }}
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
          <Button variant="ghost" size="sm" className="mt-4" onClick={logQuickSession}>
            Log Completed 25m Session
          </Button>
          <p className="mt-2 text-xs text-ink-muted">
            Total logged: {sessions.totalMinutes} minutes
          </p>
        </Card>

        {/* Task Manager */}
        <Card className="space-y-5 p-6 lg:col-span-8">
          <h2 className="text-sm font-semibold text-ink">Tasks & Exam Countdowns</h2>
          <form onSubmit={handleAddTask} className="grid gap-2.5 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <Input
                placeholder="Task or Exam title..."
                required
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
              />
            </div>
            <div className="sm:col-span-3">
              <Input
                placeholder="Subject"
                value={newTask.subject}
                onChange={(e) => setNewTask({ ...newTask, subject: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <Input
                type="date"
                value={newTask.dueDate}
                onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" className="w-full">
                <Plus className="h-4 w-4" /> Add
              </Button>
            </div>
          </form>

          <div className="space-y-2">
            {tasks.length === 0 ? (
              <p className="py-6 text-center text-xs text-ink-muted">No study tasks yet.</p>
            ) : (
              tasks.map((t) => (
                <div
                  key={t._id}
                  className="flex items-center justify-between rounded-lg border border-border bg-canvas px-3.5 py-2.5"
                >
                  <button
                    type="button"
                    onClick={() => toggleDone(t)}
                    className="flex items-center gap-3 text-left"
                  >
                    <CheckCircle2
                      className={`h-4 w-4 ${
                        t.status === 'done' ? 'text-emerald-600' : 'text-ink-muted'
                      }`}
                    />
                    <div>
                      <p
                        className={`text-xs font-medium ${
                          t.status === 'done' ? 'line-through text-ink-muted' : 'text-ink'
                        }`}
                      >
                        {t.title}
                      </p>
                      <p className="text-[11px] text-ink-muted">
                        {t.subject} {t.dueDate ? `• Due ${formatDate(t.dueDate)}` : ''}
                      </p>
                    </div>
                  </button>
                  <button type="button" onClick={() => deleteTask(t._id)} aria-label="Delete task">
                    <Trash2 className="h-4 w-4 text-ink-muted hover:text-red-600" />
                  </button>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

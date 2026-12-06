import React, { useEffect, useState } from 'react';
import { Headphones, Plus, Users, Play, Pause } from 'lucide-react';
import { uniqueService } from '../services/uniqueService.js';
import { useSocket } from '../hooks/useSocket.js';
import { useToast } from '../hooks/useToast.js';
import { getApiErrorMessage } from '../utils/formatters.js';
import { Card } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { EmptyState } from '../components/feedback/EmptyState.jsx';

export function FocusRoomsPage() {
  const socketRef = useSocket();
  const toast = useToast();
  const [rooms, setRooms] = useState([]);
  const [activeRoom, setActiveRoom] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({ name: '', subject: 'Deep Work', pomodoroMinutes: 25 });
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  const loadRooms = async () => {
    try {
      const res = await uniqueService.listFocusRooms();
      setRooms(res.data.rooms || []);
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  useEffect(() => {
    loadRooms();
  }, []);

  useEffect(() => {
    if (!running) return undefined;
    const t = setInterval(() => setSecondsLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [running]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await uniqueService.createFocusRoom(form);
      setCreateOpen(false);
      setForm({ name: '', subject: 'Deep Work', pomodoroMinutes: 25 });
      setActiveRoom(res.data.room);
      setSecondsLeft((res.data.room.pomodoroMinutes || 25) * 60);
      socketRef.current?.emit('focus:join', res.data.room._id);
      loadRooms();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const handleJoinToggle = async (room) => {
    try {
      const res = await uniqueService.toggleJoinFocusRoom(room._id);
      if (res.data.joined) {
        setActiveRoom(res.data.room);
        setSecondsLeft((room.pomodoroMinutes || 25) * 60);
        socketRef.current?.emit('focus:join', room._id);
      } else {
        setActiveRoom(null);
        setRunning(false);
        socketRef.current?.emit('focus:leave', room._id);
      }
      loadRooms();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-ink">
            <Headphones className="h-5 w-5 text-brand-accent" />
            Virtual Focus Rooms
          </h1>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Study silently alongside peers in live Pomodoro focus rooms.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" /> Launch Focus Room
        </Button>
      </div>

      {activeRoom && (
        <Card className="flex flex-col items-center justify-between gap-6 border-brand-accent p-6 sm:flex-row">
          <div>
            <Badge tone="lavender">Live Session Active</Badge>
            <h2 className="mt-2 text-lg font-bold text-ink">{activeRoom.name}</h2>
            <p className="text-xs text-ink-secondary">
              {activeRoom.subject} • {activeRoom.participants?.length || 1} peers focusing
            </p>
          </div>
          <div className="flex items-center gap-4">
            <span className="font-mono text-3xl font-bold text-ink">{mins}:{secs}</span>
            <Button onClick={() => setRunning((r) => !r)}>
              {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {running ? 'Pause' : 'Start'}
            </Button>
          </div>
        </Card>
      )}

      {rooms.length === 0 ? (
        <EmptyState
          icon={Headphones}
          title="No active focus rooms"
          description="Launch a virtual study room and invite classmates to focus together."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map((r) => (
            <Card key={r._id} className="flex flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between">
                  <Badge tone="blue">{r.subject}</Badge>
                  <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                    <Users className="h-3.5 w-3.5" /> {r.participants?.length || 0}
                  </span>
                </div>
                <h3 className="mt-2.5 text-sm font-semibold text-ink">{r.name}</h3>
                <p className="mt-1 text-xs text-ink-muted">{r.pomodoroMinutes} min Pomodoro blocks</p>
              </div>
              <Button size="sm" variant="secondary" className="mt-4" onClick={() => handleJoinToggle(r)}>
                {activeRoom?._id === r._id ? 'Leave Room' : 'Join Focus Room'}
              </Button>
            </Card>
          ))}
        </div>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Launch Focus Room">
        <form onSubmit={handleCreate} className="space-y-3.5">
          <Input
            label="Room Name"
            required
            placeholder="e.g. Late Night Algorithms Sprint"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Input
            label="Subject / Goal"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
          />
          <Input
            label="Pomodoro Duration (minutes)"
            type="number"
            min="5"
            max="120"
            value={form.pomodoroMinutes}
            onChange={(e) => setForm({ ...form, pomodoroMinutes: e.target.value })}
          />
          <Button type="submit" className="w-full">Launch Room</Button>
        </form>
      </Modal>
    </div>
  );
}

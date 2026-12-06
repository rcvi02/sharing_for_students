import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { UserCheck, Award } from 'lucide-react';
import { uniqueService } from '../services/uniqueService.js';
import { useToast } from '../hooks/useToast.js';
import { getApiErrorMessage } from '../utils/formatters.js';
import { Card } from '../components/ui/Card.jsx';
import { Avatar } from '../components/ui/Avatar.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Modal } from '../components/ui/Modal.jsx';

export function MentorshipPage() {
  const user = useSelector((state) => state.auth.user);
  const toast = useToast();
  const [mentors, setMentors] = useState([]);
  const [requests, setRequests] = useState([]);
  const [portfolio, setPortfolio] = useState(null);
  const [targetMentor, setTargetMentor] = useState(null);
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');

  const load = async () => {
    try {
      const [mRes, pRes] = await Promise.all([
        uniqueService.listMentorship(),
        uniqueService.getPortfolio(),
      ]);
      setMentors(mRes.data.mentors || []);
      setRequests(mRes.data.requests || []);
      setPortfolio(pRes.data);
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleRequest = async (e) => {
    e.preventDefault();
    try {
      await uniqueService.requestMentorship({
        mentorId: targetMentor._id,
        topic,
        message,
      });
      toast('Mentorship request sent!', 'success');
      setTargetMentor(null);
      setTopic('');
      setMessage('');
      load();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-ink">
          <UserCheck className="h-5 w-5 text-brand-accent" />
          Peer Mentorship & Academic Portfolio
        </h1>
        <p className="mt-0.5 text-sm text-ink-secondary">
          Connect with high-XP seniors for guidance and track your verified academic portfolio.
        </p>
      </div>

      {portfolio && (
        <Card className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Avatar name={portfolio.user.name} size="lg" />
              <div>
                <h2 className="text-base font-bold text-ink">{portfolio.user.name} — Academic Portfolio</h2>
                <p className="text-xs text-ink-secondary">
                  {portfolio.stats.totalNotes} Public Notes • {portfolio.stats.quizzesCompleted} Quizzes • {portfolio.stats.avgQuizAccuracy}% Avg Accuracy
                </p>
              </div>
            </div>
            <Badge tone="lavender" className="font-mono">
              <Award className="h-3.5 w-3.5" /> {portfolio.user.xp} XP
            </Badge>
          </div>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          <h2 className="text-sm font-semibold text-ink">Available Peer Mentors</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {mentors.map((m) => (
              <Card key={m._id} className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={m.name} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-ink">{m.name}</p>
                    <p className="text-[11px] text-ink-muted">{m.xp} XP • {m.streakCount}d streak</p>
                  </div>
                </div>
                <Button size="sm" variant="secondary" onClick={() => setTargetMentor(m)}>
                  Request
                </Button>
              </Card>
            ))}
          </div>
        </div>

        <Card className="p-5 lg:col-span-5">
          <h2 className="mb-3 text-sm font-semibold text-ink">Mentorship Requests</h2>
          {requests.length === 0 ? (
            <p className="text-xs text-ink-muted">No mentorship requests yet.</p>
          ) : (
            <div className="space-y-2.5">
              {requests.map((r) => (
                <div key={r._id} className="rounded-lg border border-border p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-ink">{r.topic}</span>
                    <Badge tone={r.status === 'accepted' ? 'green' : 'neutral'}>{r.status}</Badge>
                  </div>
                  <p className="mt-1 text-ink-muted">
                    {r.menteeId?.name} → {r.mentorId?.name}
                  </p>
                  {r.status === 'pending' && r.mentorId?._id === user?.id && (
                    <div className="mt-2 flex gap-2">
                      <Button
                        size="sm"
                        onClick={async () => {
                          try {
                            await uniqueService.respondMentorship(r._id, 'accepted');
                            toast('Mentorship accepted!', 'success');
                            load();
                          } catch (err) {
                            toast(getApiErrorMessage(err), 'error');
                          }
                        }}
                      >
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={async () => {
                          try {
                            await uniqueService.respondMentorship(r._id, 'declined');
                            toast('Request declined', 'info');
                            load();
                          } catch (err) {
                            toast(getApiErrorMessage(err), 'error');
                          }
                        }}
                      >
                        Decline
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Modal open={Boolean(targetMentor)} onClose={() => setTargetMentor(null)} title={`Request Mentorship from ${targetMentor?.name || ''}`}>
        <form onSubmit={handleRequest} className="space-y-3.5">
          <Input label="Topic / Goal" required value={topic} onChange={(e) => setTopic(e.target.value)} />
          <Input label="Message" value={message} onChange={(e) => setMessage(e.target.value)} />
          <Button type="submit" className="w-full">Send Request</Button>
        </form>
      </Modal>
    </div>
  );
}

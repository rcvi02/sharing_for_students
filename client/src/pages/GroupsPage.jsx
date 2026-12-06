import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Plus, Megaphone, Calendar, MessageSquare } from 'lucide-react';
import { communityService } from '../services/communityService.js';
import { useToast } from '../hooks/useToast.js';
import { formatDate, getApiErrorMessage } from '../utils/formatters.js';
import { Card } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { EmptyState } from '../components/feedback/EmptyState.jsx';

export function GroupsPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [groups, setGroups] = useState([]);
  const [selected, setSelected] = useState(null);
  const [detailTab, setDetailTab] = useState('announcements');
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({ name: '', subject: '', description: '', visibility: 'public' });
  const [announcement, setAnnouncement] = useState({ title: '', content: '' });
  const [eventForm, setEventForm] = useState({ title: '', description: '', scheduledAt: '' });

  const loadGroups = async () => {
    try {
      const res = await communityService.listGroups();
      setGroups(res.data.groups || []);
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  useEffect(() => {
    loadGroups();
  }, []);

  const openDetail = async (id) => {
    try {
      const res = await communityService.getGroupDetail(id);
      setSelected(res.data);
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await communityService.createGroup(form);
      toast('Study community created!', 'success');
      setCreateOpen(false);
      setForm({ name: '', subject: '', description: '', visibility: 'public' });
      loadGroups();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const handleToggleJoin = async (id) => {
    try {
      const res = await communityService.toggleJoinGroup(id);
      toast(res.data.joined ? 'Joined community!' : 'Left community', 'success');
      loadGroups();
      if (selected?.group?._id === id) openDetail(id);
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const handlePostAnnouncement = async (e) => {
    e.preventDefault();
    if (!selected?.group?._id) return;
    try {
      await communityService.addAnnouncement(selected.group._id, announcement);
      setAnnouncement({ title: '', content: '' });
      toast('Announcement posted', 'success');
      openDetail(selected.group._id);
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const handleAddEvent = async (e) => {
    e.preventDefault();
    if (!selected?.group?._id) return;
    try {
      await communityService.addEvent(selected.group._id, eventForm);
      setEventForm({ title: '', description: '', scheduledAt: '' });
      toast('Study event scheduled!', 'success');
      openDetail(selected.group._id);
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Study Communities</h1>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Collaborate in subject circles, announcements, events, and member directories.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" /> Create Community
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          {groups.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No study communities yet"
              description="Start a community for your course or exam prep."
            />
          ) : (
            groups.map((g) => (
              <Card
                key={g._id}
                hover
                onClick={() => openDetail(g._id)}
                className={`cursor-pointer p-4 ${
                  selected?.group?._id === g._id ? 'border-brand-accent' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <Badge tone="blue">{g.subject || 'General'}</Badge>
                  <span className="text-xs text-ink-muted">{g.membersCount} members</span>
                </div>
                <h3 className="mt-2 text-sm font-semibold text-ink">{g.name}</h3>
                <p className="mt-1 line-clamp-2 text-xs text-ink-secondary">{g.description}</p>
              </Card>
            ))
          )}
        </div>

        <div className="lg:col-span-7">
          {!selected ? (
            <Card className="p-8 text-center text-xs text-ink-muted">
              Select a study community on the left to view announcements, events, and members.
            </Card>
          ) : (
            <Card className="space-y-5 p-6">
              <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
                <div>
                  <h2 className="text-lg font-bold text-ink">{selected.group.name}</h2>
                  <p className="mt-1 text-xs text-ink-secondary">{selected.group.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  {selected.membership && selected.members?.length > 1 && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={async () => {
                        try {
                          const participantIds = selected.members
                            .map((m) => m.userId?._id)
                            .filter(Boolean);
                          await communityService.createConversation({
                            type: 'group',
                            name: selected.group.name,
                            participantIds,
                          });
                          navigate('/chat');
                        } catch (err) {
                          toast(getApiErrorMessage(err), 'error');
                        }
                      }}
                    >
                      <MessageSquare className="h-3.5 w-3.5" /> Group Chat
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant={selected.membership ? 'secondary' : 'primary'}
                    onClick={() => handleToggleJoin(selected.group._id)}
                  >
                    {selected.membership ? 'Leave Group' : 'Join Group'}
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-1 rounded-lg bg-subtle p-1 text-xs font-medium">
                {[
                  { id: 'announcements', label: 'Announcements' },
                  { id: 'events', label: `Events (${selected.group.events?.length || 0})` },
                  { id: 'members', label: `Members (${selected.members?.length || 0})` },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setDetailTab(t.id)}
                    className={`rounded-md py-1.5 transition-colors ${
                      detailTab === t.id ? 'bg-surface text-ink shadow-card' : 'text-ink-secondary'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {detailTab === 'announcements' && (
                <div className="space-y-3">
                  {selected.group.announcements?.length ? (
                    selected.group.announcements.map((a, idx) => (
                      <div key={idx} className="rounded-lg border border-border bg-subtle/40 p-3 text-xs">
                        <p className="flex items-center gap-1.5 font-semibold text-ink">
                          <Megaphone className="h-3.5 w-3.5 text-brand-accent" /> {a.title}
                        </p>
                        <p className="mt-1 text-ink-secondary">{a.content}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-ink-muted">No announcements yet.</p>
                  )}

                  {selected.membership && ['owner', 'admin', 'moderator'].includes(selected.membership.role) && (
                    <form onSubmit={handlePostAnnouncement} className="space-y-2 rounded-lg border border-border bg-canvas p-3">
                      <Input
                        placeholder="Announcement title..."
                        required
                        value={announcement.title}
                        onChange={(e) => setAnnouncement({ ...announcement, title: e.target.value })}
                      />
                      <Input
                        placeholder="Write announcement..."
                        required
                        value={announcement.content}
                        onChange={(e) => setAnnouncement({ ...announcement, content: e.target.value })}
                      />
                      <Button type="submit" size="sm">Post Announcement</Button>
                    </form>
                  )}
                </div>
              )}

              {detailTab === 'events' && (
                <div className="space-y-3">
                  {selected.group.events?.length ? (
                    selected.group.events.map((ev, idx) => (
                      <div key={idx} className="rounded-lg border border-border p-3 text-xs">
                        <p className="flex items-center gap-1.5 font-semibold text-ink">
                          <Calendar className="h-3.5 w-3.5 text-lavender" /> {ev.title}
                        </p>
                        {ev.description && <p className="mt-1 text-ink-secondary">{ev.description}</p>}
                        <p className="mt-1 text-ink-muted">{formatDate(ev.scheduledAt)}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-ink-muted">No scheduled events.</p>
                  )}

                  {selected.membership && (
                    <form onSubmit={handleAddEvent} className="space-y-2 rounded-lg border border-border bg-canvas p-3">
                      <Input
                        placeholder="Study event title..."
                        required
                        value={eventForm.title}
                        onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                      />
                      <Input
                        type="datetime-local"
                        required
                        value={eventForm.scheduledAt}
                        onChange={(e) => setEventForm({ ...eventForm, scheduledAt: e.target.value })}
                      />
                      <Button type="submit" size="sm">Schedule Event</Button>
                    </form>
                  )}
                </div>
              )}

              {detailTab === 'members' && (
                <div className="space-y-2">
                  {selected.members?.map((m) => (
                    <div key={m._id} className="flex items-center justify-between rounded-lg border border-border p-2.5 text-xs">
                      <span className="font-medium text-ink">{m.userId?.name || 'Member'}</span>
                      <Badge tone={m.role === 'owner' ? 'lavender' : 'neutral'}>{m.role}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}
        </div>
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Study Community">
        <form onSubmit={handleCreate} className="space-y-3.5">
          <Input
            label="Community Name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Input
            label="Subject"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
          />
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-ink-secondary">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-lg border border-border bg-surface p-2.5 text-sm text-ink"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit">Create Community</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

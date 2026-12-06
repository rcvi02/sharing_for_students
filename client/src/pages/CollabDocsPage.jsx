import React, { useEffect, useState } from 'react';
import { FileEdit, Plus, Save } from 'lucide-react';
import { uniqueService } from '../services/uniqueService.js';
import { useSocket } from '../hooks/useSocket.js';
import { useToast } from '../hooks/useToast.js';
import { formatRelativeTime, getApiErrorMessage } from '../utils/formatters.js';
import { Card } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { EmptyState } from '../components/feedback/EmptyState.jsx';

export function CollabDocsPage() {
  const socketRef = useSocket();
  const toast = useToast();
  const [docs, setDocs] = useState([]);
  const [activeDoc, setActiveDoc] = useState(null);
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({ title: '', subject: '' });

  const loadDocs = async () => {
    try {
      const res = await uniqueService.listCollabDocs();
      setDocs(res.data.docs || []);
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  useEffect(() => {
    loadDocs();
  }, []);

  useEffect(() => {
    const socket = socketRef.current;
    if (!activeDoc || !socket) return undefined;
    socket.emit('collab:join', activeDoc._id);
    const onSync = ({ docId, content: remoteContent }) => {
      if (docId === activeDoc._id) {
        setContent(remoteContent);
      }
    };
    socket.on('collab:sync', onSync);
    return () => {
      socket.emit('collab:leave', activeDoc._id);
      socket.off('collab:sync', onSync);
    };
  }, [activeDoc, socketRef]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await uniqueService.createCollabDoc(form);
      setCreateOpen(false);
      setForm({ title: '', subject: '' });
      setActiveDoc(res.data.doc);
      setContent(res.data.doc.content);
      loadDocs();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const handleSave = async () => {
    if (!activeDoc) return;
    setSaving(true);
    try {
      const res = await uniqueService.updateCollabDoc(activeDoc._id, { content });
      setActiveDoc(res.data.doc);
      toast(`Saved v${res.data.doc.version}`, 'success');
      loadDocs();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-ink">
            <FileEdit className="h-5 w-5 text-brand-accent" />
            Collaborative Notes
          </h1>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Co-author shared study guides and lecture summaries with version tracking.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" /> New Shared Doc
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-4">
          {docs.length === 0 ? (
            <EmptyState
              icon={FileEdit}
              title="No collaborative docs yet"
              description="Create a shared Markdown study note for your class."
            />
          ) : (
            docs.map((d) => (
              <Card
                key={d._id}
                hover
                onClick={() => {
                  setActiveDoc(d);
                  setContent(d.content);
                }}
                className={`cursor-pointer p-4 ${
                  activeDoc?._id === d._id ? 'border-brand-accent' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <Badge tone="blue">{d.subject}</Badge>
                  <span className="font-mono text-[11px] text-ink-muted">v{d.version}</span>
                </div>
                <h3 className="mt-2 text-sm font-semibold text-ink">{d.title}</h3>
                <p className="mt-1 text-[11px] text-ink-muted">
                  Updated {formatRelativeTime(d.updatedAt)}
                </p>
              </Card>
            ))
          )}
        </div>

        <Card className="flex min-h-[480px] flex-col p-5 lg:col-span-8">
          {!activeDoc ? (
            <div className="flex flex-1 items-center justify-center text-xs text-ink-muted">
              Select a shared document to edit collaboratively.
            </div>
          ) : (
            <>
              <div className="mb-3 flex items-center justify-between border-b border-border pb-3">
                <div>
                  <h2 className="text-base font-bold text-ink">{activeDoc.title}</h2>
                  <p className="text-[11px] text-ink-muted">
                    Version {activeDoc.version} • Last edited by {activeDoc.lastEditedBy?.name || 'Peer'}
                  </p>
                </div>
                <Button size="sm" onClick={handleSave} loading={saving}>
                  <Save className="h-3.5 w-3.5" /> Save Revision
                </Button>
              </div>
              <textarea
                value={content}
                onChange={(e) => {
                  const val = e.target.value;
                  setContent(val);
                  socketRef.current?.emit('collab:edit', { docId: activeDoc._id, content: val });
                }}
                className="flex-1 resize-none rounded-xl border border-border bg-canvas p-4 font-mono text-xs leading-relaxed text-ink focus:border-brand-accent focus:outline-none"
              />
            </>
          )}
        </Card>
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="New Collaborative Study Doc">
        <form onSubmit={handleCreate} className="space-y-3.5">
          <Input
            label="Document Title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <Input
            label="Subject"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
          />
          <Button type="submit" className="w-full">Create Shared Doc</Button>
        </form>
      </Modal>
    </div>
  );
}

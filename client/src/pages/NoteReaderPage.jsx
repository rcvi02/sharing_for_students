import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  ArrowLeft,
  Download,
  Bookmark,
  ZoomIn,
  ZoomOut,
  Star,
  Sparkles,
  MessageSquare,
  Send,
  Trash2,
  Share2,
  Flag,
} from 'lucide-react';
import { notesService } from '../services/notesService.js';
import { studyService } from '../services/studyService.js';
import { communityService } from '../services/communityService.js';
import { adminService } from '../services/adminService.js';
import { Modal } from '../components/ui/Modal.jsx';
import { useToast } from '../hooks/useToast.js';
import { formatDate, getApiErrorMessage } from '../utils/formatters.js';
import { Button } from '../components/ui/Button.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Card } from '../components/ui/Card.jsx';
import { Skeleton } from '../components/feedback/Skeleton.jsx';
import { ErrorState } from '../components/feedback/ErrorState.jsx';

export function NoteReaderPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { isAuthenticated, accessToken, user } = useSelector((state) => state.auth);

  const [shareOpen, setShareOpen] = useState(false);
  const [peers, setPeers] = useState([]);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');

  const [note, setNote] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [zoom, setZoom] = useState(100);
  const [pageNum, setPageNum] = useState(1);
  const [annotations, setAnnotations] = useState([]);
  const [newAnnotation, setNewAnnotation] = useState('');
  const [activeTab, setActiveTab] = useState('ai');

  const [ratingScore, setRatingScore] = useState(5);
  const [commentText, setCommentText] = useState('');

  const [aiQuestion, setAiQuestion] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const loadNote = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [noteRes, commentRes] = await Promise.all([
        notesService.getOne(id),
        notesService.listComments(id),
      ]);
      setNote(noteRes.data.note);
      setComments(commentRes.data.comments || []);
      if (isAuthenticated) {
        notesService
          .getLibrary()
          .then((libRes) => {
            const bm = (libRes.data?.bookmarks || []).find(
              (b) => b.noteId?._id === id || b.noteId === id
            );
            if (bm) {
              if (bm.lastPage) setPageNum(bm.lastPage);
              if (Array.isArray(bm.annotations)) setAnnotations(bm.annotations);
            }
          })
          .catch(() => {});
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load note'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadNote();
  }, [loadNote]);

  const handleBookmark = async () => {
    if (!isAuthenticated) return toast('Sign in to bookmark notes', 'info');
    try {
      const res = await notesService.toggleBookmark(id);
      toast(res.data.bookmarked ? 'Saved to your library' : 'Removed from library', 'success');
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const handleSaveProgress = async (nextPage) => {
    setPageNum(nextPage);
    if (!isAuthenticated) return;
    try {
      await notesService.saveReaderState(id, { lastPage: nextPage, annotations });
    } catch {
      // Silent background sync
    }
  };

  const handleAddAnnotation = async (e) => {
    e.preventDefault();
    if (!newAnnotation.trim()) return;
    const updated = [...annotations, { page: pageNum, note: newAnnotation.trim() }];
    setAnnotations(updated);
    setNewAnnotation('');
    if (isAuthenticated) {
      try {
        await notesService.saveReaderState(id, { lastPage: pageNum, annotations: updated });
        toast('Annotation saved', 'success');
      } catch (err) {
        toast(getApiErrorMessage(err), 'error');
      }
    }
  };

  const handleRate = async () => {
    if (!isAuthenticated) return toast('Sign in to rate notes', 'info');
    try {
      const res = await notesService.rate(id, { score: ratingScore });
      setNote((prev) => ({ ...prev, ...res.data }));
      toast('Rating saved!', 'success');
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      const res = await notesService.addComment(id, { content: commentText.trim() });
      setComments((prev) => [res.data.comment, ...prev]);
      setCommentText('');
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const handleSummarize = async () => {
    if (!isAuthenticated) return toast('Sign in to use AI Assistant', 'info');
    setAiLoading(true);
    try {
      const res = await studyService.aiSummarize({ noteId: id });
      setAiResponse(res.data.summary);
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    } finally {
      setAiLoading(false);
    }
  };

  const handleDocChat = async (e) => {
    e.preventDefault();
    if (!aiQuestion.trim()) return;
    setAiLoading(true);
    try {
      const res = await studyService.aiDocChat({ noteId: id, question: aiQuestion });
      setAiResponse(res.data.reply);
      setAiQuestion('');
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-[600px] w-full" />
      </div>
    );
  }

  if (error || !note) return <ErrorState message={error || 'Note not found'} onRetry={loadNote} />;

  const apiBase = import.meta.env.VITE_API_URL || '/api/v1';
  const downloadUrl = `${apiBase}/notes/${note._id}/download${
    accessToken ? `?token=${encodeURIComponent(accessToken)}` : ''
  }`;
  const previewSrc = note.fileUrl;

  return (
    <div className="space-y-4">
      {/* Reader Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3">
        <div className="flex items-center gap-3">
          <Link to="/notes">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-ink sm:text-base">{note.title}</h1>
              <Badge tone="blue">{note.subject}</Badge>
            </div>
            <p className="text-[11px] text-ink-muted">
              By {note.authorId?.name || 'Student'} • {formatDate(note.createdAt)} • ★ {note.averageRating || 0}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => setZoom((z) => Math.max(60, z - 15))}>
            <ZoomOut className="h-3.5 w-3.5" />
          </Button>
          <span className="font-mono text-xs text-ink-secondary">{zoom}%</span>
          <Button variant="secondary" size="sm" onClick={() => setZoom((z) => Math.min(180, z + 15))}>
            <ZoomIn className="h-3.5 w-3.5" />
          </Button>
          <Button variant="secondary" size="sm" onClick={handleBookmark}>
            <Bookmark className="h-3.5 w-3.5" />
            Save
          </Button>
          {isAuthenticated && (
            <Button
              variant="secondary"
              size="sm"
              onClick={async () => {
                setShareOpen(true);
                try {
                  const res = await studyService.getLeaderboard();
                  setPeers((res.data.leaders || []).filter((p) => p._id !== user?.id));
                } catch {
                  // Ignore
                }
              }}
            >
              <Share2 className="h-3.5 w-3.5" />
              Share
            </Button>
          )}
          <a href={downloadUrl} target="_blank" rel="noreferrer">
            <Button size="sm">
              <Download className="h-3.5 w-3.5" />
              Download
            </Button>
          </a>
          {isAuthenticated && (
            <Button variant="ghost" size="sm" onClick={() => setReportOpen(true)} title="Report note">
              <Flag className="h-3.5 w-3.5 text-ink-muted hover:text-red-600" />
            </Button>
          )}
          {(user?.id === note.authorId?._id || user?.role === 'admin') && (
            <Button
              variant="ghost"
              size="sm"
              title="Delete note"
              onClick={async () => {
                try {
                  await notesService.remove(note._id);
                  toast('Note deleted', 'success');
                  navigate('/notes');
                } catch (err) {
                  toast(getApiErrorMessage(err), 'error');
                }
              }}
            >
              <Trash2 className="h-3.5 w-3.5 text-red-600" />
            </Button>
          )}
        </div>
      </div>

      {/* Split Reader + Companion Panel */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="overflow-hidden lg:col-span-8">
          <div className="flex items-center justify-between border-b border-border bg-subtle/60 px-4 py-2 text-xs">
            <span className="font-medium text-ink-secondary">
              Document Viewer ({note.fileType.toUpperCase()})
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleSaveProgress(Math.max(1, pageNum - 1))}
                className="rounded px-2 py-0.5 hover:bg-hover"
              >
                Prev Page
              </button>
              <span className="font-mono">Page {pageNum}</span>
              <button
                type="button"
                onClick={() => handleSaveProgress(pageNum + 1)}
                className="rounded px-2 py-0.5 hover:bg-hover"
              >
                Next Page
              </button>
            </div>
          </div>

          <div className="h-[640px] overflow-auto bg-subtle/30 p-4">
            {note.fileType === 'pdf' ? (
              <iframe
                title={note.title}
                src={`${previewSrc}#page=${pageNum}&zoom=${zoom}`}
                className="h-full w-full rounded-lg border border-border bg-white"
              />
            ) : note.fileType === 'image' ? (
              <img
                src={previewSrc}
                alt={note.title}
                style={{ width: `${zoom}%` }}
                className="mx-auto rounded-lg border border-border object-contain"
              />
            ) : note.fileType === 'video' ? (
              <video controls src={previewSrc} className="mx-auto max-h-full w-full rounded-lg border border-border bg-black" />
            ) : note.fileType === 'audio' ? (
              <div className="flex h-full flex-col items-center justify-center gap-4">
                <p className="text-sm font-medium text-ink">{note.fileName}</p>
                <audio controls src={previewSrc} className="w-full max-w-md" />
              </div>
            ) : (note.fileType === 'text' || note.fileType === 'code' || note.fileType === 'spreadsheet') && note.extractedText ? (
              <pre className="whitespace-pre-wrap rounded-lg border border-border bg-surface p-4 font-mono text-xs leading-relaxed text-ink">
                {note.extractedText}
              </pre>
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <p className="text-sm font-medium text-ink">{note.fileName}</p>
                <p className="mt-1 text-xs text-ink-secondary">
                  Click Download to open this {note.fileType.toUpperCase()} resource locally.
                </p>
                <a href={downloadUrl} className="mt-4">
                  <Button size="sm">Download File</Button>
                </a>
              </div>
            )}
          </div>
        </Card>

        {/* Companion Sidebar: AI Chat / Annotations / Discussion */}
        <Card className="flex h-[685px] flex-col p-4 lg:col-span-4">
          <div className="mb-3 grid grid-cols-3 gap-1 rounded-lg bg-subtle p-1 text-xs font-medium">
            {[
              { id: 'ai', label: 'AI Tutor' },
              { id: 'notes', label: 'Annotations' },
              { id: 'discuss', label: 'Discuss' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-md py-1.5 transition-colors ${
                  activeTab === tab.id ? 'bg-surface text-ink shadow-card' : 'text-ink-secondary'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'ai' && (
            <div className="flex flex-1 flex-col justify-between overflow-hidden">
              <div className="space-y-3 overflow-y-auto pr-1">
                <Button variant="lavender" size="sm" className="w-full" onClick={handleSummarize} loading={aiLoading}>
                  <Sparkles className="h-3.5 w-3.5" />
                  Summarize This Document
                </Button>
                {aiResponse ? (
                  <div className="whitespace-pre-wrap rounded-xl border border-border bg-subtle/50 p-3 text-xs leading-relaxed text-ink">
                    {aiResponse}
                  </div>
                ) : (
                  <p className="py-8 text-center text-xs text-ink-muted">
                    Ask a question grounded in this document or click Summarize above.
                  </p>
                )}
              </div>

              <form onSubmit={handleDocChat} className="mt-3 flex gap-2 border-t border-border pt-3">
                <input
                  value={aiQuestion}
                  onChange={(e) => setAiQuestion(e.target.value)}
                  placeholder="Ask about this PDF..."
                  className="h-9 flex-1 rounded-lg border border-border bg-canvas px-3 text-xs text-ink focus:border-brand-accent focus:outline-none"
                />
                <Button type="submit" size="sm" loading={aiLoading}>
                  <Send className="h-3.5 w-3.5" />
                </Button>
              </form>
            </div>
          )}

          {activeTab === 'notes' && (
            <div className="flex flex-1 flex-col justify-between overflow-hidden">
              <div className="space-y-2 overflow-y-auto">
                {annotations.length === 0 ? (
                  <p className="py-8 text-center text-xs text-ink-muted">
                    No personal annotations yet for Page {pageNum}.
                  </p>
                ) : (
                  annotations.map((ann, idx) => (
                    <div key={idx} className="flex items-start justify-between gap-2 rounded-lg border border-border bg-subtle/50 p-2.5 text-xs">
                      <div>
                        <span className="font-mono text-[10px] font-semibold text-brand-accent">
                          Page {ann.page}
                        </span>
                        <p className="mt-1 text-ink">{ann.note}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          const updated = annotations.filter((_, i) => i !== idx);
                          setAnnotations(updated);
                          if (isAuthenticated) {
                            await notesService.saveReaderState(id, { lastPage: pageNum, annotations: updated }).catch(() => {});
                          }
                        }}
                        className="text-ink-muted hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
              <form onSubmit={handleAddAnnotation} className="mt-3 space-y-2 border-t border-border pt-3">
                <textarea
                  rows={2}
                  value={newAnnotation}
                  onChange={(e) => setNewAnnotation(e.target.value)}
                  placeholder={`Add personal note for page ${pageNum}...`}
                  className="w-full rounded-lg border border-border bg-canvas p-2 text-xs text-ink focus:border-brand-accent focus:outline-none"
                />
                <Button type="submit" size="sm" className="w-full">Save Annotation</Button>
              </form>
            </div>
          )}

          {activeTab === 'discuss' && (
            <div className="flex flex-1 flex-col justify-between overflow-hidden">
              <div className="space-y-3 overflow-y-auto pr-1">
                <div className="flex items-center justify-between rounded-lg border border-border bg-subtle/40 p-2.5 text-xs">
                  <span className="font-medium text-ink">Rate this note:</span>
                  <div className="flex items-center gap-1.5">
                    <select
                      value={ratingScore}
                      onChange={(e) => setRatingScore(Number(e.target.value))}
                      className="rounded border border-border bg-surface px-2 py-1 text-xs"
                    >
                      {[5, 4, 3, 2, 1].map((s) => (
                        <option key={s} value={s}>{s} ★</option>
                      ))}
                    </select>
                    <Button size="sm" variant="secondary" onClick={handleRate}>Rate</Button>
                  </div>
                </div>

                {comments.map((c) => (
                  <div key={c._id} className="rounded-lg border border-border bg-canvas p-2.5 text-xs">
                    <div className="flex justify-between font-medium text-ink">
                      <span>{c.userId?.name || 'Student'}</span>
                      <span className="text-[10px] text-ink-muted">{formatDate(c.createdAt)}</span>
                    </div>
                    <p className="mt-1 text-ink-secondary">{c.content}</p>
                  </div>
                ))}
              </div>

              {isAuthenticated && (
                <form onSubmit={handleAddComment} className="mt-3 flex gap-2 border-t border-border pt-3">
                  <input
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Write a comment..."
                    className="h-9 flex-1 rounded-lg border border-border bg-canvas px-3 text-xs text-ink"
                  />
                  <Button type="submit" size="sm">Post</Button>
                </form>
              )}
            </div>
          )}
        </Card>
      </div>

      <Modal open={shareOpen} onClose={() => setShareOpen(false)} title="Share Study Material">
        <div className="space-y-4">
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="secondary"
              className="flex-1"
              onClick={async () => {
                const url = `${window.location.origin}/notes/${note._id}`;
                await navigator.clipboard.writeText(url).catch(() => {});
                toast('Direct link copied!', 'success');
              }}
            >
              Copy Direct Link
            </Button>
            {typeof navigator !== 'undefined' && navigator.share && (
              <Button
                size="sm"
                className="flex-1"
                onClick={() =>
                  navigator.share({
                    title: note.title,
                    text: `Check out "${note.title}" on StudySphere`,
                    url: `${window.location.origin}/notes/${note._id}`,
                  }).catch(() => {})
                }
              >
                Share via App
              </Button>
            )}
          </div>

          <div className="border-t border-border pt-3 space-y-2">
            <p className="text-xs font-medium text-ink-secondary">Or send directly to a classmate</p>
            {peers.length === 0 ? (
              <p className="py-3 text-center text-xs text-ink-muted">No classmates found yet.</p>
            ) : (
              peers.map((peer) => (
                <button
                  key={peer._id}
                  type="button"
                  onClick={async () => {
                    try {
                      const convoRes = await communityService.createConversation({
                        participantIds: [peer._id],
                      });
                      await communityService.sendMessage(convoRes.data.conversation._id, {
                        content: `Check out this note: "${note.title}" — ${window.location.origin}/notes/${note._id}`,
                      });
                      toast(`Shared with ${peer.name}!`, 'success');
                      setShareOpen(false);
                      navigate('/chat');
                    } catch (err) {
                      toast(getApiErrorMessage(err), 'error');
                    }
                  }}
                  className="flex w-full items-center justify-between rounded-lg border border-border px-3 py-2 text-left text-xs hover:bg-subtle"
                >
                  <span className="font-semibold text-ink">{peer.name}</span>
                  <span className="text-brand-accent">Send in Chat →</span>
                </button>
              ))
            )}
          </div>
        </div>
      </Modal>

      <Modal open={reportOpen} onClose={() => setReportOpen(false)} title="Report Study Material">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await adminService.submitReport({
                targetType: 'note',
                targetId: note._id,
                reason: reportReason,
              });
              toast('Report submitted for moderation review', 'success');
              setReportOpen(false);
              setReportReason('');
            } catch (err) {
              toast(getApiErrorMessage(err), 'error');
            }
          }}
          className="space-y-3"
        >
          <textarea
            rows={3}
            required
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            placeholder="Describe the issue (e.g. broken file, spam, copyright)..."
            className="w-full rounded-lg border border-border bg-surface p-2.5 text-sm text-ink"
          />
          <Button type="submit" variant="danger" className="w-full">Submit Report</Button>
        </form>
      </Modal>
    </div>
  );
}

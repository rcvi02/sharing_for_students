import React, { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Search, Upload, Star, Download, Eye, FileText, Bookmark, Share2 } from 'lucide-react';
import { notesService } from '../services/notesService.js';
import { useAcademicFacets } from '../hooks/useAcademicFacets.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { useToast } from '../hooks/useToast.js';
import { formatFileSize, getApiErrorMessage } from '../utils/formatters.js';
import { Card } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { CardSkeletonGrid } from '../components/feedback/Skeleton.jsx';
import { EmptyState } from '../components/feedback/EmptyState.jsx';
import { ErrorState } from '../components/feedback/ErrorState.jsx';

export function NotesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const toast = useToast();
  const { subjects: facetSubjects, semesters: facetSemesters, isGuideOnly, refreshFacets } = useAcademicFacets();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    const urlQ = searchParams.get('q');
    if (urlQ !== null && urlQ !== query) {
      setQuery(urlQ);
      setPage(1);
    }
    if (searchParams.get('upload') === '1' && isAuthenticated) {
      setUploadOpen(true);
    }
  }, [searchParams, isAuthenticated]);
  const [subject, setSubject] = useState('');
  const [semester, setSemester] = useState('');
  const [sort, setSort] = useState('latest');
  const [onlyPyq, setOnlyPyq] = useState(false);
  const [page, setPage] = useState(1);

  const [notes, setNotes] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [uploadOpen, setUploadOpen] = useState(searchParams.get('upload') === '1');
  const [uploading, setUploading] = useState(false);
  const [formState, setFormState] = useState({
    title: '',
    subject: '',
    topic: '',
    description: '',
    university: '',
    branch: '',
    semester: '',
    tags: '',
    visibility: 'public',
    isPyq: false,
    file: null,
  });

  const fetchNotes = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await notesService.list({
        q: debouncedQuery || undefined,
        subject: subject || undefined,
        semester: semester || undefined,
        isPyq: onlyPyq ? 'true' : undefined,
        sort,
        page,
        limit: 9,
      });
      setNotes(res.data.notes || []);
      setPagination(res.pagination);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load notes'));
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery, subject, semester, onlyPyq, sort, page]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setSuggestions([]);
      return;
    }
    notesService
      .suggestions(debouncedQuery)
      .then((res) => setSuggestions(res.data.suggestions || []))
      .catch(() => {});
  }, [debouncedQuery]);

  const handleQuickBookmark = async (e, noteId) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) return toast('Sign in to bookmark notes', 'info');
    try {
      const res = await notesService.toggleBookmark(noteId);
      toast(res.data.bookmarked ? 'Saved to My Library' : 'Removed from Library', 'success');
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const handleQuickShare = async (e, note) => {
    e.preventDefault();
    e.stopPropagation();
    const shareUrl = `${window.location.origin}/notes/${note._id}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: note.title, text: `Check out "${note.title}" on StudySphere`, url: shareUrl });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast('Share link copied to clipboard!', 'success');
    } catch {
      toast(shareUrl, 'info');
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!formState.file) {
      toast('Please select a PDF, DOCX, PPTX, or image file.', 'error');
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      Object.entries(formState).forEach(([k, v]) => {
        if (k === 'file' && v) fd.append('file', v);
        else if (k !== 'file') fd.append(k, String(v));
      });
      await notesService.create(fd);
      toast('Note uploaded and indexed!', 'success');
      refreshFacets();
      setUploadOpen(false);
      setSearchParams({});
      setFormState({
        title: '',
        subject: '',
        topic: '',
        description: '',
        university: '',
        branch: '',
        semester: '',
        tags: '',
        visibility: 'public',
        isPyq: false,
        file: null,
      });
      fetchNotes();
    } catch (err) {
      toast(getApiErrorMessage(err, 'Upload failed'), 'error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Discover Academic Notes</h1>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Search lecture notes, PYQs, and study guides shared by peers.
          </p>
        </div>
        <Button
          onClick={() => {
            if (!isAuthenticated) {
              toast('Please sign in to upload study materials', 'info');
              navigate('/login');
              return;
            }
            setUploadOpen(true);
          }}
        >
          <Upload className="h-4 w-4" />
          Upload Note
        </Button>
      </div>

      {/* Filters Bar */}
      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              value={query}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowSuggestions(true);
                setPage(1);
              }}
              placeholder="Search title, topic, tags, or PDF text..."
              className="h-9 w-full rounded-lg border border-border bg-canvas pl-9 pr-3 text-sm text-ink focus:border-brand-accent focus:outline-none"
            />
            {showSuggestions && suggestions.length > 0 && query.trim() && (
              <div className="absolute left-0 right-0 top-10 z-20 rounded-xl border border-border bg-surface p-1.5 shadow-popover">
                {suggestions.map((s) => (
                  <button
                    key={s._id}
                    type="button"
                    onMouseDown={() => {
                      setQuery(s.title);
                      setSuggestions([]);
                      setShowSuggestions(false);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-subtle"
                  >
                    <span className="truncate font-medium text-ink">{s.title}</span>
                    <span className="ml-2 shrink-0 text-[10px] text-ink-muted">{s.subject}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <select
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by subject"
            className="h-9 rounded-lg border border-border bg-canvas px-3 text-xs text-ink md:col-span-3"
          >
            <option value="">All Subjects</option>
            {facetSubjects.map((s) => (
              <option key={s} value={isGuideOnly ? '' : s} disabled={isGuideOnly}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={semester}
            onChange={(e) => {
              setSemester(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by semester"
            className="h-9 rounded-lg border border-border bg-canvas px-3 text-xs text-ink md:col-span-2"
          >
            <option value="">All Semesters</option>
            {facetSemesters.map((s) => (
              <option key={s} value={s}>Semester {s}</option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort notes"
            className="h-9 rounded-lg border border-border bg-canvas px-3 text-xs text-ink md:col-span-2"
          >
            <option value="latest">Latest Uploads</option>
            <option value="trending">Trending</option>
            <option value="downloads">Most Downloaded</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-xs">
          <label className="inline-flex cursor-pointer items-center gap-2 text-ink-secondary">
            <input
              type="checkbox"
              checked={onlyPyq}
              onChange={(e) => {
                setOnlyPyq(e.target.checked);
                setPage(1);
              }}
              className="rounded border-border"
            />
            Previous-Year Question Papers (PYQ) only
          </label>
          {pagination && (
            <span className="text-ink-muted">{pagination.total} resources found</span>
          )}
        </div>
      </Card>

      {/* Results */}
      {loading ? (
        <CardSkeletonGrid count={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchNotes} />
      ) : notes.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No matching notes found"
          description="Try clearing your filters or upload a new study document."
          action={
            isAuthenticated ? (
              <Button size="sm" onClick={() => setUploadOpen(true)}>Upload Note</Button>
            ) : null
          }
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {notes.map((note) => (
              <Link key={note._id} to={`/notes/${note._id}`}>
                <Card hover className="flex h-full flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone="blue">{note.subject}</Badge>
                      <div className="flex items-center gap-1.5">
                        {note.isPyq && <Badge tone="lavender">PYQ</Badge>}
                        <span className="font-mono text-[11px] uppercase text-ink-muted">
                          {note.fileType}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => handleQuickShare(e, note)}
                          aria-label="Share note"
                          className="rounded p-1 text-ink-muted hover:bg-subtle hover:text-brand-accent"
                        >
                          <Share2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleQuickBookmark(e, note._id)}
                          aria-label="Bookmark note"
                          className="rounded p-1 text-ink-muted hover:bg-subtle hover:text-brand-accent"
                        >
                          <Bookmark className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <h3 className="mt-3 line-clamp-2 text-sm font-semibold text-ink">
                      {note.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs text-ink-secondary">
                      {note.description || 'No description provided.'}
                    </p>
                  </div>

                  <div className="mt-4 border-t border-border pt-3">
                    <div className="flex items-center justify-between text-[11px] text-ink-muted">
                      <span>{note.authorId?.name || 'Student'}</span>
                      <span>{formatFileSize(note.fileSize)}</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-ink-secondary">
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 text-amber-500" />
                        {note.averageRating || 0} ({note.ratingsCount || 0})
                      </span>
                      <span className="inline-flex items-center gap-3">
                        <span className="inline-flex items-center gap-1">
                          <Eye className="h-3.5 w-3.5" /> {note.viewCount || 0}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Download className="h-3.5 w-3.5" /> {note.downloadCount || 0}
                        </span>
                      </span>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={!pagination.hasPrevPage}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <span className="font-mono text-xs text-ink-secondary">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={!pagination.hasNextPage}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}

      {/* Upload Modal */}
      <Modal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Upload Any Study Resource"
        subtitle="Supports PDF, DOCX, PPTX, XLSX, TXT, MD, Code/IPYNB, Images, Audio/Video, and ZIP (max 50MB)"
      >
        <form onSubmit={handleUpload} className="space-y-3.5">
          <Input
            label="Title"
            required
            placeholder="e.g. Operating Systems Deadlocks & Scheduling"
            value={formState.title}
            onChange={(e) => setFormState({ ...formState, title: e.target.value })}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Subject"
              required
              placeholder="e.g. Operating Systems"
              value={formState.subject}
              onChange={(e) => setFormState({ ...formState, subject: e.target.value })}
            />
            <Input
              label="Topic"
              placeholder="e.g. Banker's Algorithm"
              value={formState.topic}
              onChange={(e) => setFormState({ ...formState, topic: e.target.value })}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Input
              label="University"
              placeholder="e.g. MIT"
              value={formState.university}
              onChange={(e) => setFormState({ ...formState, university: e.target.value })}
            />
            <Input
              label="Branch"
              placeholder="e.g. CSE"
              value={formState.branch}
              onChange={(e) => setFormState({ ...formState, branch: e.target.value })}
            />
            <Input
              label="Semester"
              placeholder="e.g. 5"
              value={formState.semester}
              onChange={(e) => setFormState({ ...formState, semester: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-ink-secondary">Description</label>
            <textarea
              rows={2}
              value={formState.description}
              onChange={(e) => setFormState({ ...formState, description: e.target.value })}
              placeholder="Briefly summarize what this note covers..."
              className="w-full rounded-lg border border-border bg-surface p-2.5 text-sm text-ink focus:border-brand-accent focus:outline-none"
            />
          </div>
          <Input
            label="Tags (comma-separated)"
            placeholder="os, deadlocks, midterm"
            value={formState.tags}
            onChange={(e) => setFormState({ ...formState, tags: e.target.value })}
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <select
              value={formState.visibility}
              onChange={(e) => setFormState({ ...formState, visibility: e.target.value })}
              className="h-9 rounded-lg border border-border bg-surface px-3 text-xs text-ink"
            >
              <option value="public">Public (Visible to students)</option>
              <option value="private">Private (Only me)</option>
            </select>
            <label className="inline-flex items-center gap-2 text-xs text-ink-secondary">
              <input
                type="checkbox"
                checked={formState.isPyq}
                onChange={(e) => setFormState({ ...formState, isPyq: e.target.checked })}
              />
              Mark as PYQ
            </label>
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-ink-secondary">Document / Media / Code File</label>
            <input
              type="file"
              accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.csv,.txt,.md,.py,.js,.jsx,.ts,.java,.cpp,.c,.json,.ipynb,.png,.jpg,.jpeg,.webp,.gif,.svg,.zip,.mp3,.wav,.mp4,.webm"
              onChange={(e) => setFormState({ ...formState, file: e.target.files?.[0] || null })}
              className="block w-full text-xs text-ink-secondary file:mr-3 file:rounded-lg file:border file:border-border file:bg-subtle file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-ink"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setUploadOpen(false)}>Cancel</Button>
            <Button type="submit" loading={uploading}>Upload & Index</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

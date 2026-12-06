import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, FolderPlus, Folder, FileText, Trash2 } from 'lucide-react';
import { notesService } from '../services/notesService.js';
import { useToast } from '../hooks/useToast.js';
import { getApiErrorMessage } from '../utils/formatters.js';
import { Card } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { EmptyState } from '../components/feedback/EmptyState.jsx';

export function LibraryPage() {
  const toast = useToast();
  const [library, setLibrary] = useState({ bookmarks: [], folders: [] });
  const [myNotes, setMyNotes] = useState([]);
  const [folderName, setFolderName] = useState('');
  const [activeFolderId, setActiveFolderId] = useState('all');

  const load = async () => {
    try {
      const [libRes, mineRes] = await Promise.all([notesService.getLibrary(), notesService.mine()]);
      setLibrary(libRes.data);
      setMyNotes(mineRes.data.notes || []);
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreateFolder = async (e) => {
    e.preventDefault();
    if (!folderName.trim()) return;
    try {
      await notesService.createFolder({ name: folderName.trim() });
      setFolderName('');
      toast('Folder created! Now you can move saved notes into it.', 'success');
      load();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const handleDeleteFolder = async (e, folderId) => {
    e.stopPropagation();
    try {
      await notesService.deleteFolder(folderId);
      if (activeFolderId === folderId) setActiveFolderId('all');
      toast('Folder deleted (notes kept in All Saved)', 'info');
      load();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const handleMoveToFolder = async (noteId, folderId) => {
    try {
      await notesService.moveBookmarkToFolder(noteId, folderId || null);
      toast('Updated note folder', 'success');
      load();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const handleDeleteNote = async (id) => {
    try {
      await notesService.remove(id);
      toast('Note deleted', 'success');
      load();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const visibleBookmarks =
    activeFolderId === 'all'
      ? library.bookmarks
      : library.bookmarks.filter((b) => b.folderId === activeFolderId);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">My Personal Library</h1>
        <p className="mt-0.5 text-sm text-ink-secondary">
          Organize your bookmarked notes into custom study folders and track reading progress.
        </p>
      </div>

      {/* Study Folders */}
      <Card className="p-5">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-semibold text-ink">Study Folders</h2>
            <p className="text-xs text-ink-muted">
              Click any folder to filter your saved notes, or assign notes to folders below.
            </p>
          </div>
          <form onSubmit={handleCreateFolder} className="flex gap-2">
            <Input
              placeholder="e.g. Midterm Prep..."
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              className="h-8 text-xs"
            />
            <Button type="submit" size="sm" variant="secondary">
              <FolderPlus className="h-3.5 w-3.5" />
              Create
            </Button>
          </form>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveFolderId('all')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              activeFolderId === 'all'
                ? 'border-brand-accent bg-lavender-soft text-ink'
                : 'border-border bg-canvas text-ink-secondary hover:bg-subtle'
            }`}
          >
            <Folder className="h-3.5 w-3.5 text-brand-accent" />
            All Saved ({library.bookmarks.length})
          </button>

          {library.folders.map((f) => {
            const count = library.bookmarks.filter((b) => b.folderId === f._id).length;
            return (
              <div
                key={f._id}
                onClick={() => setActiveFolderId(f._id)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeFolderId === f._id
                    ? 'border-brand-accent bg-lavender-soft text-ink'
                    : 'border-border bg-canvas text-ink-secondary hover:bg-subtle'
                }`}
              >
                <Folder className="h-3.5 w-3.5 text-indigo-500" />
                <span>{f.name} ({count})</span>
                <button
                  type="button"
                  onClick={(e) => handleDeleteFolder(e, f._id)}
                  aria-label={`Delete folder ${f.name}`}
                  className="text-ink-muted hover:text-red-600"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Bookmarked / Continue Reading */}
      <div>
        <h2 className="mb-3 text-base font-semibold text-ink">
          Continue Reading & Bookmarks
        </h2>
        {visibleBookmarks.length === 0 ? (
          <EmptyState
            icon={Bookmark}
            title={activeFolderId === 'all' ? 'No saved notes yet' : 'This folder is empty'}
            description={
              activeFolderId === 'all'
                ? 'Click the Bookmark icon on any note in Discover Notes to save it here.'
                : 'Use the "Folder" dropdown on any saved note in All Saved to move it into this folder.'
            }
            action={
              activeFolderId === 'all' ? (
                <Link to="/notes">
                  <Button size="sm" variant="secondary">Explore Notes</Button>
                </Link>
              ) : (
                <Button size="sm" variant="secondary" onClick={() => setActiveFolderId('all')}>
                  View All Saved Notes
                </Button>
              )
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleBookmarks.map((bm) => (
              bm.noteId && (
                <Card key={bm._id} className="flex flex-col justify-between p-4">
                  <Link to={`/notes/${bm.noteId._id}`} className="block">
                    <div className="flex items-center justify-between">
                      <Badge tone="blue">{bm.noteId.subject}</Badge>
                      <span className="font-mono text-[11px] text-ink-muted">
                        Page {bm.lastPage || 1}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-sm font-semibold text-ink hover:underline">
                      {bm.noteId.title}
                    </h3>
                    <p className="mt-1 text-xs text-ink-muted">
                      {bm.annotations?.length || 0} annotations saved
                    </p>
                  </Link>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-2.5 text-xs">
                    <span className="text-[11px] text-ink-muted">Folder:</span>
                    <select
                      value={bm.folderId || ''}
                      onChange={(e) => handleMoveToFolder(bm.noteId._id, e.target.value)}
                      aria-label="Assign folder"
                      className="h-7 flex-1 rounded border border-border bg-canvas px-2 text-[11px] text-ink"
                    >
                      <option value="">Unfiled</option>
                      {library.folders.map((f) => (
                        <option key={f._id} value={f._id}>{f.name}</option>
                      ))}
                    </select>
                  </div>
                </Card>
              )
            ))}
          </div>
        )}
      </div>

      {/* My Uploads */}
      <div>
        <h2 className="mb-3 text-base font-semibold text-ink">My Uploaded Notes</h2>
        {myNotes.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="You haven't uploaded any notes"
            description="Share your lecture notes to earn XP and help classmates."
          />
        ) : (
          <div className="space-y-2.5">
            {myNotes.map((n) => (
              <Card key={n._id} className="flex items-center justify-between p-4">
                <div>
                  <Link to={`/notes/${n._id}`} className="text-sm font-semibold text-ink hover:underline">
                    {n.title}
                  </Link>
                  <div className="mt-1 flex items-center gap-2 text-xs text-ink-muted">
                    <Badge tone={n.visibility === 'private' ? 'amber' : 'green'}>{n.visibility}</Badge>
                    <span>{n.subject}</span>
                    <span>• {n.downloadCount} downloads</span>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => handleDeleteNote(n._id)}>
                  <Trash2 className="h-4 w-4 text-red-600" />
                </Button>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

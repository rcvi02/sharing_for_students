import React, { useEffect, useState } from 'react';
import { Layers, Plus, RotateCw, CheckCircle2, RefreshCw, Trash2 } from 'lucide-react';
import { studyService } from '../services/studyService.js';
import { useToast } from '../hooks/useToast.js';
import { getApiErrorMessage } from '../utils/formatters.js';
import { Card } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { EmptyState } from '../components/feedback/EmptyState.jsx';

export function FlashcardsPage() {
  const toast = useToast();
  const [decks, setDecks] = useState([]);
  const [activeDeck, setActiveDeck] = useState(null);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [masteredIds, setMasteredIds] = useState(new Set());

  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [cards, setCards] = useState([{ front: '', back: '' }]);

  const loadDecks = async () => {
    try {
      const res = await studyService.listFlashcards();
      setDecks(res.data.decks || []);
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  useEffect(() => {
    loadDecks();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await studyService.createFlashcardDeck({
        title,
        subject: subject || 'General',
        visibility: 'public',
        cards: cards.filter((c) => c.front.trim() && c.back.trim()),
      });
      toast('Flashcard deck created!', 'success');
      setCreateOpen(false);
      setTitle('');
      setSubject('');
      setCards([{ front: '', back: '' }]);
      loadDecks();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const currentCard = activeDeck?.cards?.[cardIndex];
  const progressPct = activeDeck?.cards?.length
    ? Math.round((masteredIds.size / activeDeck.cards.length) * 100)
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Flashcards</h1>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Interactive active-recall decks with mastery tracking.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" /> Create Multi-Card Deck
        </Button>
      </div>

      {activeDeck && currentCard ? (
        <Card className="mx-auto max-w-xl space-y-5 p-6">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span className="font-semibold text-ink">{activeDeck.title}</span>
            <Button variant="ghost" size="sm" onClick={() => setActiveDeck(null)}>
              Back to Decks
            </Button>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px] text-ink-muted">
              <span>Mastery Progress</span>
              <span className="font-mono">{masteredIds.size} / {activeDeck.cards.length} ({progressPct}%)</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-subtle">
              <div
                className="h-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="perspective-1000">
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className={`preserve-3d relative min-h-[230px] w-full rounded-2xl transition-transform duration-500 ${
                flipped ? 'rotate-y-180' : ''
              }`}
            >
              <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-border bg-gradient-to-br from-surface to-subtle/70 p-6 text-center shadow-card">
                <span className="mb-2 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-300">
                  Prompt • Tap to 3D Flip
                </span>
                <p className="text-base font-semibold text-ink">{currentCard.front}</p>
              </div>
              <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-indigo-300 bg-gradient-to-br from-indigo-50/70 to-surface p-6 text-center shadow-popover dark:border-indigo-800 dark:from-indigo-950/40 dark:to-surface">
                <span className="mb-2 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                  Answer
                </span>
                <p className="text-base font-semibold text-ink">{currentCard.back}</p>
              </div>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  const next = new Set(masteredIds);
                  next.add(cardIndex);
                  setMasteredIds(next);
                  if (cardIndex < activeDeck.cards.length - 1) {
                    setCardIndex((i) => i + 1);
                    setFlipped(false);
                  }
                }}
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Got It
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  const next = new Set(masteredIds);
                  next.delete(cardIndex);
                  setMasteredIds(next);
                  if (cardIndex < activeDeck.cards.length - 1) {
                    setCardIndex((i) => i + 1);
                    setFlipped(false);
                  }
                }}
              >
                <RefreshCw className="h-3.5 w-3.5" /> Review Again
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={cardIndex === 0}
                onClick={() => {
                  setCardIndex((i) => i - 1);
                  setFlipped(false);
                }}
              >
                Prev
              </Button>
              <span className="font-mono text-xs text-ink-muted">
                {cardIndex + 1}/{activeDeck.cards.length}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={cardIndex >= activeDeck.cards.length - 1}
                onClick={() => {
                  setCardIndex((i) => i + 1);
                  setFlipped(false);
                }}
              >
                Next
              </Button>
            </div>
          </div>
        </Card>
      ) : decks.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No flashcard decks yet"
          description="Create a deck manually or generate flashcards with the AI Study Assistant."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {decks.map((d) => (
            <Card key={d._id} hover className="flex flex-col justify-between p-5">
              <div>
                <Badge tone="lavender">{d.subject}</Badge>
                <h3 className="mt-2.5 text-sm font-semibold text-ink">{d.title}</h3>
                <p className="mt-1 text-xs text-ink-muted">{d.cards.length} cards</p>
              </div>
              <Button
                size="sm"
                variant="secondary"
                className="mt-4"
                onClick={() => {
                  setActiveDeck(d);
                  setCardIndex(0);
                  setFlipped(false);
                  setMasteredIds(new Set());
                }}
              >
                <RotateCw className="h-3.5 w-3.5" /> Study Deck
              </Button>
            </Card>
          ))}
        </div>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Flashcard Deck" maxWidth="max-w-xl">
        <form onSubmit={handleCreate} className="space-y-3">
          <Input label="Deck Title" required value={title} onChange={(e) => setTitle(e.target.value)} />
          <Input label="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} />

          <div className="space-y-2 border-t border-border pt-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink">Cards ({cards.length})</span>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => setCards((prev) => [...prev, { front: '', back: '' }])}
              >
                <Plus className="h-3.5 w-3.5" /> Add Card
              </Button>
            </div>

            {cards.map((c, idx) => (
              <div key={idx} className="grid gap-2 rounded-lg border border-border bg-subtle/40 p-2.5 sm:grid-cols-2">
                <Input
                  placeholder={`Card ${idx + 1} Front`}
                  required
                  value={c.front}
                  onChange={(e) =>
                    setCards((prev) => prev.map((item, i) => (i === idx ? { ...item, front: e.target.value } : item)))
                  }
                />
                <div className="flex gap-1.5">
                  <Input
                    placeholder={`Card ${idx + 1} Back`}
                    required
                    value={c.back}
                    onChange={(e) =>
                      setCards((prev) => prev.map((item, i) => (i === idx ? { ...item, back: e.target.value } : item)))
                    }
                  />
                  {cards.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setCards((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-ink-muted hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
          <Button type="submit" className="w-full">Create Deck</Button>
        </form>
      </Modal>
    </div>
  );
}

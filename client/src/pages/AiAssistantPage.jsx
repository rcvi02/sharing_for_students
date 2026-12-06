import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { studyService } from '../services/studyService.js';
import { useToast } from '../hooks/useToast.js';
import { getApiErrorMessage } from '../utils/formatters.js';
import { Card } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';

export function AiAssistantPage() {
  const toast = useToast();
  const [mode, setMode] = useState('summarize');
  const [inputA, setInputA] = useState('');
  const [inputB, setInputB] = useState('');
  const [output, setOutput] = useState(null);
  const [structuredData, setStructuredData] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleRun = async (e) => {
    e.preventDefault();
    setLoading(true);
    setOutput(null);
    setStructuredData(null);
    try {
      if (mode === 'summarize') {
        const res = await studyService.aiSummarize({ title: inputA || 'Study Notes', text: inputB });
        setOutput(res.data.summary);
      } else if (mode === 'doubt') {
        const res = await studyService.aiDoubt({ subject: inputA || 'General', question: inputB });
        setOutput(res.data.answer);
      } else if (mode === 'mcqs') {
        const res = await studyService.aiGenerateMcqs({ topic: inputA, text: inputB, count: 4 });
        setStructuredData({ type: 'mcqs', items: res.data.questions });
        setOutput(
          res.data.questions
            .map((q, i) => `${i + 1}. ${q.prompt}\n   Answer: ${q.options[q.correctIndex]}\n   ${q.explanation}`)
            .join('\n\n')
        );
      } else if (mode === 'flashcards') {
        const res = await studyService.aiGenerateFlashcards({ topic: inputA, text: inputB, count: 5 });
        setStructuredData({ type: 'flashcards', items: res.data.cards });
        setOutput(res.data.cards.map((c, i) => `Card ${i + 1}\nFront: ${c.front}\nBack: ${c.back}`).join('\n\n'));
      } else if (mode === 'plan') {
        const subjects = inputA.split(',').map((s) => s.trim()).filter(Boolean);
        const res = await studyService.aiStudyPlan({ subjects, hoursPerDay: Number(inputB) || 3 });
        setOutput(res.data.plan);
      }
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveGenerated = async () => {
    if (!structuredData) return;
    try {
      if (structuredData.type === 'mcqs') {
        await studyService.createQuiz({
          title: `AI Quiz: ${inputA || 'Practice'}`,
          subject: inputA || 'General',
          durationMinutes: 10,
          questions: structuredData.items,
        });
        toast('Saved as a playable Practice Quiz!', 'success');
      } else if (structuredData.type === 'flashcards') {
        await studyService.createFlashcardDeck({
          title: `AI Deck: ${inputA || 'Revision'}`,
          subject: inputA || 'General',
          visibility: 'public',
          cards: structuredData.items,
        });
        toast('Saved to your Flashcard Decks!', 'success');
      }
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-ink">
          <Sparkles className="h-5 w-5 text-lavender" />
          AI Study Assistant
        </h1>
        <p className="mt-0.5 text-sm text-ink-secondary">
          Summarize notes, solve doubts step-by-step, generate MCQs & flashcards, or build a study plan.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'summarize', label: 'Notes Summarizer' },
          { id: 'doubt', label: 'Doubt Solver' },
          { id: 'mcqs', label: 'MCQ Generator' },
          { id: 'flashcards', label: 'Flashcard Generator' },
          { id: 'plan', label: 'Study Planner' },
        ].map((t) => (
          <Button
            key={t.id}
            size="sm"
            variant={mode === t.id ? 'primary' : 'secondary'}
            onClick={() => {
              setMode(t.id);
              setOutput(null);
            }}
          >
            {t.label}
          </Button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="p-6 lg:col-span-5">
          <form onSubmit={handleRun} className="space-y-4">
            <Input
              label={mode === 'plan' ? 'Subjects (comma-separated)' : mode === 'doubt' ? 'Subject' : 'Topic / Title'}
              required={mode !== 'summarize'}
              placeholder={mode === 'plan' ? 'OS, DBMS, Algorithms' : 'e.g. Operating Systems'}
              value={inputA}
              onChange={(e) => setInputA(e.target.value)}
            />
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-ink-secondary">
                {mode === 'plan' ? 'Study Hours per Day' : mode === 'doubt' ? 'Your Question' : 'Study Material / Context'}
              </label>
              <textarea
                rows={6}
                required
                value={inputB}
                onChange={(e) => setInputB(e.target.value)}
                placeholder={mode === 'plan' ? '3' : 'Paste notes, concepts, or your academic question...'}
                className="w-full rounded-lg border border-border bg-canvas p-3 text-sm text-ink focus:border-brand-accent focus:outline-none"
              />
            </div>
            <Button type="submit" className="w-full" loading={loading}>
              Generate Response
            </Button>
          </form>
        </Card>

        <Card className="p-6 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink">AI Output</h2>
            {structuredData && (
              <Button size="sm" variant="secondary" onClick={handleSaveGenerated}>
                {structuredData.type === 'mcqs' ? 'Save as Practice Quiz' : 'Save as Flashcard Deck'}
              </Button>
            )}
          </div>
          {output ? (
            <div className="whitespace-pre-wrap rounded-xl border border-border bg-subtle/40 p-4 text-xs leading-relaxed text-ink">
              {output}
            </div>
          ) : (
            <p className="py-16 text-center text-xs text-ink-muted">
              Submit your prompt on the left to generate structured study assistance.
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}

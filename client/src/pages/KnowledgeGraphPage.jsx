import React, { useEffect, useState } from 'react';
import { Network } from 'lucide-react';
import { uniqueService } from '../services/uniqueService.js';
import { Card } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { EmptyState } from '../components/feedback/EmptyState.jsx';

export function KnowledgeGraphPage() {
  const [nodes, setNodes] = useState([]);

  useEffect(() => {
    uniqueService
      .getKnowledgeGraph()
      .then((res) => setNodes(res.data.nodes || []))
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-ink">
          <Network className="h-5 w-5 text-brand-accent" />
          Academic Knowledge Graph
        </h1>
        <p className="mt-0.5 text-sm text-ink-secondary">
          Live map of subjects, connected subtopics, notes, doubts, and quizzes across StudySphere.
        </p>
      </div>

      {nodes.length === 0 ? (
        <EmptyState
          icon={Network}
          title="Knowledge graph is building"
          description="Upload notes, ask doubts, or publish quizzes to populate subject topic connections."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {nodes.map((node) => (
            <Card key={node.subject} className="p-5">
              <h2 className="text-base font-bold text-ink">{node.subject}</h2>
              <div className="mt-2 flex gap-3 text-xs text-ink-secondary">
                <span>{node.notesCount} Notes</span>
                <span>• {node.doubtsCount} Doubts</span>
                <span>• {node.quizzesCount} Quizzes</span>
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {node.topics.length === 0 ? (
                  <span className="text-[11px] text-ink-muted">No subtopics tagged yet</span>
                ) : (
                  node.topics.map((topic) => (
                    <Badge key={topic} tone="lavender">#{topic}</Badge>
                  ))
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

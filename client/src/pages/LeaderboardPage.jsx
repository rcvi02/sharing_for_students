import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Trophy, Flame, MessageSquare } from 'lucide-react';
import { studyService } from '../services/studyService.js';
import { uniqueService } from '../services/uniqueService.js';
import { communityService } from '../services/communityService.js';
import { useToast } from '../hooks/useToast.js';
import { getApiErrorMessage } from '../utils/formatters.js';
import { Card } from '../components/ui/Card.jsx';
import { Avatar } from '../components/ui/Avatar.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Modal } from '../components/ui/Modal.jsx';

export function LeaderboardPage() {
  const user = useSelector((state) => state.auth.user);
  const navigate = useNavigate();
  const toast = useToast();
  const [leaders, setLeaders] = useState([]);
  const [selectedPortfolio, setSelectedPortfolio] = useState(null);

  useEffect(() => {
    studyService
      .getLeaderboard()
      .then((res) => setLeaders(res.data.leaders || []))
      .catch(() => {});
  }, []);

  const openPortfolio = async (userId) => {
    try {
      const res = await uniqueService.getPortfolio(userId);
      setSelectedPortfolio(res.data);
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const handleStartChat = async (peerId) => {
    try {
      await communityService.createConversation({ participantIds: [peerId] });
      setSelectedPortfolio(null);
      navigate('/chat');
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-ink">
          <Trophy className="h-5 w-5 text-amber-500" />
          Academic Leaderboard
        </h1>
        <p className="mt-0.5 text-sm text-ink-secondary">
          Click any student to view their verified Academic Portfolio or start a chat.
        </p>
      </div>

      <Card className="divide-y divide-border overflow-hidden">
        {leaders.length === 0 ? (
          <p className="py-12 text-center text-xs text-ink-muted">No contributors ranked yet.</p>
        ) : (
          leaders.map((leader, idx) => (
            <button
              key={leader._id}
              type="button"
              onClick={() => openPortfolio(leader._id)}
              className="flex w-full items-center justify-between px-5 py-3.5 text-left transition-colors hover:bg-subtle/60"
            >
              <div className="flex items-center gap-3.5">
                <span className="w-6 font-mono text-xs font-bold text-ink-muted">#{idx + 1}</span>
                <Avatar name={leader.name} size="sm" />
                <div>
                  <p className="text-sm font-semibold text-ink">{leader.name}</p>
                  <p className="text-[11px] capitalize text-ink-muted">{leader.role}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1 text-xs text-ink-secondary">
                  <Flame className="h-3.5 w-3.5 text-amber-600" />
                  {leader.streakCount || 0}d
                </span>
                <Badge tone="lavender" className="font-mono">{leader.xp} XP</Badge>
              </div>
            </button>
          ))
        )}
      </Card>

      <Modal
        open={Boolean(selectedPortfolio)}
        onClose={() => setSelectedPortfolio(null)}
        title={selectedPortfolio?.user?.name || 'Student Portfolio'}
      >
        {selectedPortfolio && (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-border bg-subtle/50 p-4">
              <div className="flex items-center gap-3">
                <Avatar name={selectedPortfolio.user.name} size="lg" />
                <div>
                  <p className="text-sm font-bold text-ink">{selectedPortfolio.user.name}</p>
                  <p className="text-xs text-ink-secondary">
                    {selectedPortfolio.profile?.university || 'StudySphere Scholar'} • {selectedPortfolio.profile?.branch || 'General'}
                  </p>
                </div>
              </div>
              <Badge tone="lavender" className="font-mono">{selectedPortfolio.user.xp} XP</Badge>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg border border-border p-2.5">
                <p className="font-mono text-base font-bold text-ink">{selectedPortfolio.stats.totalNotes}</p>
                <p className="text-[11px] text-ink-muted">Notes</p>
              </div>
              <div className="rounded-lg border border-border p-2.5">
                <p className="font-mono text-base font-bold text-ink">{selectedPortfolio.stats.quizzesCompleted}</p>
                <p className="text-[11px] text-ink-muted">Quizzes</p>
              </div>
              <div className="rounded-lg border border-border p-2.5">
                <p className="font-mono text-base font-bold text-ink">{selectedPortfolio.stats.avgQuizAccuracy}%</p>
                <p className="text-[11px] text-ink-muted">Accuracy</p>
              </div>
            </div>

            {selectedPortfolio.user._id !== user?.id && (
              <Button className="w-full" onClick={() => handleStartChat(selectedPortfolio.user._id)}>
                <MessageSquare className="h-4 w-4" /> Message {selectedPortfolio.user.name}
              </Button>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

import React, { useEffect, useState, useRef } from 'react';
import { useSelector } from 'react-redux';
import {
  MessageSquare,
  Send,
  Plus,
  Paperclip,
  ShieldBan,
  Trash2,
  Mic,
  Square,
  Eraser,
  ArrowLeft,
  Play,
  Pause,
  Reply,
  Search,
  Check,
  CheckCheck,
  X,
} from 'lucide-react';
import { communityService } from '../services/communityService.js';
import { studyService } from '../services/studyService.js';
import { useSocket } from '../hooks/useSocket.js';
import { useToast } from '../hooks/useToast.js';
import { formatRelativeTime, getApiErrorMessage } from '../utils/formatters.js';
import { Card } from '../components/ui/Card.jsx';
import { Avatar } from '../components/ui/Avatar.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Modal } from '../components/ui/Modal.jsx';

const QUICK_EMOJIS = ['👍', '❤️', '🔥', '🎉'];
const WAVEFORM_BARS = [35, 65, 45, 85, 55, 90, 40, 75, 60, 80, 50, 70, 40, 60, 35];

function VoiceMessagePlayer({ src, isMine }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState(1);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
    } else {
      audio.play().catch(() => {});
    }
    setPlaying(!playing);
  };

  const cycleSpeed = () => {
    const next = speed === 1 ? 1.5 : speed === 1.5 ? 2 : 1;
    setSpeed(next);
    if (audioRef.current) audioRef.current.playbackRate = next;
  };

  const formatSec = (s) => {
    const sec = Math.floor(s || 0);
    return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  };

  return (
    <div className="flex min-w-[210px] items-center gap-2.5 py-0.5">
      <audio
        ref={audioRef}
        src={src}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onTimeUpdate={(e) => {
          const d = e.currentTarget.duration || 1;
          setProgress((e.currentTarget.currentTime / d) * 100);
        }}
        onEnded={() => {
          setPlaying(false);
          setProgress(0);
        }}
      />
      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? 'Pause voice note' : 'Play voice note'}
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors ${
          isMine
            ? 'bg-white/20 text-white hover:bg-white/30'
            : 'bg-indigo-600 text-white hover:bg-indigo-700'
        }`}
      >
        {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="ml-0.5 h-3.5 w-3.5" />}
      </button>

      <div className="flex flex-1 items-center gap-[3px]">
        {WAVEFORM_BARS.map((h, i) => {
          const active = (i / WAVEFORM_BARS.length) * 100 <= progress;
          return (
            <span
              key={i}
              style={{ height: `${Math.round(h * 0.24)}px` }}
              className={`w-[3px] rounded-full transition-colors ${
                active
                  ? isMine
                    ? 'bg-white'
                    : 'bg-indigo-600'
                  : isMine
                  ? 'bg-white/35'
                  : 'bg-slate-300 dark:bg-slate-600'
              }`}
            />
          );
        })}
      </div>

      <span className="font-mono text-[10px] opacity-80">{formatSec(duration)}</span>
      <button
        type="button"
        onClick={cycleSpeed}
        className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
          isMine ? 'bg-white/20 text-white' : 'bg-subtle text-ink'
        }`}
      >
        {speed}x
      </button>
    </div>
  );
}

export function ChatPage() {
  const user = useSelector((state) => state.auth.user);
  const onlineUsers = useSelector((state) => state.chat.onlineUserIds);
  const { socket } = useSocket();
  const toast = useToast();

  const [conversations, setConversations] = useState([]);
  const [activeConvo, setActiveConvo] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [msgSearch, setMsgSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [typingUser, setTypingUser] = useState(null);
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [peerIdInput, setPeerIdInput] = useState('');
  const [peers, setPeers] = useState([]);

  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const endRef = useRef(null);

  const loadConvos = async () => {
    try {
      const [convRes, peerRes] = await Promise.all([
        communityService.listConversations(),
        studyService.getLeaderboard(),
      ]);
      setConversations(convRes.data.conversations || []);
      setPeers((peerRes.data.leaders || []).filter((p) => p._id !== user?.id));
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  useEffect(() => {
    loadConvos();
  }, []);

  useEffect(() => {
    if (!recording) return undefined;
    const t = setInterval(() => setRecordSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [recording]);

  useEffect(() => {
    if (!socket) return undefined;

    const onGlobalMessage = (msg) => {
      const senderId = msg.senderId?._id || msg.senderId;
      const isActive = activeConvo?._id === msg.conversationId;

      setConversations((prev) =>
        prev.map((c) => {
          if (c._id !== msg.conversationId) return c;
          return {
            ...c,
            lastMessageAt: msg.createdAt || new Date().toISOString(),
            lastMessagePreview: msg.content?.slice(0, 80) || c.lastMessagePreview,
            unreadCount:
              !isActive && senderId !== user?.id ? (c.unreadCount || 0) + 1 : c.unreadCount || 0,
          };
        })
      );

      if (isActive) {
        setMessages((prev) => (prev.some((m) => m._id === msg._id) ? prev : [...prev, msg]));
        if (senderId !== user?.id) {
          communityService.markConversationRead(msg.conversationId).catch(() => {});
        }
      }
    };

    socket.on('message:new', onGlobalMessage);
    return () => {
      socket.off('message:new', onGlobalMessage);
    };
  }, [socket, activeConvo?._id, user?.id]);

  useEffect(() => {
    if (!activeConvo) return undefined;
    communityService
      .listMessages(activeConvo._id, msgSearch ? { q: msgSearch } : undefined)
      .then((res) => {
        setMessages(res.data.messages || []);
        setConversations((prev) =>
          prev.map((c) => (c._id === activeConvo._id ? { ...c, unreadCount: 0 } : c))
        );
      })
      .catch(() => {});

    if (socket) {
      socket.emit('conversation:join', activeConvo._id);
      const onDeleted = ({ conversationId, message }) => {
        if (conversationId === activeConvo._id) {
          setMessages((prev) => prev.map((m) => (m._id === message._id ? message : m)));
        }
      };
      const onReaction = ({ conversationId, messageId, reactions }) => {
        if (conversationId === activeConvo._id) {
          setMessages((prev) =>
            prev.map((m) => (m._id === messageId ? { ...m, reactions } : m))
          );
        }
      };
      const onRead = ({ conversationId, readByUserId }) => {
        if (conversationId === activeConvo._id) {
          setMessages((prev) =>
            prev.map((m) => {
              const already = (m.readBy || []).some((id) => (id?._id || id) === readByUserId);
              return already ? m : { ...m, readBy: [...(m.readBy || []), readByUserId] };
            })
          );
        }
      };
      const onTyping = ({ conversationId, userId, isTyping }) => {
        if (conversationId === activeConvo._id && userId !== user?.id) {
          setTypingUser(isTyping ? userId : null);
        }
      };
      socket.on('message:deleted', onDeleted);
      socket.on('message:reaction', onReaction);
      socket.on('conversation:read', onRead);
      socket.on('typing:update', onTyping);
      return () => {
        socket.emit('conversation:leave', activeConvo._id);
        socket.off('message:deleted', onDeleted);
        socket.off('message:reaction', onReaction);
        socket.off('conversation:read', onRead);
        socket.off('typing:update', onTyping);
      };
    }
    return undefined;
  }, [activeConvo, msgSearch, socket, user?.id]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e?.preventDefault();
    if (!draft.trim() || !activeConvo) return;
    const content = draft.trim();
    const replyToId = replyTo?._id || null;
    setDraft('');
    setReplyTo(null);

    if (socket?.connected) {
      socket.emit('message:send', {
        conversationId: activeConvo._id,
        content,
        replyToId,
      });
      socket.emit('typing:stop', { conversationId: activeConvo._id });
    } else {
      try {
        const res = await communityService.sendMessage(activeConvo._id, { content, replyToId });
        setMessages((prev) => [...prev, res.data.message]);
      } catch (err) {
        toast(getApiErrorMessage(err), 'error');
      }
    }
  };

  const toggleVoiceRecording = async () => {
    if (!activeConvo) return;
    if (recording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const file = new File([blob], `voice-${Date.now()}.webm`, { type: 'audio/webm' });
        const fd = new FormData();
        fd.append('file', file);
        fd.append('content', 'Voice note');
        try {
          const res = await communityService.uploadAttachment(activeConvo._id, fd);
          setMessages((prev) => [...prev, res.data.message]);
        } catch (err) {
          toast(getApiErrorMessage(err), 'error');
        }
      };

      mediaRecorderRef.current = recorder;
      setRecordSeconds(0);
      recorder.start();
      setRecording(true);
    } catch {
      toast('Microphone permission is required to record voice messages.', 'error');
    }
  };

  const handleDeleteMsg = async (msg, scope) => {
    try {
      const res = await communityService.deleteMessage(msg._id, scope);
      if (scope === 'me') {
        setMessages((prev) => prev.filter((item) => item._id !== msg._id));
      } else {
        setMessages((prev) => prev.map((item) => (item._id === msg._id ? res.data.message : item)));
      }
      toast(scope === 'me' ? 'Deleted for you' : 'Deleted for everyone', 'info');
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const handleClearChat = async () => {
    if (!activeConvo) return;
    try {
      await communityService.clearChatHistory(activeConvo._id);
      setMessages([]);
      toast('Full chat history cleared for you', 'success');
      loadConvos();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const handleCreateConvo = async (e) => {
    e.preventDefault();
    try {
      const res = await communityService.createConversation({
        participantIds: [peerIdInput.trim()],
      });
      setNewChatOpen(false);
      setPeerIdInput('');
      await loadConvos();
      setActiveConvo(res.data.conversation);
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const getConvoTitle = (c) => {
    if (c.name) return c.name;
    const other = c.participants?.find((p) => p._id !== user?.id);
    return other?.name || 'Direct Message';
  };

  const totalUnread = conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0);

  return (
    <div className="grid h-[calc(100dvh-165px)] gap-4 lg:h-[calc(100vh-145px)] lg:grid-cols-12">
      {/* Left Conversations List */}
      <Card
        className={`flex flex-col overflow-hidden lg:col-span-4 ${
          activeConvo ? 'hidden lg:flex' : 'flex'
        }`}
      >
        <div className="flex items-center justify-between border-b border-border p-4">
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-bold text-ink">Messages</h1>
            {totalUnread > 0 && (
              <span className="rounded-full bg-gradient-to-r from-indigo-600 to-sky-500 px-2 py-0.5 font-mono text-[10px] font-bold text-white shadow-sm">
                {totalUnread} new
              </span>
            )}
          </div>
          <Button size="sm" variant="secondary" onClick={() => setNewChatOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> New Chat
          </Button>
        </div>
        <div className="flex-1 space-y-1 overflow-y-auto p-2">
          {conversations.length === 0 ? (
            <p className="py-10 text-center text-xs text-ink-muted">No conversations yet.</p>
          ) : (
            conversations.map((c) => {
              const other = c.participants?.find((p) => p._id !== user?.id);
              const isOnline = other && onlineUsers.includes(other._id);
              const unread = c.unreadCount || 0;
              return (
                <button
                  key={c._id}
                  type="button"
                  onClick={() => {
                    setActiveConvo(c);
                    setConversations((prev) =>
                      prev.map((item) => (item._id === c._id ? { ...item, unreadCount: 0 } : item))
                    );
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition-colors ${
                    activeConvo?._id === c._id ? 'bg-subtle' : 'hover:bg-hover'
                  }`}
                >
                  <Avatar name={getConvoTitle(c)} size="sm" online={isOnline} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className={`truncate text-xs ${unread > 0 ? 'font-bold text-ink' : 'font-semibold text-ink'}`}>
                        {getConvoTitle(c)}
                      </p>
                      <span className={`shrink-0 text-[10px] ${unread > 0 ? 'font-semibold text-indigo-600 dark:text-indigo-400' : 'text-ink-muted'}`}>
                        {formatRelativeTime(c.lastMessageAt)}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center justify-between gap-2">
                      <p className={`truncate text-[11px] ${unread > 0 ? 'font-medium text-ink' : 'text-ink-muted'}`}>
                        {c.lastMessagePreview || 'Start chatting...'}
                      </p>
                      {unread > 0 && (
                        <span className="flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-indigo-600 to-sky-500 px-1.5 font-mono text-[10px] font-bold text-white shadow-sm">
                          {unread > 99 ? '99+' : unread}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </Card>

      {/* Right Active Chat Pane */}
      <Card
        className={`flex flex-col overflow-hidden lg:col-span-8 ${
          activeConvo ? 'flex' : 'hidden lg:flex'
        }`}
      >
        {!activeConvo ? (
          <div className="bg-dot-grid flex flex-1 flex-col items-center justify-center text-center text-ink-muted">
            <MessageSquare className="mb-2 h-8 w-8 text-brand-accent" />
            <p className="text-sm font-semibold text-ink">Select a conversation</p>
            <p className="text-xs">Send text, images, files, or voice messages in real time.</p>
          </div>
        ) : (
          <>
            {/* Chat Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveConvo(null)}
                  aria-label="Back to conversations"
                  className="rounded-lg p-1.5 text-ink-secondary hover:bg-subtle lg:hidden"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <Avatar
                  name={getConvoTitle(activeConvo)}
                  size="sm"
                  online={activeConvo.participants?.some(
                    (p) => p._id !== user?.id && onlineUsers.includes(p._id)
                  )}
                />
                <div>
                  <h2 className="text-sm font-semibold text-ink">{getConvoTitle(activeConvo)}</h2>
                  {typingUser ? (
                    <p className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                      Typing...
                    </p>
                  ) : (
                    <p className="text-[11px] text-ink-muted">
                      {activeConvo.participants?.some(
                        (p) => p._id !== user?.id && onlineUsers.includes(p._id)
                      )
                        ? 'Online now'
                        : 'Active chat'}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setSearchOpen((s) => !s)}
                  title="Search messages"
                >
                  <Search className="h-3.5 w-3.5" />
                </Button>
                <Button size="sm" variant="ghost" onClick={handleClearChat} title="Clear full chat history">
                  <Eraser className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Clear</span>
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={async () => {
                    try {
                      const res = await communityService.toggleBlockConversation(activeConvo._id);
                      toast(res.data.blocked ? 'Conversation blocked' : 'Conversation unblocked', 'info');
                    } catch (err) {
                      toast(getApiErrorMessage(err), 'error');
                    }
                  }}
                  title="Block or unblock"
                >
                  <ShieldBan className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            {searchOpen && (
              <div className="border-b border-border bg-subtle/50 px-4 py-2">
                <input
                  type="search"
                  value={msgSearch}
                  onChange={(e) => setMsgSearch(e.target.value)}
                  placeholder="Search messages in this chat..."
                  className="h-8 w-full rounded-lg border border-border bg-surface px-3 text-xs text-ink focus:outline-none"
                />
              </div>
            )}

            {/* Message Feed with subtle wallpaper pattern */}
            <div className="bg-dot-grid flex-1 space-y-3 overflow-y-auto bg-subtle/25 p-4">
              {messages.map((m) => {
                const isMine = m.senderId?._id === user?.id || m.senderId === user?.id;
                const reactionCounts = (m.reactions || []).reduce((acc, r) => {
                  acc[r.emoji] = (acc[r.emoji] || 0) + 1;
                  return acc;
                }, {});

                return (
                  <div key={m._id} className={`group flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`relative max-w-[80%] rounded-2xl px-3.5 py-2.5 text-xs shadow-card ${
                        isMine
                          ? 'rounded-br-sm bg-gradient-to-br from-slate-900 to-indigo-950 text-white'
                          : 'rounded-bl-sm border border-border bg-surface text-ink'
                      }`}
                    >
                      {m.replyToId?.content && (
                        <div
                          className={`mb-1.5 rounded-lg border-l-2 px-2 py-1 text-[11px] ${
                            isMine
                              ? 'border-sky-400 bg-white/10 text-white/85'
                              : 'border-indigo-500 bg-subtle text-ink-secondary'
                          }`}
                        >
                          {m.replyToId.content.slice(0, 70)}
                        </div>
                      )}

                      {(!m.attachments?.length ||
                        m.isDeleted ||
                        (m.content !== 'Voice note' && m.content !== 'Voice message')) && (
                        <p className={m.isDeleted ? 'italic opacity-70' : 'leading-relaxed'}>
                          {m.content}
                        </p>
                      )}

                      {!m.isDeleted && m.attachments?.length > 0 && (
                        <div className="mt-1.5 space-y-2">
                          {m.attachments.map((att, idx) => {
                            if (att.mimeType?.startsWith('image/')) {
                              return (
                                <a key={idx} href={att.fileUrl} target="_blank" rel="noreferrer" className="block">
                                  <img
                                    src={att.fileUrl}
                                    alt={att.fileName}
                                    className="max-h-56 rounded-xl border border-border object-cover"
                                  />
                                </a>
                              );
                            }
                            if (att.mimeType?.startsWith('audio/')) {
                              return <VoiceMessagePlayer key={idx} src={att.fileUrl} isMine={isMine} />;
                            }
                            return (
                              <a
                                key={idx}
                                href={att.fileUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg bg-black/10 px-2.5 py-1.5 underline"
                              >
                                📎 {att.fileName}
                              </a>
                            );
                          })}
                        </div>
                      )}

                      {/* Quick Emoji & Actions Bar */}
                      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-3 text-[10px] opacity-75">
                        <span className="inline-flex items-center gap-1">
                          {formatRelativeTime(m.createdAt)}
                          {isMine && !m.isDeleted && (
                            (m.readBy || []).some((id) => (id?._id || id)?.toString() !== user?.id) ? (
                              <span className="inline-flex items-center gap-0.5 font-medium text-sky-400">
                                <CheckCheck className="h-3 w-3" /> Seen
                              </span>
                            ) : (
                              <Check className="h-3 w-3 opacity-70" title="Sent" />
                            )
                          )}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {Object.entries(reactionCounts).map(([emoji, count]) => (
                            <button
                              key={emoji}
                              type="button"
                              onClick={async () => {
                                try {
                                  const res = await communityService.reactMessage(m._id, emoji);
                                  setMessages((prev) =>
                                    prev.map((item) => (item._id === m._id ? res.data.message : item))
                                  );
                                } catch {
                                  // Ignore
                                }
                              }}
                              className="inline-flex items-center gap-0.5 rounded-full bg-white/15 px-1.5 py-0.5 text-[10px]"
                            >
                              {emoji} {count > 1 ? count : ''}
                            </button>
                          ))}
                          <div className="hidden items-center gap-1 group-hover:flex">
                            {QUICK_EMOJIS.map((em) => (
                              <button
                                key={em}
                                type="button"
                                onClick={async () => {
                                  try {
                                    const res = await communityService.reactMessage(m._id, em);
                                    setMessages((prev) =>
                                      prev.map((item) => (item._id === m._id ? res.data.message : item))
                                    );
                                  } catch {
                                    // Ignore
                                  }
                                }}
                                className="hover:scale-125"
                              >
                                {em}
                              </button>
                            ))}
                          </div>
                          {!m.isDeleted && (
                            <button
                              type="button"
                              onClick={() => setReplyTo(m)}
                              title="Reply"
                              className="hover:underline"
                            >
                              <Reply className="h-3 w-3" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteMsg(m, 'me')}
                            className="hover:underline"
                            title="Delete for me"
                          >
                            Del me
                          </button>
                          {isMine && !m.isDeleted && (
                            <button
                              type="button"
                              onClick={() => handleDeleteMsg(m, 'everyone')}
                              className="inline-flex items-center gap-0.5 hover:underline"
                              title="Delete for everyone"
                            >
                              <Trash2 className="h-3 w-3" /> All
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={endRef} />
            </div>

            {/* Reply Preview Banner */}
            {replyTo && (
              <div className="flex items-center justify-between border-t border-border bg-subtle/60 px-4 py-2 text-xs">
                <span className="truncate text-ink-secondary">
                  Replying to: <strong className="text-ink">{replyTo.content}</strong>
                </span>
                <button type="button" onClick={() => setReplyTo(null)} className="text-ink-muted hover:text-ink">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* Composer */}
            <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-border bg-surface p-3">
              <label
                title="Share image or file"
                className="cursor-pointer rounded-xl border border-border bg-canvas p-2.5 text-ink-secondary hover:bg-subtle hover:text-ink"
              >
                <Paperclip className="h-4 w-4" />
                <input
                  type="file"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file || !activeConvo) return;
                    const fd = new FormData();
                    fd.append('file', file);
                    try {
                      const res = await communityService.uploadAttachment(activeConvo._id, fd);
                      setMessages((prev) => [...prev, res.data.message]);
                    } catch (err) {
                      toast(getApiErrorMessage(err), 'error');
                    }
                    e.target.value = '';
                  }}
                />
              </label>

              <button
                type="button"
                onClick={toggleVoiceRecording}
                title={recording ? 'Stop & send voice note' : 'Record voice message'}
                className={`rounded-xl border p-2.5 transition-colors ${
                  recording
                    ? 'border-red-500 bg-red-50 text-red-600 dark:bg-red-950/40'
                    : 'border-border bg-canvas text-ink-secondary hover:bg-subtle hover:text-ink'
                }`}
              >
                {recording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>

              {recording ? (
                <div className="flex-1 font-mono text-xs font-medium text-red-600">
                  Recording voice note... {recordSeconds}s (tap stop to send)
                </div>
              ) : (
                <input
                  value={draft}
                  onChange={(e) => {
                    setDraft(e.target.value);
                    socket?.emit('typing:start', { conversationId: activeConvo._id });
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend(e);
                    }
                  }}
                  placeholder="Type a message and press Enter..."
                  className="h-10 flex-1 rounded-xl border border-border bg-canvas px-3.5 text-xs text-ink focus:border-brand-accent focus:outline-none"
                />
              )}

              <Button type="submit" size="md" disabled={recording}>
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </>
        )}
      </Card>

      <Modal open={newChatOpen} onClose={() => setNewChatOpen(false)} title="Start Direct Conversation">
        <div className="space-y-4">
          {peers.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-ink-secondary">Select a Classmate</p>
              <div className="max-h-48 space-y-1.5 overflow-y-auto">
                {peers.map((peer) => (
                  <button
                    key={peer._id}
                    type="button"
                    onClick={async () => {
                      try {
                        const res = await communityService.createConversation({
                          participantIds: [peer._id],
                        });
                        setNewChatOpen(false);
                        await loadConvos();
                        setActiveConvo(res.data.conversation);
                      } catch (err) {
                        toast(getApiErrorMessage(err), 'error');
                      }
                    }}
                    className="flex w-full items-center justify-between rounded-lg border border-border px-3 py-2 text-left text-xs hover:bg-subtle"
                  >
                    <span className="font-semibold text-ink">{peer.name}</span>
                    <span className="text-ink-muted">{peer.xp} XP</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleCreateConvo} className="space-y-2 border-t border-border pt-3">
            <Input
              label="Or paste Peer User ID"
              required
              placeholder="Paste student ID"
              value={peerIdInput}
              onChange={(e) => setPeerIdInput(e.target.value)}
            />
            <Button type="submit" className="w-full" variant="secondary">Start Chat by ID</Button>
          </form>
        </div>
      </Modal>
    </div>
  );
}

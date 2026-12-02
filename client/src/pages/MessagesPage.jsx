import { useEffect, useState, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Send, CheckCheck, Check, MessageSquare } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Avatar from '../components/Avatar';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import api from '../services/api';

export default function MessagesPage() {
  const { user } = useAuth();
  const { socket, onlineUsers } = useSocket() || { onlineUsers: [] };
  const [searchParams, setSearchParams] = useSearchParams();

  const [exchanges, setExchanges] = useState([]);
  const [activeId, setActiveId] = useState(searchParams.get('exchange') || '');
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [typingUser, setTypingUser] = useState(false);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);
  const typingTimerRef = useRef(null);

  useEffect(() => {
    api
      .get('/exchanges')
      .then((res) => {
        const list = res.data.exchanges || [];
        setExchanges(list);
        if (!activeId && list.length > 0) {
          setActiveId(list[0]._id);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!activeId) return;
    setSearchParams({ exchange: activeId });

    api.get(`/messages/${activeId}`).then((res) => {
      setMessages(res.data.messages || []);
      setExchanges((prev) =>
        prev.map((ex) => (ex._id === activeId ? { ...ex, unreadCount: 0 } : ex))
      );
    });

    if (socket) {
      socket.emit('exchange:join', activeId);
      socket.emit('messages:markRead', { exchangeId: activeId });
    }

    return () => {
      if (socket) socket.emit('exchange:leave', activeId);
    };
  }, [activeId, socket]);

  useEffect(() => {
    if (!socket) return;

    const handleReceive = (msg) => {
      const msgExchangeId = String(msg.exchange);
      if (msgExchangeId === String(activeId)) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === msg._id)) return prev;
          return [...prev, msg];
        });
        if (String(msg.receiver?._id || msg.receiver) === String(user?._id)) {
          socket.emit('messages:markRead', { exchangeId: activeId });
        }
      }
      setExchanges((prev) =>
        prev.map((ex) =>
          String(ex._id) === msgExchangeId ? { ...ex, lastMessage: msg } : ex
        )
      );
    };

    const handleTypingStart = ({ exchangeId, userId }) => {
      if (String(exchangeId) === String(activeId) && String(userId) !== String(user?._id)) {
        setTypingUser(true);
      }
    };

    const handleTypingStop = ({ exchangeId, userId }) => {
      if (String(exchangeId) === String(activeId) && String(userId) !== String(user?._id)) {
        setTypingUser(false);
      }
    };

    const handleRead = ({ exchangeId }) => {
      if (String(exchangeId) === String(activeId)) {
        setMessages((prev) => prev.map((m) => ({ ...m, isRead: true })));
      }
    };

    socket.on('message:receive', handleReceive);
    socket.on('typing:start', handleTypingStart);
    socket.on('typing:stop', handleTypingStop);
    socket.on('messages:read', handleRead);

    return () => {
      socket.off('message:receive', handleReceive);
      socket.off('typing:start', handleTypingStart);
      socket.off('typing:stop', handleTypingStop);
      socket.off('messages:read', handleRead);
    };
  }, [socket, activeId, user?._id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUser]);

  const handleInputChange = (val) => {
    setText(val);
    if (socket && activeId) {
      socket.emit('typing:start', { exchangeId: activeId });
      clearTimeout(typingTimerRef.current);
      typingTimerRef.current = setTimeout(() => {
        socket.emit('typing:stop', { exchangeId: activeId });
      }, 1200);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !activeId) return;
    const content = text.trim();
    setText('');

    if (socket && socket.connected) {
      socket.emit('typing:stop', { exchangeId: activeId });
      socket.emit('message:send', { exchangeId: activeId, message: content }, (ack) => {
        if (ack?.ok && ack.message) {
          setMessages((prev) => (prev.some((m) => m._id === ack.message._id) ? prev : [...prev, ack.message]));
        }
      });
    } else {
      const { data } = await api.post('/messages', { exchangeId: activeId, message: content });
      setMessages((prev) => [...prev, data.message]);
    }
  };

  const activeExchange = exchanges.find((ex) => ex._id === activeId);
  const activePartner = activeExchange?.participants?.find((p) => String(p._id) !== String(user?._id));
  const isPartnerOnline = activePartner && onlineUsers.includes(String(activePartner._id));

  return (
    <DashboardLayout
      title="Messages"
      subtitle="Real-time one-to-one messaging unlocked for accepted skill exchanges"
    >
      {loading ? (
        <div style={{ display: 'grid', placeItems: 'center', padding: '4rem' }}>
          <div className="spinner" />
        </div>
      ) : exchanges.length === 0 ? (
        <div className="empty-state">
          <MessageSquare size={36} color="#6B1D2A" style={{ margin: '0 auto 0.75rem' }} />
          <h3 style={{ fontSize: '1.6rem', marginBottom: '0.5rem' }}>No active conversations yet</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
            Only accepted exchange partners can message each other. Send or accept an exchange request first!
          </p>
          <Link to="/matches" className="btn btn-primary btn-sm">Find Skill Matches</Link>
        </div>
      ) : (
        <div className="chat-layout">
          {/* Conversation List */}
          <div style={{ borderRight: '1px solid var(--border-soft)', overflowY: 'auto', backgroundColor: 'var(--warm-cream)' }}>
            <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-soft)', fontWeight: 700, color: 'var(--deep-burgundy)' }}>
              Exchange Chats ({exchanges.length})
            </div>
            {exchanges.map((ex) => {
              const partner = ex.participants.find((p) => String(p._id) !== String(user?._id));
              const isOnline = partner && onlineUsers.includes(String(partner._id));
              const selected = ex._id === activeId;
              return (
                <button
                  key={ex._id}
                  type="button"
                  onClick={() => setActiveId(ex._id)}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    border: 'none',
                    borderBottom: '1px solid var(--border-soft)',
                    padding: '0.95rem 1rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    cursor: 'pointer',
                    backgroundColor: selected ? 'var(--butter-yellow)' : 'transparent',
                  }}
                >
                  <div style={{ position: 'relative' }}>
                    <Avatar src={partner?.profileImage} name={partner?.name} size={42} />
                    <span
                      style={{
                        position: 'absolute',
                        bottom: 0,
                        right: 0,
                        width: 11,
                        height: 11,
                        borderRadius: '50%',
                        border: '2px solid white',
                        backgroundColor: isOnline ? '#2e8b57' : '#b8a9ac',
                      }}
                    />
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: '0.92rem', color: 'var(--deep-burgundy)' }}>{partner?.name}</strong>
                      {ex.unreadCount > 0 && <span className="badge badge-burgundy">{ex.unreadCount}</span>}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {ex.lastMessage?.message || 'Say hello and schedule a session!'}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Chat Pane */}
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 460 }}>
            {activePartner ? (
              <>
                <div
                  style={{
                    padding: '0.95rem 1.25rem',
                    borderBottom: '1px solid var(--border-soft)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    backgroundColor: 'var(--white)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <Avatar src={activePartner.profileImage} name={activePartner.name} size={40} />
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--deep-burgundy)' }}>{activePartner.name}</div>
                      <div style={{ fontSize: '0.76rem', color: isPartnerOnline ? '#1f5d38' : 'var(--text-muted)' }}>
                        {isPartnerOnline ? 'Online now' : 'Offline'}
                      </div>
                    </div>
                  </div>
                  <Link to={`/sessions?exchange=${activeExchange._id}`} className="btn btn-secondary btn-sm">
                    Schedule Session
                  </Link>
                </div>

                <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', backgroundColor: '#fffdf5' }}>
                  {messages.map((msg) => {
                    const isMine = String(msg.sender?._id || msg.sender) === String(user?._id);
                    return (
                      <div
                        key={msg._id}
                        style={{
                          alignSelf: isMine ? 'flex-end' : 'flex-start',
                          maxWidth: '72%',
                          backgroundColor: isMine ? 'var(--burgundy)' : 'var(--butter-yellow)',
                          color: isMine ? 'var(--white)' : 'var(--deep-burgundy)',
                          padding: '0.75rem 1rem',
                          borderRadius: isMine ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                          boxShadow: '0 4px 12px rgba(73,13,27,0.06)',
                        }}
                      >
                        <div style={{ fontSize: '0.92rem' }}>{msg.message}</div>
                        <div
                          style={{
                            fontSize: '0.68rem',
                            opacity: 0.78,
                            marginTop: '0.3rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'flex-end',
                            gap: '0.25rem',
                          }}
                        >
                          <span>
                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          {isMine && (msg.isRead ? <CheckCheck size={13} /> : <Check size={13} />)}
                        </div>
                      </div>
                    );
                  })}

                  {typingUser && (
                    <div style={{ fontSize: '0.8rem', fontStyle: 'italic', color: 'var(--text-muted)' }}>
                      {activePartner.name} is typing...
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                <form
                  onSubmit={handleSend}
                  style={{
                    padding: '0.85rem 1rem',
                    borderTop: '1px solid var(--border-soft)',
                    display: 'flex',
                    gap: '0.65rem',
                    backgroundColor: 'var(--white)',
                  }}
                >
                  <input
                    className="form-control"
                    placeholder="Write a message..."
                    value={text}
                    onChange={(e) => handleInputChange(e.target.value)}
                  />
                  <button type="submit" className="btn btn-primary" disabled={!text.trim()}>
                    <Send size={16} /> Send
                  </button>
                </form>
              </>
            ) : (
              <div style={{ display: 'grid', placeItems: 'center', height: '100%' }}>
                <p style={{ color: 'var(--text-muted)' }}>Select an exchange to open chat.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

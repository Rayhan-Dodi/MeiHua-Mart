import { useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Send, MessageSquare, Search, Paperclip, MoreVertical } from 'lucide-react';
import { messageService } from '../../services/orderService';
import { useAuth } from '../../hooks/useAuth';
import useSocket from '../../hooks/useSocket';
import { PageSpinner } from '../../components/ui/Spinner';

export default function MessagesPage() {
  const { user }        = useAuth();
  const { on, off, emit } = useSocket();
  const [params]        = useSearchParams();
  const [convs,   setConvs]   = useState([]);
  const [active,  setActive]  = useState(null);
  const [msgs,    setMsgs]    = useState([]);
  const [input,   setInput]   = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [search,  setSearch]  = useState('');
  const bottomRef = useRef(null);

  // Load conversations
  useEffect(() => {
    messageService.getConversations({ limit: 30 })
      .then(r => { setConvs(r.data || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  // Auto-open conversation from URL params
  useEffect(() => {
    const supplierId = params.get('supplier');
    const productId  = params.get('product');
    if (supplierId) {
      messageService.startConversation({ recipientId: supplierId, productId })
        .then(conv => { setActive(conv); openConv(conv); });
    }
  }, []);

  const openConv = (conv) => {
    setActive(conv);
    setMsgs([]);
    messageService.getMessages(conv._id, { limit: 50 })
      .then(r => setMsgs((r.data || []).reverse()))
      .catch(() => {});
    emit('join_conversation', conv._id);
  };

  // Socket listener for new messages
  useEffect(() => {
    const handleNew = (msg) => {
      if (msg.conversation === active?._id) {
        setMsgs(prev => [...prev, msg]);
      }
      // Update conv last message
      setConvs(prev => prev.map(c => c._id === msg.conversation
        ? { ...c, lastMessage: msg, lastMessageAt: msg.createdAt } : c));
    };
    on('new_message', handleNew);
    return () => off('new_message', handleNew);
  }, [active?._id, on, off]);

  // Scroll to bottom
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs]);

  const sendMsg = async (e) => {
    e.preventDefault();
    if (!input.trim() || !active || sending) return;
    setSending(true);
    const content = input.trim();
    setInput('');
    try {
      const msg = await messageService.sendMessage(active._id, { content });
      setMsgs(prev => [...prev, msg]);
    } catch { setInput(content); }
    finally { setSending(false); }
  };

  const otherParticipant = (conv) =>
    conv.participants?.find(p => p._id !== user?._id);

  const filteredConvs = search
    ? convs.filter(c => otherParticipant(c)?.profile?.company?.toLowerCase().includes(search.toLowerCase()))
    : convs;

  if (loading) return <PageSpinner/>;

  return (
    <div className="flex h-[calc(100vh-56px)] bg-brand-dark overflow-hidden">
      {/* Conversation list */}
      <div className={`w-72 shrink-0 bg-brand-dark2 border-r border-border flex flex-col ${active ? 'hidden sm:flex' : 'flex w-full sm:w-72'}`}>
        <div className="p-4 border-b border-border">
          <h2 className="font-bold text-[#E6EDF3] mb-3">Messages</h2>
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"/>
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search conversations…"
              className="input pl-9 py-2 text-sm w-full"/>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {filteredConvs.length === 0 && (
            <div className="text-center py-12 px-4">
              <MessageSquare size={32} className="text-muted mx-auto mb-2 opacity-40"/>
              <p className="text-sm text-muted">No conversations yet</p>
            </div>
          )}
          {filteredConvs.map(conv => {
            const other   = otherParticipant(conv);
            const unread  = conv.unreadCount?.[user?._id] || 0;
            const isActive = active?._id === conv._id;
            return (
              <button key={conv._id} onClick={() => openConv(conv)}
                className={`w-full text-left px-4 py-3 border-b border-border transition-colors hover:bg-brand-dark3 ${isActive ? 'bg-brand-dark3 border-l-2 border-l-brand-gold' : ''}`}>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-brand-red rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0">
                    {other?.profile?.company?.[0] || other?.profile?.firstName?.[0] || 'S'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-sm font-semibold text-[#E6EDF3] truncate">
                        {other?.profile?.company || other?.profile?.firstName || 'Supplier'}
                      </span>
                      <span className="text-[10px] text-muted shrink-0 ml-2">
                        {conv.lastMessageAt ? new Date(conv.lastMessageAt).toLocaleDateString() : ''}
                      </span>
                    </div>
                    <p className="text-xs text-muted truncate">
                      {conv.lastMessage?.content || 'No messages yet'}
                    </p>
                    {conv.relatedProduct && (
                      <p className="text-[10px] text-brand-gold truncate mt-0.5">
                        Re: {conv.relatedProduct?.title?.en}
                      </p>
                    )}
                  </div>
                  {unread > 0 && (
                    <span className="w-5 h-5 bg-brand-red text-white text-[10px] font-bold rounded-full flex items-center justify-center shrink-0">
                      {unread}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat area */}
      {active ? (
        <div className="flex-1 flex flex-col min-w-0">
          {/* Chat header */}
          <div className="px-5 py-3.5 border-b border-border bg-brand-dark2 flex items-center gap-3">
            <button onClick={() => setActive(null)} className="sm:hidden text-muted hover:text-[#E6EDF3]">←</button>
            <div className="w-9 h-9 bg-brand-red rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0">
              {otherParticipant(active)?.profile?.company?.[0] || 'S'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-[#E6EDF3] text-sm">
                {otherParticipant(active)?.profile?.company || 'Supplier'}
              </p>
              {active.relatedProduct && (
                <p className="text-xs text-brand-gold truncate">
                  Re: {active.relatedProduct?.title?.en}
                </p>
              )}
            </div>
            <button className="text-muted hover:text-[#E6EDF3] transition-colors"><MoreVertical size={16}/></button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 space-y-3">
            {msgs.map((msg, i) => {
              const isMe = msg.sender?._id === user?._id || msg.sender === user?._id;
              return (
                <div key={msg._id || i} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  {!isMe && (
                    <div className="w-7 h-7 bg-brand-red rounded-full flex items-center justify-center text-white text-xs font-bold mr-2 shrink-0 mt-0.5">
                      {otherParticipant(active)?.profile?.company?.[0] || 'S'}
                    </div>
                  )}
                  <div className={`max-w-[70%] ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                    <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                      isMe
                        ? 'bg-brand-red text-white rounded-tr-sm'
                        : 'bg-brand-dark3 text-[#E6EDF3] rounded-tl-sm border border-border'
                    }`}>
                      {msg.content}
                    </div>
                    <span className="text-[10px] text-muted mt-1 px-1">
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })}
                    </span>
                  </div>
                </div>
              );
            })}
            <div ref={bottomRef}/>
          </div>

          {/* Input */}
          <form onSubmit={sendMsg} className="px-5 py-4 border-t border-border bg-brand-dark2 flex gap-3">
            <button type="button" className="text-muted hover:text-brand-gold transition-colors shrink-0">
              <Paperclip size={18}/>
            </button>
            <input value={input} onChange={e => setInput(e.target.value)}
              placeholder="Type a message…"
              className="input flex-1 py-2.5 text-sm"/>
            <button type="submit" disabled={!input.trim() || sending}
              className="btn-primary px-4 flex items-center gap-2 shrink-0 disabled:opacity-50">
              <Send size={15}/>
            </button>
          </form>
        </div>
      ) : (
        <div className="hidden sm:flex flex-1 items-center justify-center flex-col text-center p-8">
          <MessageSquare size={56} className="text-muted mb-4 opacity-30"/>
          <p className="text-[#E6EDF3] font-semibold mb-1">Select a conversation</p>
          <p className="text-sm text-muted">Choose from your message list to start chatting</p>
        </div>
      )}
    </div>
  );
}

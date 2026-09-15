import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  Send,
  Check,
  CheckCheck,
  Clock,
  AlertCircle,
  Search,
  User,
  Phone,
  RefreshCw,
  Sparkles,
  ShieldCheck,
  ArrowLeft,
  Loader2,
} from 'lucide-react';
import { metaAPI, leadsAPI } from '../../api';

export default function WhatsAppInboxPage() {
  const [conversations, setConversations] = useState([]);
  const [activeLead, setActiveLead] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [statusFilter, setStatusFilter] = useState('ALL');

  const chatContainerRef = useRef(null);

  const fetchConversations = async () => {
    try {
      setLoading(true);
      const res = await metaAPI.getWhatsAppConversations();
      const list = res.data?.data || res.data || [];
      setConversations(list);
      if (list.length > 0 && !activeLead) {
        setActiveLead(list[0]);
      } else if (activeLead) {
        const updated = list.find((c) => c._id === activeLead._id || c.leadId === activeLead.leadId);
        if (updated) setActiveLead(updated);
      }
    } catch (err) {
      console.warn('Failed to load WhatsApp conversations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();
    const timer = setInterval(fetchConversations, 15000); // 15s polling for new incoming messages
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [activeLead?.messages]);

  const handleSendMessage = async (e) => {
    e?.preventDefault();
    if (!messageText.trim() || !activeLead || sending) return;

    const phone = activeLead.whatsapp || activeLead.phone;
    if (!phone) {
      setErrorMsg('This lead has no valid WhatsApp phone number.');
      return;
    }

    const textToSend = messageText.trim();
    setMessageText('');
    setSending(true);
    setErrorMsg(null);

    // Optimistic message creation
    const tempMsg = {
      _id: `temp_${Date.now()}`,
      direction: 'outgoing',
      senderType: 'agent',
      message: textToSend,
      status: 'sending',
      createdAt: new Date().toISOString(),
    };

    setActiveLead((prev) => ({
      ...prev,
      messages: [...(prev?.messages || []), tempMsg],
    }));

    try {
      const res = await metaAPI.sendWhatsAppMessage({
        phone,
        message: textToSend,
        leadId: activeLead.leadId || activeLead._id,
      });

      if (res.data?.success) {
        fetchConversations();
      } else {
        setErrorMsg(res.data?.message || 'Failed to deliver message via WhatsApp Cloud API');
        // Mark message as failed in UI
        setActiveLead((prev) => ({
          ...prev,
          messages: prev.messages.map((m) =>
            m._id === tempMsg._id ? { ...m, status: 'failed' } : m
          ),
        }));
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Send request failed');
      setActiveLead((prev) => ({
        ...prev,
        messages: prev.messages.map((m) =>
          m._id === tempMsg._id ? { ...m, status: 'failed' } : m
        ),
      }));
    } finally {
      setSending(false);
    }
  };

  const filteredConversations = conversations.filter((c) => {
    const q = searchQuery.toLowerCase();
    const matchName = c.name?.toLowerCase().includes(q);
    const matchPhone = c.phone?.includes(q) || c.whatsapp?.includes(q);
    const matchLeadId = c.leadId?.toLowerCase().includes(q);
    return matchName || matchPhone || matchLeadId;
  });

  return (
    <div className="h-[calc(100vh-5rem)] flex flex-col space-y-4 font-sans">
      {/* Page Header */}
      <div className="flex items-center justify-between px-2">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono mb-1">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span>META WHATSAPP CLOUD API TWO-WAY MESSAGING</span>
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-100 font-mono">
            WhatsApp Live Inbox
          </h1>
        </div>

        <button
          onClick={fetchConversations}
          disabled={loading}
          className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10 text-xs font-mono flex items-center space-x-2 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-emerald-400' : ''}`} />
          <span>Refresh Chats</span>
        </button>
      </div>

      {/* Main 2-Column Chat Layout */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 bg-slate-900/80 border border-white/10 rounded-3xl backdrop-blur-xl overflow-hidden shadow-2xl">
        {/* Left Column: Conversations List (4 Cols) */}
        <div className="lg:col-span-4 border-r border-white/10 flex flex-col h-full bg-slate-950/60">
          {/* Search Box */}
          <div className="p-3.5 border-b border-white/10 space-y-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, phone, or Lead ID..."
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs font-mono text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Conversations Thread List */}
          <div className="flex-1 overflow-y-auto divide-y divide-white/5">
            {loading && conversations.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 font-mono space-y-2">
                <Loader2 className="w-6 h-6 animate-spin mx-auto text-emerald-400" />
                <span>Loading WhatsApp Inbox...</span>
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 font-mono space-y-2">
                <MessageSquare className="w-8 h-8 mx-auto text-slate-600" />
                <span>No WhatsApp conversations found.</span>
              </div>
            ) : (
              filteredConversations.map((c) => {
                const isActive = activeLead?._id === c._id || activeLead?.leadId === c.leadId;
                const lastMsg = c.messages?.[c.messages.length - 1];
                return (
                  <div
                    key={c._id}
                    onClick={() => setActiveLead(c)}
                    className={`p-3.5 cursor-pointer transition-all flex items-start space-x-3 ${
                      isActive
                        ? 'bg-gradient-to-r from-emerald-500/10 to-transparent border-l-4 border-emerald-400'
                        : 'hover:bg-slate-900/60'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 p-[1px] shrink-0">
                      <div className="w-full h-full bg-slate-950 rounded-[15px] flex items-center justify-center font-bold text-xs text-emerald-400 font-mono">
                        {c.name ? c.name.charAt(0).toUpperCase() : 'W'}
                      </div>
                    </div>

                    <div className="flex-1 min-w-0 font-mono">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-xs font-bold text-slate-100 truncate">{c.name}</span>
                        <span className="text-[10px] text-slate-500">
                          {lastMsg ? new Date(lastMsg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-slate-400 truncate">
                          {c.phone || c.whatsapp}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-slate-800 text-[9px] text-emerald-400 font-semibold border border-white/5">
                          {c.leadId}
                        </span>
                      </div>
                      {lastMsg && (
                        <p className="text-[11px] text-slate-400 truncate mt-1">
                          {lastMsg.direction === 'outgoing' ? 'You: ' : ''}{lastMsg.message}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Chat Thread & Composer (8 Cols) */}
        <div className="lg:col-span-8 flex flex-col h-full bg-slate-950/90">
          {activeLead ? (
            <>
              {/* Active Conversation Header */}
              <div className="p-4 border-b border-white/10 flex items-center justify-between bg-slate-900/40">
                <div className="flex items-center space-x-3 font-mono">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 p-[1px]">
                    <div className="w-full h-full bg-slate-950 rounded-[15px] flex items-center justify-center font-bold text-sm text-emerald-400">
                      {activeLead.name ? activeLead.name.charAt(0).toUpperCase() : 'W'}
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h2 className="text-sm font-bold text-slate-100">{activeLead.name}</h2>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] border border-emerald-500/20">
                        {activeLead.leadId}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 flex items-center space-x-2">
                      <Phone className="w-3 h-3 text-emerald-400" />
                      <span>{activeLead.whatsapp || activeLead.phone}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2 font-mono text-xs">
                  <span className="px-3 py-1 rounded-full bg-slate-900 border border-white/10 text-slate-300">
                    Status: <span className="text-emerald-400 font-bold uppercase">{activeLead.status}</span>
                  </span>
                </div>
              </div>

              {/* Error Banner */}
              {errorMsg && (
                <div className="p-3 bg-rose-500/10 border-b border-rose-500/20 text-rose-400 text-xs font-mono flex items-center justify-between px-4">
                  <div className="flex items-center space-x-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                  <button onClick={() => setErrorMsg(null)} className="text-slate-400 hover:text-slate-200">
                    &times;
                  </button>
                </div>
              )}

              {/* Chat Messages Timeline Container */}
              <div
                ref={chatContainerRef}
                className="flex-1 p-4 md:p-6 overflow-y-auto space-y-4 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px]"
              >
                {!activeLead.messages || activeLead.messages.length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-500 font-mono space-y-2">
                    <MessageSquare className="w-8 h-8 mx-auto text-slate-600" />
                    <span>No messages yet. Send a WhatsApp reply below to start two-way conversation!</span>
                  </div>
                ) : (
                  activeLead.messages.map((m, idx) => {
                    const isOutgoing = m.direction === 'outgoing' || m.senderType === 'agent';
                    return (
                      <div
                        key={m._id || idx}
                        className={`flex flex-col ${isOutgoing ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[75%] p-3.5 rounded-2xl text-xs font-mono space-y-1 shadow-lg ${
                            isOutgoing
                              ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-br-none'
                              : 'bg-slate-900 border border-white/10 text-slate-200 rounded-bl-none'
                          }`}
                        >
                          <p className="whitespace-pre-wrap leading-relaxed">{m.message}</p>
                          <div
                            className={`flex items-center justify-end space-x-1.5 text-[10px] ${
                              isOutgoing ? 'text-emerald-100/80' : 'text-slate-500'
                            }`}
                          >
                            <span>
                              {m.createdAt ? new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                            </span>
                            {isOutgoing && (
                              <span>
                                {m.status === 'sending' ? (
                                  <Clock className="w-3 h-3 text-amber-300 animate-spin inline" />
                                ) : m.status === 'read' ? (
                                  <CheckCheck className="w-3.5 h-3.5 text-cyan-300 inline" />
                                ) : m.status === 'delivered' ? (
                                  <CheckCheck className="w-3.5 h-3.5 text-slate-300 inline" />
                                ) : m.status === 'failed' ? (
                                  <span className="text-rose-300 font-bold">FAILED</span>
                                ) : (
                                  <Check className="w-3.5 h-3.5 text-emerald-200 inline" />
                                )}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Message Composer Footer */}
              <div className="p-4 border-t border-white/10 bg-slate-900/60">
                <form onSubmit={handleSendMessage} className="flex items-center space-x-3">
                  <input
                    type="text"
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder="Type WhatsApp reply message..."
                    disabled={sending}
                    className="flex-1 px-4 py-3 rounded-2xl bg-slate-950 border border-white/10 text-xs font-mono text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 disabled:opacity-50"
                  />
                  <button
                    type="submit"
                    disabled={sending || !messageText.trim()}
                    className="px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-500 hover:from-emerald-500 hover:to-cyan-400 text-white text-xs font-bold font-mono flex items-center space-x-2 shadow-lg shadow-emerald-500/20 transition-all disabled:opacity-50 shrink-0"
                  >
                    {sending ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Send Reply</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center p-8 text-center text-xs text-slate-500 font-mono space-y-2">
              <MessageSquare className="w-10 h-10 mx-auto text-slate-600" />
              <span>Select a WhatsApp conversation from the left to start replying!</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

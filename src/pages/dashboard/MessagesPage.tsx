import React, { useState, useEffect, useRef, useCallback } from 'react';
import { MessageCircle, Send, Search, ChevronLeft, Loader2, Store } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { getMyConversations, getMessages, sendMessage, markMessagesRead } from '@/lib/api';
import type { ChatConversation, ChatMessage, Profile } from '@/types/types';
import { supabase } from '@/db/supabase';
import { toast } from 'sonner';

export default function MessagesPage() {
  const { profile } = useAuth();
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [activeConv, setActiveConv] = useState<ChatConversation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [search, setSearch] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load conversations
  useEffect(() => {
    getMyConversations().then(c => { setConversations(c); setLoadingConvs(false); });
  }, []);

  // Load messages when conversation changes
  useEffect(() => {
    if (!activeConv) return;
    setLoadingMsgs(true);
    getMessages(activeConv.id).then(m => {
      setMessages(m);
      setLoadingMsgs(false);
      markMessagesRead(activeConv.id);
      // Update unread count locally
      setConversations(prev => prev.map(c =>
        c.id === activeConv.id ? { ...c, buyer_unread: 0, seller_unread: 0 } : c
      ));
    });
  }, [activeConv?.id]);

  // Scroll to bottom when messages load
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Realtime subscription for new messages
  useEffect(() => {
    if (!activeConv) return;
    const channel = supabase
      .channel(`messages:${activeConv.id}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'chat_messages',
        filter: `conversation_id=eq.${activeConv.id}`,
      }, async (payload) => {
        const newMsg = payload.new as ChatMessage;
        // Enrich with sender profile — cast to Profile to satisfy type
        const { data: senderData } = await supabase.from('profiles').select('*').eq('id', newMsg.sender_id).maybeSingle();
        const enriched: ChatMessage = { ...newMsg, sender: senderData as Profile ?? undefined };
        setMessages(prev => [...prev, enriched]);
        if (newMsg.sender_id !== profile?.id) markMessagesRead(activeConv.id);
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [activeConv?.id, profile?.id]);

  async function handleSend() {
    if (!text.trim() || !activeConv) return;
    setSending(true);
    const msg = await sendMessage(activeConv.id, text.trim());
    if (msg) {
      const optimistic: ChatMessage = {
        ...msg,
        sender: profile ?? undefined,
      };
      setMessages(prev => [...prev, optimistic]);
      setConversations(prev => prev.map(c => c.id === activeConv.id ? { ...c, last_message: text.trim(), last_message_at: new Date().toISOString() } : c));
      setText('');
      inputRef.current?.focus();
    } else {
      toast.error('Failed to send message');
    }
    setSending(false);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  }

  const filteredConvs = conversations.filter(c => {
    if (!search) return true;
    const name = (c.shop?.name ?? '') + (c.buyer?.full_name ?? '');
    return name.toLowerCase().includes(search.toLowerCase());
  });

  // Determine display name for the conversation from the current user's perspective
  function convName(c: ChatConversation) {
    if (profile?.id === c.buyer_id) return c.shop?.name ?? 'Shop';
    return c.buyer?.full_name ?? 'Customer';
  }
  function convAvatar(c: ChatConversation) {
    if (profile?.id === c.buyer_id) return c.shop?.logo_url ?? '';
    return c.buyer?.avatar_url ?? '';
  }
  function convUnread(c: ChatConversation) {
    if (profile?.id === c.buyer_id) return c.buyer_unread;
    return c.seller_unread;
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Messages</h2>

      <div className="grid md:grid-cols-[280px_1fr] gap-0 rounded-xl border border-border overflow-hidden bg-card" style={{ minHeight: 520 }}>
        {/* Conversation list — hidden on mobile when conv active */}
        <div className={`border-r border-border flex flex-col ${activeConv ? 'hidden md:flex' : 'flex'}`}>
          <div className="p-3 border-b border-border">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input className="pl-8 h-8 text-sm" placeholder="Search messages..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {loadingConvs ? (
              <div className="p-3 space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton className="w-10 h-10 rounded-full shrink-0" />
                    <div className="flex-1"><Skeleton className="h-3.5 w-32 mb-1.5" /><Skeleton className="h-3 w-full" /></div>
                  </div>
                ))}
              </div>
            ) : filteredConvs.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-muted-foreground p-4 text-center">
                <MessageCircle className="w-8 h-8 mb-2 opacity-30" />
                <p className="text-sm">{conversations.length === 0 ? 'No messages yet. Start a conversation from any shop page.' : 'No results.'}</p>
              </div>
            ) : (
              filteredConvs.map(conv => {
                const unread = convUnread(conv);
                const isActive = activeConv?.id === conv.id;
                return (
                  <button
                    key={conv.id}
                    onClick={() => setActiveConv(conv)}
                    className={`w-full flex items-start gap-3 px-3 py-3 text-left hover:bg-muted/60 transition-colors border-b border-border/50 ${isActive ? 'bg-primary/5' : ''}`}
                  >
                    <Avatar className="w-10 h-10 shrink-0">
                      <AvatarImage src={convAvatar(conv)} />
                      <AvatarFallback className="bg-primary/10 text-primary text-sm font-semibold">
                        {convName(conv)[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <p className={`text-sm font-medium truncate ${unread > 0 ? 'text-foreground' : 'text-muted-foreground'}`}>
                          {convName(conv)}
                        </p>
                        <span className="text-[10px] text-muted-foreground shrink-0">
                          {conv.last_message_at ? new Date(conv.last_message_at).toLocaleDateString() : ''}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-1 mt-0.5">
                        <p className="text-xs text-muted-foreground truncate">{conv.last_message ?? 'Start a conversation…'}</p>
                        {unread > 0 && (
                          <Badge className="bg-primary text-primary-foreground text-[10px] h-4 min-w-4 px-1 shrink-0">{unread}</Badge>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Chat thread */}
        {!activeConv ? (
          <div className="hidden md:flex flex-col items-center justify-center text-muted-foreground">
            <MessageCircle className="w-12 h-12 mb-3 opacity-20" />
            <p className="text-sm">Select a conversation to start chatting</p>
          </div>
        ) : (
          <div className="flex flex-col h-full" style={{ minHeight: 520 }}>
            {/* Thread header */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-border shrink-0">
              <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setActiveConv(null)}>
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <Avatar className="w-9 h-9 shrink-0">
                <AvatarImage src={convAvatar(activeConv)} />
                <AvatarFallback className="bg-primary/10 text-primary text-sm font-semibold">
                  {convName(activeConv)[0]}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm truncate">{convName(activeConv)}</p>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Store className="w-3 h-3" />
                  {activeConv.shop?.name ?? 'ShopNet Zambia'}
                </p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
              {loadingMsgs ? (
                <div className="space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className={`flex ${i % 2 === 0 ? 'justify-start' : 'justify-end'}`}>
                      <Skeleton className={`h-10 rounded-2xl ${i % 2 === 0 ? 'w-48' : 'w-36'}`} />
                    </div>
                  ))}
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-12">
                  <MessageCircle className="w-8 h-8 mb-2 opacity-20" />
                  <p className="text-sm">No messages yet. Say hello!</p>
                </div>
              ) : (
                messages.map(msg => {
                  const isMine = msg.sender_id === profile?.id;
                  return (
                    <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'} gap-2`}>
                      {!isMine && (
                        <Avatar className="w-7 h-7 shrink-0 mt-auto">
                          <AvatarImage src={msg.sender?.avatar_url ?? ''} />
                          <AvatarFallback className="bg-muted text-xs">{msg.sender?.full_name?.[0] ?? '?'}</AvatarFallback>
                        </Avatar>
                      )}
                      <div className={`max-w-[70%] ${isMine ? 'items-end' : 'items-start'} flex flex-col gap-0.5`}>
                        <div className={`px-3 py-2 rounded-2xl text-sm ${
                          isMine
                            ? 'bg-primary text-primary-foreground rounded-br-sm'
                            : 'bg-muted text-foreground rounded-bl-sm'
                        }`}>
                          {msg.body}
                        </div>
                        <span className="text-[10px] text-muted-foreground px-1">
                          {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="flex items-center gap-2 px-4 py-3 border-t border-border shrink-0">
              <Input
                ref={inputRef}
                className="flex-1"
                placeholder="Type a message..."
                value={text}
                onChange={e => setText(e.target.value)}
                onKeyDown={handleKeyDown}
              />
              <Button
                onClick={handleSend}
                disabled={sending || !text.trim()}
                className="bg-primary text-primary-foreground hover:bg-primary/90 shrink-0"
                size="icon"
              >
                {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

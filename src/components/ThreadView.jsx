import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Sparkles,
  Send,
  Maximize2,
  Minimize2,
  Loader2,
  Bot,
} from 'lucide-react';
import { useContactThreads, useThread, useSuggestReply, useSendReply } from '../hooks/useApi';
import './ThreadView.css';

export default function ThreadView({ contact, onBack, onFocusMode, isFocusMode }) {
  const [selectedThreadId, setSelectedThreadId] = useState(null);
  const email = contact?.email;

  const { data: threadsData, isLoading: threadsLoading } = useContactThreads(email);
  const { data: threadData, isLoading: threadLoading } = useThread(email, selectedThreadId);
  const suggestReply = useSuggestReply(email);
  const sendReply = useSendReply(email);

  const [replyText, setReplyText] = useState('');
  const [sent, setSent] = useState(false);
  const messagesEndRef = useRef(null);

  const threads = Array.isArray(threadsData) ? threadsData : (threadsData?.threads || []);
  const messages = threadData?.messages || threadData?.emails || [];
  const threadSummary = threadData?.summary || threadData?.ai_summary;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSuggest = () => {
    suggestReply.mutate(undefined, {
      onSuccess: (data) => {
        setReplyText(data?.reply || data?.suggested_reply || '');
      },
    });
  };

  const handleSend = () => {
    if (!replyText.trim()) return;
    sendReply.mutate(
      { reply: replyText, thread_id: selectedThreadId },
      {
        onSuccess: () => {
          setSent(true);
          setReplyText('');
          setTimeout(() => setSent(false), 3000);
        },
      }
    );
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleSend();
    }
  };

  if (!contact) return null;

  return (
    <div className={`thread-view ${isFocusMode ? 'thread-view--focus' : ''}`}>
      {/* Header */}
      <div className="thread-view__header">
        <button className="btn btn--ghost btn--sm" onClick={onBack}>
          <ArrowLeft size={14} />
          Back
        </button>
        <div className="thread-view__header-info">
          <span className="thread-view__contact-name">{contact.name || contact.email}</span>
          <span className="thread-view__contact-email">{contact.email}</span>
        </div>
        <button className="btn btn--ghost btn--sm" onClick={onFocusMode}>
          {isFocusMode ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
        </button>
      </div>

      <div className="thread-view__content">
        {/* Thread list sidebar (hidden in focus mode) */}
        {!isFocusMode && (
          <div className="thread-view__threads">
            <div className="thread-view__threads-title">Threads</div>
            {threadsLoading ? (
              <div className="thread-view__loading"><Loader2 size={16} className="spin" /></div>
            ) : threads.length === 0 ? (
              <p className="thread-view__empty-text">No threads found.</p>
            ) : (
              threads.map((t) => (
                <button
                  key={t.id || t.thread_id}
                  className={`thread-view__thread-btn ${(t.id || t.thread_id) === selectedThreadId ? 'thread-view__thread-btn--active' : ''}`}
                  onClick={() => setSelectedThreadId(t.id || t.thread_id)}
                >
                  <span className="thread-view__thread-subject">{t.subject || t.topic || 'No subject'}</span>
                  <span className="thread-view__thread-date">{t.date || t.last_date || ''}</span>
                </button>
              ))
            )}
          </div>
        )}

        {/* Messages */}
        <div className="thread-view__messages-panel">
          {selectedThreadId ? (
            <>
              {/* AI Summary */}
              {threadSummary && (
                <motion.div
                  className="thread-view__ai-summary"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Sparkles size={14} />
                  <div>
                    <strong>What matters here</strong>
                    <p>{threadSummary}</p>
                  </div>
                </motion.div>
              )}

              {/* Messages */}
              <div className="thread-view__messages">
                {threadLoading ? (
                  <div className="thread-view__loading"><Loader2 size={16} className="spin" /></div>
                ) : messages.length === 0 ? (
                  <p className="thread-view__empty-text">No messages in this thread.</p>
                ) : (
                  <AnimatePresence>
                    {messages.map((msg, i) => (
                      <motion.div
                        key={msg.id || i}
                        className={`thread-view__msg ${msg.from === 'me' || msg.is_sent ? 'thread-view__msg--sent' : 'thread-view__msg--received'}`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                      >
                        <div className="thread-view__msg-header">
                          <span className="thread-view__msg-sender">{msg.from || msg.sender || 'Unknown'}</span>
                          <span className="thread-view__msg-date">{msg.date || ''}</span>
                        </div>
                        <div className="thread-view__msg-body">
                          {msg.body || msg.content || msg.snippet || ''}
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Reply Area */}
              <div className="thread-view__reply">
                <div className="thread-view__reply-actions-top">
                  <button
                    className="btn btn--secondary btn--sm"
                    onClick={handleSuggest}
                    disabled={suggestReply.isPending}
                  >
                    {suggestReply.isPending ? <Loader2 size={12} className="spin" /> : <Bot size={12} />}
                    {suggestReply.isPending ? 'Thinking…' : 'AI Suggest'}
                  </button>
                </div>
                <textarea
                  className="thread-view__reply-input"
                  placeholder="Write a reply… (Cmd+Enter to send)"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  onKeyDown={handleKeyDown}
                  rows={3}
                />
                <div className="thread-view__reply-bottom">
                  {sent && <span className="thread-view__sent-indicator">✓ Sent</span>}
                  <button
                    className="btn btn--primary btn--sm"
                    onClick={handleSend}
                    disabled={sendReply.isPending || !replyText.trim()}
                  >
                    {sendReply.isPending ? <Loader2 size={12} className="spin" /> : <Send size={12} />}
                    {sendReply.isPending ? 'Sending…' : 'Send'}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="thread-view__no-thread">
              <Sparkles size={24} />
              <p>Select a thread to view the conversation</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

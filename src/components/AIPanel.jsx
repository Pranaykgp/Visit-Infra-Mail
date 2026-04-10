import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain,
  Sparkles,
  AlertCircle,
  ArrowRight,
  Send,
  Loader2,
  ChevronRight,
  Copy,
  Check,
} from 'lucide-react';
import { useSuggestReply, useSendReply, useAnalyze } from '../hooks/useApi';
import './AIPanel.css';

export default function AIPanel({ contact, thread, onClose }) {
  const [suggestedReply, setSuggestedReply] = useState(null);
  const [editedReply, setEditedReply] = useState('');
  const [copied, setCopied] = useState(false);
  const [sent, setSent] = useState(false);

  const email = contact?.email;
  const analyze = useAnalyze(email);
  const suggest = useSuggestReply(email);
  const send = useSendReply(email);

  const handleAnalyze = () => {
    analyze.mutate(undefined, {
      onSuccess: () => {},
    });
  };

  const handleSuggestReply = () => {
    suggest.mutate(undefined, {
      onSuccess: (data) => {
        setSuggestedReply(data);
        setEditedReply(data?.reply || data?.suggested_reply || '');
      },
    });
  };

  const handleSend = () => {
    if (!editedReply.trim()) return;
    send.mutate(
      { reply: editedReply, thread_id: thread?.id },
      {
        onSuccess: () => {
          setSent(true);
          setTimeout(() => setSent(false), 3000);
          setSuggestedReply(null);
          setEditedReply('');
        },
      }
    );
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(editedReply);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!contact) {
    return (
      <div className="ai-panel ai-panel--empty">
        <div className="ai-panel__empty-state">
          <Brain size={32} />
          <p>Select a conversation to see AI insights</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className="ai-panel"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="ai-panel__header">
        <div className="ai-panel__header-icon">
          <Brain size={16} />
        </div>
        <span>AI Brain</span>
        <span className="badge badge--accent">Live</span>
      </div>

      {/* Contact Summary */}
      <div className="ai-panel__section">
        <h4 className="ai-panel__section-title">
          <Sparkles size={12} />
          About {contact.name || contact.email}
        </h4>
        <div className="ai-panel__summary-card">
          {contact.summary || contact.relationship_summary ? (
            <p>{contact.summary || contact.relationship_summary}</p>
          ) : (
            <p className="ai-panel__muted">No analysis yet. Run AI analysis to get insights.</p>
          )}
        </div>
      </div>

      {/* Risks */}
      {(contact.risks || contact.alerts || thread?.risks) && (
        <div className="ai-panel__section">
          <h4 className="ai-panel__section-title">
            <AlertCircle size={12} />
            Risks & Alerts
          </h4>
          <div className="ai-panel__risks">
            {(contact.risks || contact.alerts || thread?.risks || []).map((risk, i) => (
              <div key={i} className="ai-panel__risk-item">
                <div className="pulse-dot" style={{ background: 'var(--warning)' }} />
                <span>{typeof risk === 'string' ? risk : risk.message || risk.description}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommended Actions */}
      <div className="ai-panel__section">
        <h4 className="ai-panel__section-title">
          <ArrowRight size={12} />
          Recommended Actions
        </h4>
        <div className="ai-panel__actions-list">
          <button
            className="ai-panel__action-btn"
            onClick={handleAnalyze}
            disabled={analyze.isPending}
          >
            {analyze.isPending ? <Loader2 size={14} className="spin" /> : <Brain size={14} />}
            <span>{analyze.isPending ? 'Analyzing…' : 'Analyze contact'}</span>
            <ChevronRight size={12} />
          </button>
          <button
            className="ai-panel__action-btn"
            onClick={handleSuggestReply}
            disabled={suggest.isPending}
          >
            {suggest.isPending ? <Loader2 size={14} className="spin" /> : <Sparkles size={14} />}
            <span>{suggest.isPending ? 'Thinking…' : 'Suggest reply'}</span>
            <ChevronRight size={12} />
          </button>
        </div>
      </div>

      {/* Suggested Reply */}
      <AnimatePresence>
        {suggestedReply && (
          <motion.div
            className="ai-panel__section ai-panel__reply-section"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <h4 className="ai-panel__section-title">
              <Send size={12} />
              Suggested Reply
            </h4>
            <textarea
              className="ai-panel__reply-textarea"
              value={editedReply}
              onChange={(e) => setEditedReply(e.target.value)}
              rows={5}
            />
            <div className="ai-panel__reply-actions">
              <button className="btn btn--ghost btn--sm" onClick={handleCopy}>
                {copied ? <Check size={12} /> : <Copy size={12} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button
                className="btn btn--primary btn--sm"
                onClick={handleSend}
                disabled={send.isPending || !editedReply.trim()}
              >
                {send.isPending ? <Loader2 size={12} className="spin" /> : <Send size={12} />}
                {send.isPending ? 'Sending…' : 'Send Reply'}
              </button>
            </div>
            {sent && (
              <motion.p
                className="ai-panel__sent-msg"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                ✓ Reply sent successfully
              </motion.p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Thread summary if available */}
      {thread && (thread.summary || thread.ai_summary) && (
        <div className="ai-panel__section">
          <h4 className="ai-panel__section-title">
            <Sparkles size={12} />
            Thread Summary
          </h4>
          <p className="ai-panel__thread-summary">
            {thread.summary || thread.ai_summary}
          </p>
        </div>
      )}
    </motion.div>
  );
}

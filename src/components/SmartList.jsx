import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  Bot,
  Clock,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  Search,
} from 'lucide-react';
import { useImportant, usePending, useFailed, useFollowUps } from '../hooks/useApi';
import './SmartList.css';

function getStatusConfig(status) {
  const s = (status || '').toLowerCase();
  if (s.includes('handled') || s.includes('done') || s.includes('complete'))
    return { icon: CheckCircle2, badge: 'success', label: 'Handled' };
  if (s.includes('risk') || s.includes('fail') || s.includes('error'))
    return { icon: AlertCircle, badge: 'danger', label: 'At Risk' };
  if (s.includes('wait') || s.includes('pending'))
    return { icon: Clock, badge: 'warning', label: 'Waiting' };
  return { icon: Bot, badge: 'info', label: status || 'Active' };
}

function ContactRow({ contact, onClick, index }) {
  const cfg = getStatusConfig(contact.status || contact.outcome_status);
  const StatusIcon = cfg.icon;

  return (
    <motion.div
      className="smart-list__row"
      onClick={() => onClick(contact)}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03, duration: 0.3 }}
      whileHover={{ x: 2 }}
    >
      <div className="smart-list__avatar">
        {(contact.name || contact.email || '?')[0].toUpperCase()}
      </div>
      <div className="smart-list__row-content">
        <div className="smart-list__row-top">
          <span className="smart-list__name">{contact.name || contact.email}</span>
          {contact.urgency && (
            <span className={`badge badge--${contact.urgency === 'high' ? 'danger' : contact.urgency === 'medium' ? 'warning' : 'info'}`}>
              {contact.urgency}
            </span>
          )}
        </div>
        <p className="smart-list__snippet">
          {contact.last_subject || contact.subject || contact.summary || contact.email}
        </p>
      </div>
      <div className="smart-list__row-meta">
        <span className={`badge badge--${cfg.badge}`}>
          <StatusIcon size={10} />
          {cfg.label}
        </span>
        {contact.ai_status && (
          <span className="badge badge--accent">
            <Bot size={10} />
            {contact.ai_status}
          </span>
        )}
      </div>
      <ChevronRight size={14} className="smart-list__chevron" />
    </motion.div>
  );
}

export default function SmartList({ type = 'important', onSelectContact }) {
  const [search, setSearch] = useState('');

  const hookMap = {
    important: useImportant,
    pending: usePending,
    failed: useFailed,
    followups: useFollowUps,
  };

  const titleMap = {
    important: 'Needs Attention',
    pending: 'AI Handling',
    failed: 'Failed',
    followups: 'Follow-ups',
  };

  const iconMap = {
    important: AlertTriangle,
    pending: Bot,
    failed: AlertCircle,
    followups: Clock,
  };

  const query = hookMap[type]();
  const Icon = iconMap[type];
  const items = Array.isArray(query.data) ? query.data : (query.data?.contacts || query.data?.items || []);

  const filtered = items.filter((c) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (
      (c.name || '').toLowerCase().includes(s) ||
      (c.email || '').toLowerCase().includes(s) ||
      (c.subject || '').toLowerCase().includes(s)
    );
  });

  return (
    <div className="smart-list">
      <div className="smart-list__header">
        <div className="smart-list__header-title">
          <Icon size={16} />
          <h2>{titleMap[type]}</h2>
          <span className="smart-list__count">{filtered.length}</span>
        </div>
        <div className="smart-list__search">
          <Search size={14} />
          <input
            type="text"
            placeholder="Filter…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="smart-list__body">
        {query.isLoading ? (
          <SmartListSkeleton />
        ) : filtered.length === 0 ? (
          <div className="smart-list__empty">
            <Bot size={28} />
            <p>No items here. Your AI is on top of things.</p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {filtered.map((contact, i) => (
              <ContactRow
                key={contact.email || contact.id || i}
                contact={contact}
                onClick={onSelectContact}
                index={i}
              />
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}

function SmartListSkeleton() {
  return (
    <>
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="skeleton" style={{ height: 64, marginBottom: 4, borderRadius: 8 }} />
      ))}
    </>
  );
}

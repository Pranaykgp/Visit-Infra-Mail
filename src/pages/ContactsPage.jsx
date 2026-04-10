import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  Search,
  ChevronRight,
  Mail,
  Clock,
  BarChart3,
  Brain,
  Loader2,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import { useContacts, useContact, useContactTasks, useAnalyze } from '../hooks/useApi';
import ThreadView from '../components/ThreadView';
import AIPanel from '../components/AIPanel';
import './ContactsPage.css';

export default function ContactsPage() {
  const [search, setSearch] = useState('');
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [viewingThreads, setViewingThreads] = useState(false);
  const [focusMode, setFocusMode] = useState(false);

  const { data: contactsData, isLoading } = useContacts();
  const list = Array.isArray(contactsData) ? contactsData : (contactsData?.contacts || []);

  const filtered = list.filter((c) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (c.name || '').toLowerCase().includes(s) || (c.email || '').toLowerCase().includes(s);
  });

  if (viewingThreads && selectedEmail) {
    const contact = list.find((c) => c.email === selectedEmail) || { email: selectedEmail };
    return (
      <>
        <ThreadView
          contact={contact}
          onBack={() => setViewingThreads(false)}
          onFocusMode={() => setFocusMode(!focusMode)}
          isFocusMode={focusMode}
        />
        {!focusMode && <AIPanel contact={contact} />}
      </>
    );
  }

  if (selectedEmail) {
    return (
      <>
        <ContactDetail
          email={selectedEmail}
          onBack={() => setSelectedEmail(null)}
          onViewThreads={() => setViewingThreads(true)}
          contacts={list}
        />
        <AIPanel contact={list.find((c) => c.email === selectedEmail) || { email: selectedEmail }} />
      </>
    );
  }

  return (
    <>
      <div className="contacts-page">
        <div className="contacts-page__header">
          <div className="contacts-page__header-title">
            <Users size={16} />
            <h2>Contacts</h2>
            <span className="smart-list__count">{filtered.length}</span>
          </div>
          <div className="smart-list__search">
            <Search size={14} />
            <input
              type="text"
              placeholder="Search contacts…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="contacts-page__list">
          {isLoading ? (
            <>
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="skeleton" style={{ height: 64, marginBottom: 4, borderRadius: 8 }} />
              ))}
            </>
          ) : filtered.length === 0 ? (
            <div className="smart-list__empty">
              <Users size={28} />
              <p>No contacts found</p>
            </div>
          ) : (
            <AnimatePresence>
              {filtered.map((contact, i) => (
                <motion.div
                  key={contact.email || i}
                  className="contacts-page__row"
                  onClick={() => setSelectedEmail(contact.email)}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.02 }}
                  whileHover={{ x: 2 }}
                >
                  <div className="smart-list__avatar">
                    {(contact.name || contact.email || '?')[0].toUpperCase()}
                  </div>
                  <div className="contacts-page__row-content">
                    <span className="contacts-page__row-name">{contact.name || contact.email}</span>
                    <span className="contacts-page__row-email">{contact.email}</span>
                  </div>
                  {contact.importance && (
                    <span className={`badge badge--${contact.importance === 'high' ? 'danger' : contact.importance === 'medium' ? 'warning' : 'info'}`}>
                      {contact.importance}
                    </span>
                  )}
                  <ChevronRight size={14} className="smart-list__chevron" />
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>
      <AIPanel contact={null} />
    </>
  );
}

function ContactDetail({ email, onBack, onViewThreads, contacts }) {
  const { data: contact, isLoading } = useContact(email);
  const { data: tasksData } = useContactTasks(email);
  const analyze = useAnalyze(email);
  const basicContact = contacts.find((c) => c.email === email) || {};

  const c = contact || basicContact;
  const tasks = Array.isArray(tasksData) ? tasksData : (tasksData?.tasks || []);

  if (isLoading) {
    return (
      <div className="contact-detail">
        <div className="contact-detail__header">
          <button className="btn btn--ghost btn--sm" onClick={onBack}>
            <ArrowLeft size={14} />
            Back
          </button>
        </div>
        <div style={{ padding: 24 }}>
          <div className="skeleton" style={{ height: 24, width: 200, marginBottom: 12 }} />
          <div className="skeleton" style={{ height: 16, width: 300, marginBottom: 24 }} />
          <div className="skeleton" style={{ height: 120, borderRadius: 12 }} />
        </div>
      </div>
    );
  }

  return (
    <div className="contact-detail">
      <div className="contact-detail__header">
        <button className="btn btn--ghost btn--sm" onClick={onBack}>
          <ArrowLeft size={14} />
          Back
        </button>
        <h2 className="contact-detail__name">{c.name || email}</h2>
        <span className="contact-detail__email">{email}</span>
      </div>

      <div className="contact-detail__body">
        {/* Intelligence cards */}
        <div className="contact-detail__intel">
          <div className="contact-detail__intel-card">
            <div className="contact-detail__intel-icon" style={{ background: 'var(--accent-muted)', color: 'var(--accent)' }}>
              <Sparkles size={14} />
            </div>
            <div>
              <span className="contact-detail__intel-label">Relationship</span>
              <p className="contact-detail__intel-value">
                {c.relationship_summary || c.summary || 'Not analyzed yet'}
              </p>
            </div>
          </div>

          <div className="contact-detail__intel-card">
            <div className="contact-detail__intel-icon" style={{ background: 'var(--info-muted)', color: 'var(--info)' }}>
              <BarChart3 size={14} />
            </div>
            <div>
              <span className="contact-detail__intel-label">Response Pattern</span>
              <p className="contact-detail__intel-value">
                {c.response_pattern || c.avg_response_time || 'Unknown'}
              </p>
            </div>
          </div>

          <div className="contact-detail__intel-card">
            <div className="contact-detail__intel-icon" style={{ background: 'var(--warning-muted)', color: 'var(--warning)' }}>
              <Clock size={14} />
            </div>
            <div>
              <span className="contact-detail__intel-label">Last Interaction</span>
              <p className="contact-detail__intel-value">
                {c.last_interaction || c.last_activity || 'Unknown'}
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="contact-detail__actions">
          <button className="btn btn--secondary" onClick={onViewThreads}>
            <Mail size={14} />
            View Threads
          </button>
          <button
            className="btn btn--primary"
            onClick={() => analyze.mutate()}
            disabled={analyze.isPending}
          >
            {analyze.isPending ? <Loader2 size={14} className="spin" /> : <Brain size={14} />}
            {analyze.isPending ? 'Analyzing…' : 'Run AI Analysis'}
          </button>
        </div>

        {/* Tasks */}
        {tasks.length > 0 && (
          <div className="contact-detail__section">
            <h3 className="contact-detail__section-title">Tasks</h3>
            <div className="contact-detail__tasks">
              {tasks.map((task, i) => (
                <div key={i} className="contact-detail__task-item">
                  <div className={`pulse-dot`} style={{
                    background: task.status === 'done' ? 'var(--success)' :
                      task.status === 'failed' ? 'var(--danger)' : 'var(--info)'
                  }} />
                  <span>{task.title || task.description || JSON.stringify(task)}</span>
                  {task.status && <span className={`badge badge--${task.status === 'done' ? 'success' : task.status === 'failed' ? 'danger' : 'info'}`}>{task.status}</span>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

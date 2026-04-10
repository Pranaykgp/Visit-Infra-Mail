import { motion } from 'framer-motion';
import {
  Bot,
  AlertTriangle,
  Clock,
  TrendingUp,
  Zap,
  ArrowUpRight,
  Shield,
} from 'lucide-react';
import { useDashboard, useRunPipeline } from '../hooks/useApi';
import { Link } from 'react-router-dom';
import './Dashboard.css';

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function Dashboard() {
  const { data, isLoading, error } = useDashboard();
  const runPipeline = useRunPipeline();

  if (isLoading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} />;

  const stats = data || {};

  const cards = [
    {
      label: 'AI Handled Today',
      value: stats.ai_handled_today ?? stats.handled ?? 0,
      icon: Bot,
      color: 'var(--success)',
      bg: 'var(--success-muted)',
      link: '/ai-handling',
    },
    {
      label: 'Needs Attention',
      value: stats.needs_attention ?? stats.important ?? 0,
      icon: AlertTriangle,
      color: 'var(--warning)',
      bg: 'var(--warning-muted)',
      link: '/attention',
    },
    {
      label: 'Pending Decisions',
      value: stats.pending_decisions ?? stats.pending ?? 0,
      icon: Clock,
      color: 'var(--info)',
      bg: 'var(--info-muted)',
      link: '/attention',
    },
    {
      label: 'Follow-ups Due',
      value: stats.followups_due ?? stats.followups ?? 0,
      icon: TrendingUp,
      color: 'var(--accent)',
      bg: 'var(--accent-muted)',
      link: '/followups',
    },
  ];

  return (
    <div className="dashboard">
      <div className="dashboard__header">
        <div>
          <h1 className="dashboard__title">Good afternoon</h1>
          <p className="dashboard__subtitle">
            Your AI has been working. Here's your inbox status.
          </p>
        </div>
        <button
          className="btn btn--primary btn--lg dashboard__run-btn"
          onClick={() => runPipeline.mutate()}
          disabled={runPipeline.isPending}
        >
          <Zap size={16} />
          {runPipeline.isPending ? 'Processing…' : 'Run AI Pipeline'}
        </button>
      </div>

      <motion.div
        className="dashboard__cards"
        variants={container}
        initial="hidden"
        animate="show"
      >
        {cards.map((card) => (
          <motion.div key={card.label} variants={item}>
            <Link to={card.link} className="dashboard__card">
              <div className="dashboard__card-icon" style={{ background: card.bg, color: card.color }}>
                <card.icon size={18} />
              </div>
              <div className="dashboard__card-content">
                <span className="dashboard__card-value">{card.value}</span>
                <span className="dashboard__card-label">{card.label}</span>
              </div>
              <ArrowUpRight size={14} className="dashboard__card-arrow" />
            </Link>
          </motion.div>
        ))}
      </motion.div>

      {/* AI Activity Feed */}
      <div className="dashboard__section">
        <h2 className="dashboard__section-title">
          <Shield size={14} />
          AI Activity
        </h2>
        {stats.recent_activity?.length > 0 ? (
          <motion.div
            className="dashboard__activity"
            variants={container}
            initial="hidden"
            animate="show"
          >
            {stats.recent_activity.map((act, i) => (
              <motion.div key={i} className="dashboard__activity-item" variants={item}>
                <div className="pulse-dot" style={{
                  background: act.type === 'handled' ? 'var(--success)' :
                    act.type === 'risk' ? 'var(--danger)' : 'var(--info)'
                }} />
                <span>{act.message || act.description || JSON.stringify(act)}</span>
                {act.time && <span className="dashboard__activity-time">{act.time}</span>}
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div className="dashboard__empty-activity">
            <p>Run the AI Pipeline to see activity here.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="dashboard">
      <div className="dashboard__header">
        <div>
          <div className="skeleton" style={{ width: 200, height: 28, marginBottom: 8 }} />
          <div className="skeleton" style={{ width: 300, height: 16 }} />
        </div>
      </div>
      <div className="dashboard__cards">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="skeleton" style={{ height: 100, borderRadius: 12 }} />
        ))}
      </div>
    </div>
  );
}

function DashboardError({ error }) {
  return (
    <div className="dashboard dashboard__error">
      <AlertTriangle size={24} />
      <p>Failed to load dashboard: {error.message}</p>
    </div>
  );
}

import React from 'react';
import { AlertTriangle, CalendarClock, CircleDashed, Sparkles, Target, TrendingUp, PhoneCall, MessageSquareText, Building2, ArrowRight } from 'lucide-react';

const OUTREACH_TEMPLATES = [
  {
    title: 'Site Visit Confirmation',
    channel: 'WhatsApp',
    copy: 'Hi {name}, your site visit for {property} is lined up for {date}. Reply with your preferred time slot and I will lock it in.'
  },
  {
    title: 'Budget Re-engagement',
    channel: 'Call Script',
    copy: 'Lead with current inventory in the same budget band, then offer one upgrade option that feels aspirational but still reachable.'
  },
  {
    title: 'Cold Lead Revival',
    channel: 'Email',
    copy: 'We just opened a new unit mix matching your earlier search for {property}. If timing is better now, I can share pricing and floor plans today.'
  }
];

const CAMPAIGN_CONTENT = [
  {
    title: 'Weekend Open House Push',
    summary: 'Target warm leads who have not booked a visit yet. Position limited viewing slots and family-friendly amenities.',
    tag: 'High intent'
  },
  {
    title: 'Investor Snapshot',
    summary: 'Use for negotiation-stage leads. Highlight rental yield, nearby infrastructure, and recent absorption in the micro-market.',
    tag: 'Closing support'
  },
  {
    title: 'First-Time Buyer Story',
    summary: 'Use as nurture content for new and contacted leads. Keep the message educational and reduce financing hesitation.',
    tag: 'Nurture'
  }
];

const formatDate = (value) => {
  if (!value) return 'No follow-up set';
  return new Date(value).toLocaleDateString();
};

const isSameDay = (a, b) => a.toDateString() === b.toDateString();

const LeadQueueCard = ({ title, icon, toneClass, leads, emptyMessage, primaryAction }) => (
  <section className={`action-panel ${toneClass}`}>
    <div className="action-panel-head">
      <div className="action-panel-title">
        {icon}
        <h2>{title}</h2>
      </div>
      <span className="action-pill">{leads.length}</span>
    </div>

    {leads.length === 0 ? (
      <p className="action-empty">{emptyMessage}</p>
    ) : (
      <div className="queue-list">
        {leads.map((lead) => (
          <article key={lead._id} className="queue-card">
            <div className="queue-card-top">
              <div>
                <h3>{lead.name}</h3>
                <p>{lead.propertyInterest}</p>
              </div>
              <span className={`priority-chip ${lead.priority.toLowerCase()}`}>{lead.priority}</span>
            </div>

            <div className="queue-meta">
              <span>{lead.status}</span>
              <span>{lead.leadSource}</span>
              <span>{formatDate(lead.followUpDate)}</span>
            </div>

            <div className="queue-actions">
              <button type="button" className="btn btn-primary" onClick={() => primaryAction(lead)}>
                {lead.status === 'Site Visit' ? 'Advance Deal' : lead.status === 'New' ? 'Mark Contacted' : 'Move Forward'}
              </button>
            </div>
          </article>
        ))}
      </div>
    )}
  </section>
);

const ActionCenter = ({ leads, onUpdateStatus, onEdit, onAddLead }) => {
  const today = new Date();
  const actionableLeads = leads.filter((lead) => lead.followUpDate);

  const overdueLeads = actionableLeads.filter((lead) => new Date(lead.followUpDate) < new Date(today.toDateString()) && lead.status !== 'Closed' && lead.status !== 'Lost');
  const todayLeads = actionableLeads.filter((lead) => isSameDay(new Date(lead.followUpDate), today) && lead.status !== 'Closed' && lead.status !== 'Lost');
  const upcomingLeads = actionableLeads.filter((lead) => new Date(lead.followUpDate) > today && lead.status !== 'Closed' && lead.status !== 'Lost').sort((a, b) => new Date(a.followUpDate) - new Date(b.followUpDate)).slice(0, 5);

  const sourceStats = Object.values(
    leads.reduce((acc, lead) => {
      const source = lead.leadSource || 'Unknown';
      if (!acc[source]) {
        acc[source] = { source, total: 0, closed: 0, hot: 0 };
      }
      acc[source].total += 1;
      if (lead.status === 'Closed') acc[source].closed += 1;
      if (lead.priority === 'Hot') acc[source].hot += 1;
      return acc;
    }, {})
  ).sort((a, b) => b.total - a.total);

  const topSourceTotal = sourceStats[0]?.total || 1;

  const primaryAction = (lead) => {
    if (lead.status === 'New') {
      onUpdateStatus(lead._id, 'Contacted');
      return;
    }
    if (lead.status === 'Contacted') {
      onUpdateStatus(lead._id, 'Site Visit');
      return;
    }
    if (lead.status === 'Site Visit') {
      onUpdateStatus(lead._id, 'Negotiation');
      return;
    }
    onEdit(lead);
  };

  const spotlightLead = [...leads]
    .filter((lead) => lead.priority === 'Hot' && lead.status !== 'Closed' && lead.status !== 'Lost')
    .sort((a, b) => Number(b.budget || 0) - Number(a.budget || 0))[0];

  return (
    <div className="action-center">
      <div className="action-hero glass">
        <div>
          <p className="eyebrow">New feature</p>
          <h1>Action Center</h1>
          <p className="hero-copy">
            Work the pipeline from one place: urgent follow-ups, source quality, and ready-to-send campaign content for the sales team.
          </p>
        </div>
        <div className="hero-actions">
          <button type="button" className="btn btn-primary" onClick={onAddLead}>Add Fresh Lead</button>
          {spotlightLead ? (
            <button type="button" className="btn btn-secondary" onClick={() => onEdit(spotlightLead)}>Open Top Prospect</button>
          ) : null}
        </div>
      </div>

      <div className="action-stat-grid">
        <div className="action-stat glass">
          <AlertTriangle size={20} color="#f97316" />
          <div>
            <strong>{overdueLeads.length}</strong>
            <span>Overdue follow-ups</span>
          </div>
        </div>
        <div className="action-stat glass">
          <CalendarClock size={20} color="#38bdf8" />
          <div>
            <strong>{todayLeads.length}</strong>
            <span>Due today</span>
          </div>
        </div>
        <div className="action-stat glass">
          <Target size={20} color="#f43f5e" />
          <div>
            <strong>{leads.filter((lead) => lead.priority === 'Hot').length}</strong>
            <span>Hot opportunities</span>
          </div>
        </div>
        <div className="action-stat glass">
          <TrendingUp size={20} color="#22c55e" />
          <div>
            <strong>{sourceStats[0]?.source || 'No source data'}</strong>
            <span>Best volume source</span>
          </div>
        </div>
      </div>

      <div className="action-layout">
        <div className="action-main">
          <div className="queue-grid">
            <LeadQueueCard
              title="Overdue Queue"
              icon={<AlertTriangle size={18} color="#f97316" />}
              toneClass="tone-overdue"
              leads={overdueLeads}
              emptyMessage="No overdue follow-ups. The pipeline is current."
              primaryAction={primaryAction}
            />
            <LeadQueueCard
              title="Today Queue"
              icon={<CalendarClock size={18} color="#38bdf8" />}
              toneClass="tone-today"
              leads={todayLeads}
              emptyMessage="Nothing due today yet. Use this time for nurture campaigns."
              primaryAction={primaryAction}
            />
            <LeadQueueCard
              title="Upcoming Queue"
              icon={<CircleDashed size={18} color="#22c55e" />}
              toneClass="tone-upcoming"
              leads={upcomingLeads}
              emptyMessage="No scheduled follow-ups ahead. Add a few before leads go cold."
              primaryAction={primaryAction}
            />
          </div>

          <section className="action-panel">
            <div className="action-panel-head">
              <div className="action-panel-title">
                <TrendingUp size={18} color="#a78bfa" />
                <h2>Source Momentum</h2>
              </div>
            </div>

            {sourceStats.length === 0 ? (
              <p className="action-empty">Add leads to unlock source conversion trends.</p>
            ) : (
              <div className="source-list">
                {sourceStats.map((item) => (
                  <div key={item.source} className="source-row">
                    <div>
                      <h3>{item.source}</h3>
                      <p>{item.closed} closed • {item.hot} hot leads</p>
                    </div>
                    <div className="source-bar-wrap">
                      <div className="source-bar">
                        <div className="source-bar-fill" style={{ width: `${(item.total / topSourceTotal) * 100}%` }} />
                      </div>
                      <span>{item.total} leads</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="action-side">
          <section className="action-panel">
            <div className="action-panel-head">
              <div className="action-panel-title">
                <MessageSquareText size={18} color="#f59e0b" />
                <h2>Outreach Templates</h2>
              </div>
              <span className="action-pill">{OUTREACH_TEMPLATES.length}</span>
            </div>
            <div className="content-stack">
              {OUTREACH_TEMPLATES.map((template) => (
                <article key={template.title} className="content-card">
                  <div className="content-card-head">
                    <h3>{template.title}</h3>
                    <span>{template.channel}</span>
                  </div>
                  <p>{template.copy}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="action-panel">
            <div className="action-panel-head">
              <div className="action-panel-title">
                <Building2 size={18} color="#22c55e" />
                <h2>Campaign Content</h2>
              </div>
              <Sparkles size={16} color="#22c55e" />
            </div>
            <div className="content-stack">
              {CAMPAIGN_CONTENT.map((item) => (
                <article key={item.title} className="campaign-card">
                  <span className="campaign-tag">{item.tag}</span>
                  <h3>{item.title}</h3>
                  <p>{item.summary}</p>
                  <button type="button" className="campaign-link" onClick={onAddLead}>
                    Add matching lead <ArrowRight size={14} />
                  </button>
                </article>
              ))}
            </div>
          </section>

          {spotlightLead ? (
            <section className="action-panel spotlight-card">
              <div className="action-panel-title">
                <PhoneCall size={18} color="#f43f5e" />
                <h2>Prospect Spotlight</h2>
              </div>
              <h3>{spotlightLead.name}</h3>
              <p>{spotlightLead.propertyInterest}</p>
              <div className="spotlight-meta">
                <span>{spotlightLead.status}</span>
                <span>${Number(spotlightLead.budget || 0).toLocaleString()}</span>
              </div>
              <button type="button" className="btn btn-primary" onClick={() => onEdit(spotlightLead)}>
                Review Lead
              </button>
            </section>
          ) : null}
        </aside>
      </div>
    </div>
  );
};

export default ActionCenter;

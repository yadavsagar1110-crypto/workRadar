/* WorkRadar View Renderers — Shell, Bento Command Brief, 5 Deep Views & Detail Drawer */
(function () {
  window.WorkRadar = window.WorkRadar || {};

  function getHelpers() {
    const { icon, sourceTag, esc } = window.WorkRadar.icons;
    const { getMember, getMetrics } = window.WorkRadar.store;
    return { icon, sourceTag, esc, getMember, getMetrics };
  }

  function avatarHtml(member, size = 'sm', showStatus = false) {
    const { esc } = getHelpers();
    const dot = showStatus ? `<span class="avatar-status-dot ${esc(member.status)}" title="${esc(member.status)}"></span>` : '';
    return `<span class="avatar avatar-${size}" style="background:${esc(member.color)}" title="${esc(member.name)}">${esc(member.initials)}${dot}</span>`;
  }

  function statusBadge(status) {
    const map = {
      'on-track': ['badge-success', 'On Track'],
      'at-risk': ['badge-warning', 'At Risk'],
      'blocked': ['badge-critical', 'Blocked'],
      'done': ['badge-brand', 'Done'],
      'critical': ['badge-critical', 'Critical'],
      'high': ['badge-warning', 'High'],
      'medium': ['badge-info', 'Medium'],
      'resolved': ['badge-success', 'Resolved'],
      'unblocked': ['badge-success', 'Unblocked'],
      'open': ['badge-warning', 'Open'],
      'overloaded': ['badge-critical', 'Overloaded'],
      'focus': ['badge-brand', 'Deep Work'],
      'available': ['badge-success', 'Available']
    };
    const [cls, label] = map[status] || ['badge-neutral', status];
    return `<span class="badge ${cls}"><span class="badge-dot"></span>${label}</span>`;
  }

  function greetingText() {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  }

  function todayLabel() {
    try {
      return new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
    } catch {
      return 'Today';
    }
  }

  /* ───────────────────────── App Shell ───────────────────────── */
  function renderShell(state, ui) {
    const { icon, esc, getMetrics } = getHelpers();
    const metrics = getMetrics();
    const firstName = state.manager.name.split(' ')[0];

    const navPrimary = [
      { id: 'overview', label: 'Command Brief', icon: 'dashboard', badge: null },
      { id: 'priorities', label: 'Top Work', icon: 'target', badge: metrics.activePriorities || null },
      { id: 'attention', label: 'Attention Queue', icon: 'alert', badge: metrics.openAttention || null, badgeTone: metrics.criticalAttention ? 'critical' : 'warning' },
      { id: 'blockers', label: 'Blockers', icon: 'blocked', badge: metrics.openBlockers || null, badgeTone: metrics.openBlockers ? 'warning' : '' },
      { id: 'activity', label: 'What Happened', icon: 'activity', badge: null },
      { id: 'team', label: 'Team & Sources', icon: 'users', badge: null }
    ];

    const navHtml = navPrimary.map((item) => `
      <li>
        <button class="nav-item ${ui.activeView === item.id ? 'active' : ''}" data-action="nav" data-view="${item.id}">
          <span class="nav-item-left">${icon(item.icon)}<span>${item.label}</span></span>
          ${item.badge !== null ? `<span class="nav-badge ${item.badgeTone || ''}">${item.badge}</span>` : ''}
        </button>
      </li>
    `).join('');

    const sourcesMini = state.sources.map((s) => `
      <button class="source-mini-row" data-action="nav" data-view="team" style="width:100%;">
        <span class="source-mini-left">
          <span class="source-mini-dot ${s.connected ? '' : 'paused'}"></span>
          <span>${esc(s.name)}</span>
        </span>
        <span class="source-mini-count">${s.connected ? `${s.signalsKept}/${s.eventsRaw}` : 'paused'}</span>
      </button>
    `).join('');

    return `
      <aside class="sidebar ${ui.mobileNavOpen ? 'open' : ''}" aria-label="Primary Navigation">
        <div class="sidebar-brand">
          <div class="brand-lockup">
            <div class="brand-mark">${icon('radar')}</div>
            <div class="brand-text">
              <span class="brand-name">WorkRadar</span>
              <span class="brand-sub">${esc(state.teamName)}</span>
            </div>
          </div>
          <button class="sidebar-close-btn" data-action="toggle-mobile-nav" aria-label="Close menu">${icon('x')}</button>
        </div>

        <div class="sidebar-scroll">
          <div>
            <div class="nav-group-label">Radar</div>
            <ul class="nav-list">${navHtml}</ul>
          </div>

          <button class="sidebar-ask-btn" data-action="open-ai">
            <span class="sidebar-ask-left">${icon('sparkles')}<span>Ask WorkRadar</span></span>
            <span class="kbd">⌘K</span>
          </button>

          <div class="sidebar-sources">
            <div class="sidebar-sources-header">
              <span class="sidebar-sources-title">Connected Feeds</span>
              <span class="noise-pill">${metrics.noiseReduced}% less noise</span>
            </div>
            <div class="source-mini-list">${sourcesMini}</div>
          </div>
        </div>

        <div class="sidebar-footer">
          <div class="manager-profile">
            ${avatarHtml(state.manager, 'sm')}
            <div class="manager-meta">
              <div class="manager-name truncate">${esc(state.manager.name)}</div>
              <div class="manager-role truncate">${esc(state.manager.role)}</div>
            </div>
          </div>
          <button class="btn btn-ghost btn-icon btn-sm" data-action="open-settings" title="Settings & AI Key" aria-label="Settings">
            ${icon('settings')}
          </button>
        </div>
      </aside>

      <div class="main-area">
        <header class="topbar">
          <div class="topbar-left">
            <button class="mobile-menu-btn" data-action="toggle-mobile-nav" aria-label="Open navigation">${icon('menu')}</button>
            <button class="search-trigger" data-action="open-ai" aria-label="Search or ask WorkRadar AI">
              <span class="search-trigger-left">
                ${icon('sparkles')}
                <span class="truncate">Ask AI or search Slack, Jira, GitHub, Email…</span>
              </span>
              <span class="kbd">Ctrl K</span>
            </button>
          </div>
          <div class="topbar-right">
            <span class="sync-indicator" title="All connected tools synced">
              <span class="live-dot"></span>
              <span>Synced ${esc(state.lastSyncedAt)}</span>
            </span>
            <button class="btn btn-secondary btn-sm" data-action="simulate-signal" title="Pull a simulated real-time update across tools">
              <span class="${ui.syncing ? 'spinning' : ''}" style="display:inline-flex;">${icon('refresh')}</span>
              <span>Pull Signal</span>
            </button>
            <button class="btn btn-primary btn-sm" data-action="open-add">
              ${icon('plus')}
              <span>Log Item</span>
            </button>
            <button class="btn btn-secondary btn-icon btn-sm" data-action="toggle-theme" title="Switch light / dark theme" aria-label="Toggle theme">
              ${state.theme === 'dark' ? icon('sun') : icon('moon')}
            </button>
          </div>
        </header>

        <main class="content-wrap" id="viewContent">
          ${renderActiveView(state, ui, firstName)}
        </main>
      </div>
    `;
  }

  function renderActiveView(state, ui, firstName) {
    switch (ui.activeView) {
      case 'priorities': return renderPrioritiesView(state, ui);
      case 'attention': return renderAttentionView(state, ui);
      case 'blockers': return renderBlockersView(state, ui);
      case 'activity': return renderActivityView(state, ui);
      case 'team': return renderTeamView(state, ui);
      default: return renderOverviewView(state, ui, firstName);
    }
  }

  /* ───────────────────────── Reusable Card Renderers ───────────────────────── */
  function renderPriorityRow(p, idx) {
    const { icon, sourceTag, esc, getMember } = getHelpers();
    const owner = getMember(p.ownerId);
    const fillCls = p.status === 'done' ? 'done' : p.status === 'blocked' ? 'critical' : p.status === 'at-risk' ? 'at-risk' : '';

    return `
      <div class="priority-row ${p.status === 'done' ? 'done' : ''}" data-action="open-detail" data-kind="priority" data-id="${esc(p.id)}">
        <div class="priority-top">
          <button class="priority-rank ${p.pinned ? 'pinned' : ''}" data-action="toggle-done-priority" data-id="${esc(p.id)}" title="${p.status === 'done' ? 'Reopen priority' : 'Mark complete'}">
            ${p.status === 'done' ? icon('check') : (idx + 1)}
          </button>
          <div class="priority-main">
            <div class="priority-title">${p.pinned ? `<span style="color:var(--brand-600);margin-right:4px;" title="Pinned">★</span>` : ''}${esc(p.title)}</div>
            <div class="priority-why">${esc(p.whyItMatters)}</div>
          </div>
          <span class="priority-score" title="AI Priority Score">${icon('zap')} ${p.aiScore}</span>
        </div>
        <div class="priority-meta">
          <div class="meta-cluster">
            ${avatarHtml(owner, 'xs')}
            <span style="font-size:12px;font-weight:500;color:var(--text-secondary);">${esc(owner.name.split(' ')[0])}</span>
            ${statusBadge(p.status)}
            <span class="badge badge-neutral">${esc(p.impact)}</span>
            ${(p.sources || []).map((s) => sourceTag(s)).join('')}
          </div>
          <div class="progress-inline">
            <div class="progress-track"><div class="progress-fill ${fillCls}" style="width:${p.progress}%"></div></div>
            <span class="progress-text">${p.progress}%</span>
          </div>
        </div>
      </div>
    `;
  }

  function renderAttentionCard(a) {
    const { icon, sourceTag, esc, getMember } = getHelpers();
    const owner = getMember(a.ownerId);
    const isResolved = a.status === 'resolved';

    return `
      <article class="attention-card ${esc(a.severity)} ${isResolved ? 'resolved' : ''}" data-action="open-detail" data-kind="attention" data-id="${esc(a.id)}">
        <div class="attention-head">
          <div class="row-center">
            ${isResolved ? statusBadge('resolved') : statusBadge(a.severity)}
            <span style="font-size:11.5px;color:var(--text-tertiary);">${esc(a.sla)}</span>
          </div>
          <span class="activity-time">${isResolved ? `Done ${esc(a.resolvedAt || '')}` : esc(a.age)}</span>
        </div>
        <div class="attention-title">${esc(a.title)}</div>
        <div class="attention-desc">${esc(a.description)}</div>
        ${!isResolved ? `<div class="attention-rec">${icon('sparkles')}<span>${esc(a.recommendedAction)}</span></div>` : ''}
        <div class="attention-foot">
          <div class="meta-cluster">
            ${avatarHtml(owner, 'xs')}
            ${(a.sources || []).map((s) => sourceTag(s)).join('')}
          </div>
          ${!isResolved ? `
            <div class="action-row">
              <button class="btn btn-soft-brand btn-xs" data-action="resolve-attention" data-id="${esc(a.id)}">${icon('check')}${esc(a.actionLabel || 'Resolve')}</button>
              <button class="btn btn-ghost btn-xs" data-action="snooze-attention" data-id="${esc(a.id)}" title="Snooze 2h">${icon('clock')}Snooze</button>
            </div>
          ` : `<span style="font-size:11.5px;color:var(--success-text);font-weight:600;">Logged in Digest</span>`}
        </div>
      </article>
    `;
  }

  function renderBlockerCard(b) {
    const { icon, sourceTag, esc, getMember } = getHelpers();
    const who = getMember(b.blockedId);
    const isOpen = b.status === 'open';

    return `
      <article class="blocker-card ${isOpen ? '' : 'unblocked'}" data-action="open-detail" data-kind="blocker" data-id="${esc(b.id)}">
        <div class="blocker-chain">
          <div class="chain-people">
            ${avatarHtml(who, 'sm', true)}
            <span class="chain-name">${esc(who.name)}</span>
            <span class="chain-arrow">${isOpen ? `waiting ${esc(b.duration)}` : 'unblocked'} ${icon('arrowRight')}</span>
            <span class="chain-target truncate">${esc(b.blockedBy)}</span>
          </div>
          ${isOpen ? statusBadge(b.severity) : statusBadge('unblocked')}
        </div>
        <div class="blocker-reason">${esc(b.reason)}</div>
        <div class="blocker-impact">${icon('alert')}<span><strong>Impact:</strong> ${esc(b.downstreamImpact)}</span></div>
        <div class="blocker-foot">
          <div class="meta-cluster">
            ${(b.sources || []).map((s) => sourceTag(s)).join('')}
            ${b.lastNudged ? `<span class="badge badge-info">Nudged ${esc(b.lastNudged)}</span>` : ''}
          </div>
          ${isOpen ? `
            <div class="action-row">
              <button class="btn btn-soft-warning btn-xs" data-action="open-nudge" data-id="${esc(b.id)}">${icon('send')}Draft Nudge</button>
              <button class="btn btn-soft-success btn-xs" data-action="unblock-item" data-id="${esc(b.id)}">${icon('check')}Unblock</button>
            </div>
          ` : `<span style="font-size:11.5px;color:var(--success-text);font-weight:600;">Cleared ${esc(b.resolvedAt || '')}</span>`}
        </div>
      </article>
    `;
  }

  function renderActivityItem(a) {
    const { icon, sourceTag, esc, getMember } = getHelpers();
    const actor = getMember(a.actorId);
    const catIcon = {
      shipped: 'rocket',
      decision: 'decision',
      alert: 'alert',
      review: 'gitPR',
      update: 'message'
    }[a.category] || 'activity';

    return `
      <div class="activity-item" data-action="open-detail" data-kind="activity" data-id="${esc(a.id)}">
        <div class="activity-marker">
          <span class="activity-icon-box ${esc(a.category)}">${icon(catIcon)}</span>
        </div>
        <div class="activity-content">
          <div class="activity-top">
            <span class="activity-title">${esc(a.title)}</span>
            <span class="activity-time">${esc(a.time)}</span>
          </div>
          <p class="activity-summary">${esc(a.summary)}</p>
          <div class="activity-foot">
            ${avatarHtml(actor, 'xs')}
            ${(a.sources || []).map((s) => sourceTag(s)).join('')}
            <span class="synth-count">${a.mergedCount > 1 ? `Synthesized from ${a.mergedCount} events` : '1 event'}</span>
          </div>
        </div>
      </div>
    `;
  }

  /* ───────────────────────── 1. Command Brief (Home) ───────────────────────── */
  function renderOverviewView(state, ui, firstName) {
    const { icon, esc, getMetrics } = getHelpers();
    const metrics = getMetrics();
    const brief = window.WorkRadar.ai.generateExecutiveBrief(state);

    const openAtt = state.attention.filter((a) => a.status === 'open');
    const openBlk = state.blockers.filter((b) => b.status === 'open');

    const briefChips = brief.chips.map((c) => {
      const dotColor = c.tone === 'critical' ? 'var(--critical-dot)' : c.tone === 'warning' ? 'var(--warning-dot)' : c.tone === 'success' ? 'var(--success-dot)' : 'var(--brand-600)';
      if (c.action === 'nav') {
        return `<button class="brief-chip" data-action="nav" data-view="${esc(c.view)}"><span class="badge-dot" style="background:${dotColor}"></span>${esc(c.label)}</button>`;
      }
      return `<button class="brief-chip" data-action="open-detail" data-kind="${esc(c.kind)}" data-id="${esc(c.id)}"><span class="badge-dot" style="background:${dotColor}"></span>${esc(c.label)}</button>`;
    }).join('');

    return `
      <div class="page-header">
        <div class="page-title-group">
          <div class="page-eyebrow">
            <span>${todayLabel()}</span>
            <span>·</span>
            <span>${esc(state.sprintLabel)}</span>
          </div>
          <h1 class="page-title">${greetingText()}, ${esc(firstName)}</h1>
        </div>
        <div class="page-actions">
          <button class="btn btn-secondary btn-sm" data-action="copy-digest">
            ${icon('copy')}
            <span>Copy Slack Brief</span>
          </button>
          <button class="btn btn-soft-brand btn-sm" data-action="open-ai">
            ${icon('sparkles')}
            <span>Ask Radar</span>
          </button>
        </div>
      </div>

      <!-- AI Executive Briefing Banner -->
      <section class="ai-brief-card" aria-label="AI Executive Briefing">
        <div class="ai-brief-top">
          <div class="ai-brief-label">
            <span class="sparkle-pill">${icon('sparkles')}</span>
            <span>AI EXECUTIVE BRIEF</span>
            <span style="font-weight:500;color:var(--text-tertiary);">· ${esc(brief.noiseLine)}</span>
          </div>
          <div class="ai-brief-actions">
            <button class="btn btn-secondary btn-xs" data-action="simulate-signal">${icon('refresh')}Refresh Signals</button>
          </div>
        </div>
        <p class="ai-brief-headline">${esc(brief.headline)}</p>
        <div class="ai-brief-highlights">${briefChips}</div>
      </section>

      <!-- 4 Core Pillar KPIs -->
      <section class="kpi-grid" aria-label="Key Radar Metrics">
        <button class="kpi-card focus-accent" data-action="nav" data-view="priorities">
          <div class="kpi-top">
            <span class="kpi-label">Top Work Active</span>
            <span class="kpi-icon brand">${icon('target')}</span>
          </div>
          <div class="kpi-value-row">
            <span class="kpi-value">${metrics.activePriorities}</span>
            <span class="kpi-delta">${metrics.donePriorities}/${metrics.totalPriorities} done</span>
          </div>
          <span class="kpi-sub">Ranked by AI impact &amp; deadline</span>
        </button>

        <button class="kpi-card attention-accent" data-action="nav" data-view="attention">
          <div class="kpi-top">
            <span class="kpi-label">Immediate Attention</span>
            <span class="kpi-icon critical">${icon('alert')}</span>
          </div>
          <div class="kpi-value-row">
            <span class="kpi-value">${metrics.openAttention}</span>
            <span class="kpi-delta ${metrics.criticalAttention ? 'bad' : 'good'}">${metrics.criticalAttention ? `${metrics.criticalAttention} critical` : 'No critical'}</span>
          </div>
          <span class="kpi-sub">Incidents, approvals &amp; stale PRs</span>
        </button>

        <button class="kpi-card blocked-accent" data-action="nav" data-view="blockers">
          <div class="kpi-top">
            <span class="kpi-label">People Blocked</span>
            <span class="kpi-icon warning">${icon('blocked')}</span>
          </div>
          <div class="kpi-value-row">
            <span class="kpi-value">${metrics.openBlockers}</span>
            <span class="kpi-delta ${metrics.openBlockers ? 'warn' : 'good'}">${metrics.openBlockers ? 'Needs nudge' : 'All clear'}</span>
          </div>
          <span class="kpi-sub">Across InfoSec, Legal, Vendor &amp; CI</span>
        </button>

        <button class="kpi-card shipped-accent" data-action="nav" data-view="activity">
          <div class="kpi-top">
            <span class="kpi-label">Shipped Today</span>
            <span class="kpi-icon success">${icon('rocket')}</span>
          </div>
          <div class="kpi-value-row">
            <span class="kpi-value">${metrics.shippedToday}</span>
            <span class="kpi-delta good">${metrics.noiseReduced}% noise cut</span>
          </div>
          <span class="kpi-sub">From ${state.rawEventsToday} cross-tool events</span>
        </button>
      </section>

      <!-- 2x2 Asymmetric Bento Grid: All 4 Manager Pillars -->
      <section class="bento-grid">
        <!-- Pillar 1: Top Work for the Day -->
        <div class="panel">
          <div class="panel-header">
            <div class="panel-title-wrap">
              <span class="kpi-icon brand" style="width:26px;height:26px;">${icon('target')}</span>
              <div>
                <h2 class="panel-title">Top Work for the Day</h2>
                <div class="panel-subtitle">Click circle to complete · Click row for cross-tool evidence</div>
              </div>
            </div>
            <button class="btn btn-ghost btn-xs" data-action="nav" data-view="priorities">View all ${icon('chevronRight')}</button>
          </div>
          <div class="panel-body flush">
            ${state.priorities.slice(0, 5).map((p, i) => renderPriorityRow(p, i)).join('')}
          </div>
        </div>

        <!-- Pillar 3: Requires Immediate Attention -->
        <div class="panel">
          <div class="panel-header">
            <div class="panel-title-wrap">
              <span class="kpi-icon critical" style="width:26px;height:26px;">${icon('alert')}</span>
              <div>
                <h2 class="panel-title">Requires Immediate Attention</h2>
                <div class="panel-subtitle">${openAtt.length} open item${openAtt.length === 1 ? '' : 's'} sorted by SLA urgency</div>
              </div>
            </div>
            <button class="btn btn-ghost btn-xs" data-action="nav" data-view="attention">Triage ${icon('chevronRight')}</button>
          </div>
          <div class="panel-body">
            ${openAtt.length
              ? openAtt.slice(0, 4).map((a) => renderAttentionCard(a)).join('')
              : `<div class="empty-state">
                  <div class="empty-state-icon">${icon('checkCircle')}</div>
                  <div class="empty-state-title">Attention queue is clear</div>
                  <div class="empty-state-desc">Nothing requires your urgent sign-off right now.</div>
                </div>`}
          </div>
        </div>

        <!-- Pillar 4: Who is Blocked -->
        <div class="panel">
          <div class="panel-header">
            <div class="panel-title-wrap">
              <span class="kpi-icon warning" style="width:26px;height:26px;">${icon('blocked')}</span>
              <div>
                <h2 class="panel-title">Who is Blocked</h2>
                <div class="panel-subtitle">${openBlk.length} active bottleneck${openBlk.length === 1 ? '' : 's'} with one-click nudges</div>
              </div>
            </div>
            <button class="btn btn-ghost btn-xs" data-action="nav" data-view="blockers">Map view ${icon('chevronRight')}</button>
          </div>
          <div class="panel-body">
            ${openBlk.length
              ? openBlk.slice(0, 4).map((b) => renderBlockerCard(b)).join('')
              : `<div class="empty-state">
                  <div class="empty-state-icon">${icon('checkCircle')}</div>
                  <div class="empty-state-title">Zero teammates blocked</div>
                  <div class="empty-state-desc">Everyone has a clear path to execute on today's priorities.</div>
                </div>`}
          </div>
        </div>

        <!-- Pillar 2: What Happened Today -->
        <div class="panel">
          <div class="panel-header">
            <div class="panel-title-wrap">
              <span class="kpi-icon success" style="width:26px;height:26px;">${icon('activity')}</span>
              <div>
                <h2 class="panel-title">What Happened Today</h2>
                <div class="panel-subtitle">Deduplicated across Slack, Jira, GitHub &amp; Email</div>
              </div>
            </div>
            <button class="btn btn-ghost btn-xs" data-action="nav" data-view="activity">Full digest ${icon('chevronRight')}</button>
          </div>
          <div class="panel-body flush">
            <div class="activity-list">
              ${state.activity.slice(0, 5).map((a) => renderActivityItem(a)).join('')}
            </div>
          </div>
        </div>
      </section>

      <!-- Signal Pulse & Team Capacity Strip -->
      <section class="pulse-strip">
        <div class="panel">
          <div class="panel-header">
            <div>
              <h2 class="panel-title">Today's Signal Pulse</h2>
              <div class="panel-subtitle">Raw tool events vs. resolved items &amp; active blockers</div>
            </div>
            <div class="chart-legend">
              <span class="legend-item"><span class="legend-dot" style="background:#6366F1"></span>Events</span>
              <span class="legend-item"><span class="legend-dot" style="background:#059669"></span>Resolved</span>
              <span class="legend-item"><span class="legend-dot" style="background:#D97706"></span>Blocked</span>
            </div>
          </div>
          <div class="panel-body">
            <div class="chart-wrap">${window.WorkRadar.charts.renderPulseChart(state.pulseSeries)}</div>
          </div>
        </div>

        <div class="panel">
          <div class="panel-header">
            <div>
              <h2 class="panel-title">Team Load Snapshot</h2>
              <div class="panel-subtitle">Spot overload &amp; available capacity fast</div>
            </div>
            <button class="btn btn-ghost btn-xs" data-action="nav" data-view="team">Full roster ${icon('chevronRight')}</button>
          </div>
          <div class="panel-body">
            <div class="stack-sm">
              ${state.team.map((m) => {
                const barColor = m.loadPct >= 88 ? 'var(--critical-dot)' : m.status === 'blocked' ? 'var(--warning-dot)' : m.loadPct <= 55 ? 'var(--success-dot)' : 'var(--brand-600)';
                return `
                  <div class="load-bar-row" style="cursor:pointer;" data-action="open-detail" data-kind="member" data-id="${esc(m.id)}">
                    <span class="row-center" style="min-width:128px;">
                      ${avatarHtml(m, 'xs', true)}
                      <span style="color:var(--text-primary);font-weight:500;font-size:12.5px;">${esc(m.name.split(' ')[0])}</span>
                    </span>
                    <div class="load-bar-track"><div class="load-bar-fill" style="width:${m.loadPct}%;background:${barColor};"></div></div>
                    <span style="min-width:34px;text-align:right;font-weight:600;color:var(--text-secondary);font-variant-numeric:tabular-nums;">${m.loadPct}%</span>
                    <span style="min-width:74px;text-align:right;">${statusBadge(m.status)}</span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  /* ───────────────────────── 2. Top Work View ───────────────────────── */
  function renderPrioritiesView(state, ui) {
    const { icon } = getHelpers();
    const filter = ui.priorityFilter || 'all';
    const items = state.priorities.filter((p) => filter === 'all' ? true : p.status === filter);
    const counts = {
      all: state.priorities.length,
      'on-track': state.priorities.filter((p) => p.status === 'on-track').length,
      'at-risk': state.priorities.filter((p) => p.status === 'at-risk').length,
      blocked: state.priorities.filter((p) => p.status === 'blocked').length,
      done: state.priorities.filter((p) => p.status === 'done').length
    };

    return `
      <div class="page-header">
        <div class="page-title-group">
          <div class="page-eyebrow">Pillar 1 · Focus &amp; Outcomes</div>
          <h1 class="page-title">Top Work for the Day</h1>
        </div>
        <div class="page-actions">
          <button class="btn btn-primary btn-sm" data-action="open-add" data-default-type="priority">${icon('plus')}Add Priority</button>
        </div>
      </div>

      <div class="filter-bar">
        <div class="pill-group">
          ${[['all', 'All'], ['on-track', 'On Track'], ['at-risk', 'At Risk'], ['blocked', 'Blocked'], ['done', 'Completed']].map(([k, label]) => `
            <button class="pill-btn ${filter === k ? 'active' : ''}" data-action="filter-priority" data-value="${k}">
              ${label} <span class="pill-count">${counts[k]}</span>
            </button>
          `).join('')}
        </div>
        <span style="font-size:12px;color:var(--text-tertiary);">Ranked automatically by AI impact score, SLA proximity &amp; blocker risk</span>
      </div>

      <div class="panel">
        <div class="panel-body flush">
          ${items.length ? items.map((p, i) => renderPriorityRow(p, i)).join('') : `
            <div class="empty-state">
              <div class="empty-state-icon">${icon('target')}</div>
              <div class="empty-state-title">No priorities in this filter</div>
              <div class="empty-state-desc">Try switching filters or add a new priority for today.</div>
            </div>`}
        </div>
      </div>
    `;
  }

  /* ───────────────────────── 3. Attention Queue View ───────────────────────── */
  function renderAttentionView(state, ui) {
    const { icon, esc } = getHelpers();
    const filter = ui.attentionFilter || 'open';
    const list = state.attention.filter((a) => {
      if (filter === 'open') return a.status === 'open';
      if (filter === 'resolved') return a.status === 'resolved';
      return a.status === 'open' && a.severity === filter;
    });

    const openCount = state.attention.filter((a) => a.status === 'open').length;
    const critCount = state.attention.filter((a) => a.status === 'open' && a.severity === 'critical').length;
    const highCount = state.attention.filter((a) => a.status === 'open' && a.severity === 'high').length;
    const doneCount = state.attention.filter((a) => a.status === 'resolved').length;

    return `
      <div class="page-header">
        <div class="page-title-group">
          <div class="page-eyebrow">Pillar 3 · Triage &amp; Decisions</div>
          <h1 class="page-title">Requires Immediate Attention</h1>
        </div>
        <div class="page-actions">
          <button class="btn btn-primary btn-sm" data-action="open-add" data-default-type="attention">${icon('plus')}Log Escalation</button>
        </div>
      </div>

      <div class="filter-bar">
        <div class="pill-group">
          ${[['open', 'Open', openCount], ['critical', 'Critical', critCount], ['high', 'High', highCount], ['resolved', 'Resolved', doneCount]].map(([k, label, c]) => `
            <button class="pill-btn ${filter === k ? 'active' : ''}" data-action="filter-attention" data-value="${k}">
              ${label} <span class="pill-count">${c}</span>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="two-col-grid">
        ${list.length ? list.map((a) => renderAttentionCard(a)).join('') : `
          <div class="panel" style="grid-column: 1 / -1;">
            <div class="empty-state">
              <div class="empty-state-icon">${icon('checkCircle')}</div>
              <div class="empty-state-title">Nothing left in this queue</div>
              <div class="empty-state-desc">All matching alerts have been resolved or delegated.</div>
            </div>
          </div>`}
      </div>

      <div class="panel">
        <div class="panel-header">
          <div>
            <h2 class="panel-title">Today's Manager Action Log</h2>
            <div class="panel-subtitle">Audit trail of approvals, escalations, and nudges executed in WorkRadar</div>
          </div>
        </div>
        <div class="panel-body flush">
          ${state.auditLog.slice(0, 6).map((row) => `
            <div class="audit-row">
              <span>${esc(row.text)}</span>
              <span class="mono" style="font-size:11px;color:var(--text-muted);white-space:nowrap;">${esc(row.time)}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  /* ───────────────────────── 4. Blockers & Dependencies View ───────────────────────── */
  function renderBlockersView(state, ui) {
    const { icon } = getHelpers();
    const filter = ui.blockerFilter || 'open';
    const items = state.blockers.filter((b) => filter === 'all' ? true : b.status === filter);
    const openCount = state.blockers.filter((b) => b.status === 'open').length;
    const clearedCount = state.blockers.filter((b) => b.status === 'unblocked').length;

    return `
      <div class="page-header">
        <div class="page-title-group">
          <div class="page-eyebrow">Pillar 4 · Bottlenecks &amp; Unblocking</div>
          <h1 class="page-title">Who is Blocked</h1>
        </div>
        <div class="page-actions">
          <button class="btn btn-primary btn-sm" data-action="open-add" data-default-type="blocker">${icon('plus')}Report Blocker</button>
        </div>
      </div>

      <div class="panel">
        <div class="panel-header">
          <div>
            <h2 class="panel-title">Live Dependency Bottleneck Map</h2>
            <div class="panel-subtitle">Click any chain to inspect evidence, draft an AI nudge, or clear the blocker</div>
          </div>
          <span class="badge ${openCount ? 'badge-warning' : 'badge-success'}">${openCount} active</span>
        </div>
        <div class="panel-body">
          <div class="dep-map-wrap">
            ${window.WorkRadar.charts.renderDependencyMap(state.blockers, window.WorkRadar.store.getMember, window.WorkRadar.icons.esc)}
          </div>
        </div>
      </div>

      <div class="filter-bar">
        <div class="pill-group">
          <button class="pill-btn ${filter === 'open' ? 'active' : ''}" data-action="filter-blocker" data-value="open">Active <span class="pill-count">${openCount}</span></button>
          <button class="pill-btn ${filter === 'unblocked' ? 'active' : ''}" data-action="filter-blocker" data-value="unblocked">Unblocked <span class="pill-count">${clearedCount}</span></button>
          <button class="pill-btn ${filter === 'all' ? 'active' : ''}" data-action="filter-blocker" data-value="all">All <span class="pill-count">${state.blockers.length}</span></button>
        </div>
      </div>

      <div class="two-col-grid">
        ${items.length ? items.map((b) => renderBlockerCard(b)).join('') : `
          <div class="panel" style="grid-column: 1 / -1;">
            <div class="empty-state">
              <div class="empty-state-icon">${icon('checkCircle')}</div>
              <div class="empty-state-title">No blockers matching filter</div>
              <div class="empty-state-desc">Everything is moving smoothly across internal and external dependencies.</div>
            </div>
          </div>`}
      </div>
    `;
  }

  /* ───────────────────────── 5. Activity Digest View ───────────────────────── */
  function renderActivityView(state, ui) {
    const { icon, sourceTag, esc } = getHelpers();
    const srcFilter = ui.activitySource || 'all';
    const catFilter = ui.activityCategory || 'all';
    const mode = ui.activityMode || 'digest'; // 'digest' | 'raw'

    const filtered = state.activity.filter((a) => {
      if (srcFilter !== 'all' && !(a.sources || []).includes(srcFilter)) return false;
      if (catFilter !== 'all' && a.category !== catFilter) return false;
      return true;
    });

    // Flatten raw evidence across all collections for the "Raw Signals" inspector
    const rawRows = [];
    const pushEv = (arr, kind) => arr.forEach((item) => {
      (item.evidence || []).forEach((ev) => {
        if (srcFilter !== 'all' && ev.source !== srcFilter) return;
        rawRows.push({ ...ev, parentTitle: item.title || item.reason, kind, parentId: item.id });
      });
    });
    pushEv(state.activity, 'activity');
    pushEv(state.priorities, 'priority');
    pushEv(state.attention, 'attention');
    pushEv(state.blockers, 'blocker');

    return `
      <div class="page-header">
        <div class="page-title-group">
          <div class="page-eyebrow">Pillar 2 · Cross-Tool Synthesis</div>
          <h1 class="page-title">What Happened Today</h1>
        </div>
        <div class="page-actions">
          <div class="pill-group">
            <button class="pill-btn ${mode === 'digest' ? 'active' : ''}" data-action="set-activity-mode" data-value="digest">${icon('sparkles')}AI Digest</button>
            <button class="pill-btn ${mode === 'raw' ? 'active' : ''}" data-action="set-activity-mode" data-value="raw">${icon('layers')}Raw Signals (${rawRows.length})</button>
          </div>
          <button class="btn btn-secondary btn-sm" data-action="copy-digest">${icon('copy')}Copy Brief</button>
        </div>
      </div>

      <div class="filter-bar">
        <div class="pill-group">
          ${[['all', 'All Tools'], ['slack', 'Slack'], ['jira', 'Jira'], ['github', 'GitHub'], ['email', 'Email']].map(([k, label]) => `
            <button class="pill-btn ${srcFilter === k ? 'active' : ''}" data-action="filter-activity-source" data-value="${k}">${label}</button>
          `).join('')}
        </div>
        ${mode === 'digest' ? `
          <div class="pill-group">
            ${[['all', 'All Types'], ['shipped', 'Shipped'], ['decision', 'Decisions'], ['alert', 'Alerts'], ['review', 'Reviews'], ['update', 'Updates']].map(([k, label]) => `
              <button class="pill-btn ${catFilter === k ? 'active' : ''}" data-action="filter-activity-cat" data-value="${k}">${label}</button>
            `).join('')}
          </div>
        ` : ''}
      </div>

      ${mode === 'digest' ? `
        <div class="panel">
          <div class="panel-body flush">
            <div class="activity-list">
              ${filtered.length ? filtered.map((a) => renderActivityItem(a)).join('') : `
                <div class="empty-state">
                  <div class="empty-state-title">No updates match those filters</div>
                  <div class="empty-state-desc">Try clearing the tool or category filter.</div>
                </div>`}
            </div>
          </div>
        </div>
      ` : `
        <div class="panel">
          <div class="raw-table-wrap">
            <table class="raw-table">
              <thead>
                <tr>
                  <th>Source</th>
                  <th>Channel / Ref</th>
                  <th>Raw Snippet</th>
                  <th>Author</th>
                  <th>Time</th>
                  <th>Mapped To</th>
                </tr>
              </thead>
              <tbody>
                ${rawRows.map((r) => `
                  <tr style="cursor:pointer;" data-action="open-detail" data-kind="${esc(r.kind)}" data-id="${esc(r.parentId)}">
                    <td>${sourceTag(r.source)}</td>
                    <td class="mono" style="color:var(--text-primary);font-weight:500;">${esc(r.ref)}</td>
                    <td style="max-width:360px;">${esc(r.snippet)}</td>
                    <td>${esc(r.author || 'System')}</td>
                    <td style="white-space:nowrap;">${esc(r.time)}</td>
                    <td style="color:var(--brand-text);font-weight:500;">${esc((r.parentTitle || '').slice(0, 38))}${(r.parentTitle || '').length > 38 ? '…' : ''}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `}
    `;
  }

  /* ───────────────────────── 6. Team & Integrations View ───────────────────────── */
  function renderTeamView(state) {
    const { icon, esc } = getHelpers();

    return `
      <div class="page-header">
        <div class="page-title-group">
          <div class="page-eyebrow">Capacity &amp; Data Pipeline</div>
          <h1 class="page-title">Team &amp; Connected Sources</h1>
        </div>
        <div class="page-actions">
          <button class="btn btn-secondary btn-sm" data-action="open-settings">${icon('settings')}AI Provider Settings</button>
          <button class="btn btn-primary btn-sm" data-action="simulate-signal">${icon('refresh')}Sync All Tools</button>
        </div>
      </div>

      <div class="section-block stack-md">
        <div class="row-between">
          <h2 class="panel-title" style="font-size:16px;">Squad Pulse (${state.team.length} members)</h2>
          <span style="font-size:12px;color:var(--text-tertiary);">Click any member to inspect open work &amp; blockers</span>
        </div>
        <div class="three-col-grid">
          ${state.team.map((m) => {
            const barColor = m.loadPct >= 88 ? 'var(--critical-dot)' : m.status === 'blocked' ? 'var(--warning-dot)' : m.loadPct <= 55 ? 'var(--success-dot)' : 'var(--brand-600)';
            return `
              <article class="team-card" data-action="open-detail" data-kind="member" data-id="${esc(m.id)}">
                <div class="team-card-head">
                  <div class="team-identity">
                    ${avatarHtml(m, 'md', true)}
                    <div style="min-width:0;">
                      <div class="team-name truncate">${esc(m.name)}</div>
                      <div class="team-role truncate">${esc(m.role)}</div>
                    </div>
                  </div>
                  ${statusBadge(m.status)}
                </div>
                <div class="team-focus-box">${esc(m.currentFocus)}</div>
                <div class="team-stats">
                  <div class="team-stat"><div class="team-stat-val">${m.prsOpen}</div><div class="team-stat-label">Open PRs</div></div>
                  <div class="team-stat"><div class="team-stat-val">${m.reviewsWaiting}</div><div class="team-stat-label">Reviews</div></div>
                  <div class="team-stat"><div class="team-stat-val">${m.shippedToday}</div><div class="team-stat-label">Shipped</div></div>
                </div>
                <div class="load-bar-row">
                  <span>Load</span>
                  <div class="load-bar-track"><div class="load-bar-fill" style="width:${m.loadPct}%;background:${barColor};"></div></div>
                  <strong style="color:var(--text-primary);font-variant-numeric:tabular-nums;">${m.loadPct}%</strong>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </div>

      <div class="stack-md">
        <div class="row-between">
          <h2 class="panel-title" style="font-size:16px;">Connected Tool Streams</h2>
          <span style="font-size:12px;color:var(--text-tertiary);">Toggle any feed to pause or resume signal ingestion</span>
        </div>
        <div class="two-col-grid">
          ${state.sources.map((s) => {
            const cut = s.eventsRaw ? Math.round((1 - s.signalsKept / s.eventsRaw) * 100) : 0;
            return `
              <div class="source-card">
                <div class="source-card-top">
                  <div class="source-card-id">
                    <span class="source-icon-lg ${esc(s.id)}">${icon(s.id)}</span>
                    <div>
                      <div style="font-weight:700;font-size:14px;color:var(--text-primary);">${esc(s.name)}</div>
                      <div style="font-size:11.5px;color:var(--text-tertiary);">${esc(s.workspace)}</div>
                    </div>
                  </div>
                  <button class="toggle ${s.connected ? 'on' : ''}" data-action="toggle-source" data-id="${esc(s.id)}" aria-label="Toggle ${esc(s.name)} sync"></button>
                </div>
                <div style="font-size:12px;color:var(--text-secondary);">Monitoring: ${esc(s.channels)}</div>
                <div class="row-between" style="font-size:11.5px;color:var(--text-tertiary);padding-top:4px;border-top:1px solid var(--border-subtle);">
                  <span>${s.eventsRaw} events → <strong style="color:var(--text-primary);">${s.signalsKept} signals</strong> (${cut}% filtered)</span>
                  <span class="badge ${s.connected ? 'badge-success' : 'badge-neutral'}">${s.connected ? `Live · ${esc(s.lastSync)}` : 'Paused'}</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  /* ───────────────────────── Detail Slide-over Drawer ───────────────────────── */
  function renderDrawer(state, drawer) {
    if (!drawer) return '';
    const { icon, sourceTag, esc, getMember } = getHelpers();
    const { kind, id } = drawer;

    let item = null;
    if (kind === 'priority') item = state.priorities.find((x) => x.id === id);
    else if (kind === 'attention') item = state.attention.find((x) => x.id === id);
    else if (kind === 'blocker') item = state.blockers.find((x) => x.id === id);
    else if (kind === 'activity') item = state.activity.find((x) => x.id === id);
    else if (kind === 'member') item = state.team.find((x) => x.id === id);

    if (!item) return '';

    // Member detail drawer
    if (kind === 'member') {
      const mPriorities = state.priorities.filter((p) => p.ownerId === item.id);
      const mBlockers = state.blockers.filter((b) => b.blockedId === item.id && b.status === 'open');
      const mActivity = state.activity.filter((a) => a.actorId === item.id).slice(0, 4);
      return `
        <div class="drawer-header">
          <div class="row-center" style="gap:12px;">
            ${avatarHtml(item, 'lg', true)}
            <div>
              <h2 style="font-size:17px;font-weight:700;letter-spacing:-0.02em;">${esc(item.name)}</h2>
              <div style="font-size:12.5px;color:var(--text-tertiary);">${esc(item.role)}</div>
              <div style="margin-top:5px;">${statusBadge(item.status)}</div>
            </div>
          </div>
          <button class="btn btn-ghost btn-icon btn-sm" data-action="close-drawer" aria-label="Close drawer">${icon('x')}</button>
        </div>
        <div class="drawer-body">
          <div class="ai-insight-box">
            <div class="row-center" style="font-size:11.5px;font-weight:700;color:var(--brand-text);">${icon('sparkles')}AI CONTEXT</div>
            <div>${esc(item.note)}</div>
          </div>
          <div class="drawer-section">
            <div class="drawer-section-label">Current Focus (${item.loadPct}% load)</div>
            <div style="font-size:13px;color:var(--text-primary);font-weight:500;">${esc(item.currentFocus)}</div>
          </div>
          ${mBlockers.length ? `
            <div class="drawer-section">
              <div class="drawer-section-label">Active Blockers</div>
              ${mBlockers.map((b) => renderBlockerCard(b)).join('')}
            </div>
          ` : ''}
          <div class="drawer-section">
            <div class="drawer-section-label">Owned Priorities (${mPriorities.length})</div>
            ${mPriorities.length ? mPriorities.map((p) => `
              <div class="evidence-card" style="cursor:pointer;" data-action="open-detail" data-kind="priority" data-id="${esc(p.id)}">
                <div class="evidence-head"><strong style="font-size:12.5px;">${esc(p.title)}</strong>${statusBadge(p.status)}</div>
                <div class="evidence-meta">${p.progress}% complete · ${esc(p.due)}</div>
              </div>
            `).join('') : `<div style="font-size:12.5px;color:var(--text-tertiary);">No top priorities currently assigned.</div>`}
          </div>
          <div class="drawer-section">
            <div class="drawer-section-label">Recent Signals Today</div>
            ${mActivity.length ? mActivity.map((a) => `
              <div class="evidence-card" style="cursor:pointer;" data-action="open-detail" data-kind="activity" data-id="${esc(a.id)}">
                <div class="evidence-head"><strong style="font-size:12.5px;">${esc(a.title)}</strong><span class="evidence-meta">${esc(a.time)}</span></div>
                <div class="evidence-snippet">${esc(a.summary)}</div>
              </div>
            `).join('') : `<div style="font-size:12.5px;color:var(--text-tertiary);">No activity logged yet today.</div>`}
          </div>
        </div>
        <div class="drawer-footer">
          <button class="btn btn-secondary btn-sm" data-action="close-drawer">Close</button>
        </div>
      `;
    }

    const title = item.title || item.reason;
    const owner = getMember(item.ownerId || item.blockedId || item.actorId);
    const kindLabel = { priority: 'Top Priority', attention: 'Attention Alert', blocker: 'Active Blocker', activity: 'Today\'s Signal' }[kind];
    const insightText = kind === 'priority' ? item.whyItMatters : kind === 'attention' ? item.recommendedAction : kind === 'blocker' ? `Downstream impact: ${item.downstreamImpact}` : item.summary;
    const canNotes = kind === 'priority' || kind === 'attention' || kind === 'blocker';

    let footerHtml = `<button class="btn btn-secondary btn-sm" data-action="close-drawer">Close</button>`;
    if (kind === 'priority') {
      footerHtml = `
        <button class="btn btn-primary btn-sm" data-action="toggle-done-priority" data-id="${esc(item.id)}">${icon('check')}${item.status === 'done' ? 'Reopen' : 'Mark Complete'}</button>
        <button class="btn btn-secondary btn-sm" data-action="toggle-pin-priority" data-id="${esc(item.id)}">${icon('pin')}${item.pinned ? 'Unpin' : 'Pin to Top'}</button>
      `;
    } else if (kind === 'attention' && item.status === 'open') {
      footerHtml = `
        <button class="btn btn-primary btn-sm" data-action="resolve-attention" data-id="${esc(item.id)}">${icon('check')}${esc(item.actionLabel || 'Resolve')}</button>
        <button class="btn btn-secondary btn-sm" data-action="snooze-attention" data-id="${esc(item.id)}">${icon('clock')}Snooze 2h</button>
      `;
    } else if (kind === 'blocker' && item.status === 'open') {
      footerHtml = `
        <button class="btn btn-primary btn-sm" data-action="open-nudge" data-id="${esc(item.id)}">${icon('send')}Draft Nudge</button>
        <button class="btn btn-soft-success btn-sm" data-action="unblock-item" data-id="${esc(item.id)}">${icon('check')}Mark Unblocked</button>
      `;
    }

    return `
      <div class="drawer-header">
        <div style="min-width:0;display:flex;flex-direction:column;gap:6px;">
          <div class="row-center" style="flex-wrap:wrap;">
            <span class="badge badge-neutral">${kindLabel}</span>
            ${item.severity ? statusBadge(item.severity) : ''}
            ${item.status ? statusBadge(item.status) : ''}
          </div>
          <h2 style="font-size:16.5px;font-weight:700;letter-spacing:-0.02em;line-height:1.3;">${esc(title)}</h2>
          <div class="row-center" style="font-size:12px;color:var(--text-tertiary);">
            ${avatarHtml(owner, 'xs')}
            <span>${esc(owner.name)}</span>
            ${item.due ? `<span>· ${esc(item.due)}</span>` : ''}
            ${item.duration ? `<span>· Blocked ${esc(item.duration)}</span>` : ''}
            ${item.sla ? `<span>· ${esc(item.sla)}</span>` : ''}
          </div>
        </div>
        <button class="btn btn-ghost btn-icon btn-sm" data-action="close-drawer" aria-label="Close drawer">${icon('x')}</button>
      </div>

      <div class="drawer-body">
        <div class="ai-insight-box">
          <div class="row-center" style="font-size:11px;font-weight:700;color:var(--brand-text);letter-spacing:0.04em;">${icon('sparkles')}WORKRADAR AI SYNTHESIS</div>
          <div>${esc(insightText)}</div>
        </div>

        ${kind === 'priority' ? `
          <div class="drawer-section">
            <div class="row-between">
              <span class="drawer-section-label">Progress</span>
              <strong style="font-size:12.5px;font-variant-numeric:tabular-nums;">${item.progress}%</strong>
            </div>
            <input type="range" min="0" max="100" step="5" value="${item.progress}" data-action="priority-progress" data-id="${esc(item.id)}" style="width:100%;accent-color:var(--brand-600);" />
          </div>
        ` : ''}

        ${kind === 'attention' && item.status === 'open' ? `
          <div class="drawer-section">
            <label class="drawer-section-label" for="delegateSelect">Reassign / Delegate Owner</label>
            <select id="delegateSelect" class="select" data-action="delegate-attention" data-id="${esc(item.id)}">
              ${state.team.map((m) => `<option value="${esc(m.id)}" ${m.id === item.ownerId ? 'selected' : ''}>${esc(m.name)} (${m.loadPct}% load · ${esc(m.status)})</option>`).join('')}
            </select>
          </div>
        ` : ''}

        <div class="drawer-section">
          <div class="drawer-section-label">Correlated Cross-Tool Evidence (${(item.evidence || []).length})</div>
          <div class="stack-sm">
            ${(item.evidence || []).map((ev) => `
              <div class="evidence-card">
                <div class="evidence-head">
                  <div class="row-center">${sourceTag(ev.source)}<span class="evidence-ref">${esc(ev.ref)}</span></div>
                  <span class="evidence-meta">${esc(ev.time)}</span>
                </div>
                <div class="evidence-snippet">${esc(ev.snippet)}</div>
                <div class="evidence-meta">Source author: ${esc(ev.author || 'System')}</div>
              </div>
            `).join('')}
          </div>
        </div>

        ${canNotes ? `
          <div class="drawer-section">
            <div class="drawer-section-label">Manager Notes</div>
            <form data-form="add-note" data-kind="${esc(kind)}" data-id="${esc(item.id)}" class="row-center" style="gap:8px;">
              <input type="text" name="noteText" class="input" placeholder="Add context, follow-up, or decision…" required />
              <button type="submit" class="btn btn-secondary btn-sm">Add</button>
            </form>
            <div class="stack-sm" style="margin-top:4px;">
              ${(item.notes || []).length
                ? item.notes.map((n) => `<div class="note-item">${esc(n.text)}<div class="note-meta">${esc(n.author)} · ${esc(n.time)}</div></div>`).join('')
                : `<div style="font-size:12px;color:var(--text-muted);">No manager notes yet.</div>`}
            </div>
          </div>
        ` : ''}
      </div>

      <div class="drawer-footer">${footerHtml}</div>
    `;
  }

  window.WorkRadar.views = { renderShell, renderDrawer, avatarHtml, statusBadge };
})();

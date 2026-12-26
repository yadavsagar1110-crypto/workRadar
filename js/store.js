/* WorkRadar State Store, Persistence, Actions & Live Signal Simulator */
(function () {
  window.WorkRadar = window.WorkRadar || {};
  const STORAGE_KEY = 'workradar_state_v1';

  let state = loadState();
  const listeners = new Set();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.team) && Array.isArray(parsed.priorities)) {
          // Ensure renamed manager profile updates cleanly for returning sessions
          if (parsed.manager && parsed.manager.name === 'Alex Rivera') {
            parsed.manager.name = 'Sagar Rivera';
            parsed.manager.initials = 'SR';
          }
          if (Array.isArray(parsed.sources)) {
            parsed.sources.forEach((s) => {
              if (s.workspace === 'alex.rivera@aurora.io') s.workspace = 'sagar.rivera@aurora.io';
            });
          }
          if (Array.isArray(parsed.attention)) {
            parsed.attention.forEach((a) => {
              (a.evidence || []).forEach((ev) => {
                if (typeof ev.snippet === 'string' && ev.snippet.includes('@alex-rivera')) {
                  ev.snippet = ev.snippet.replace(/@alex-rivera/g, '@sagar-rivera');
                }
              });
            });
          }
          return parsed;
        }
      }
    } catch (e) {
      // Ignore storage corruption and fall back to fresh dataset
    }
    return window.WorkRadar.data.buildInitialData();
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota errors
    }
  }

  function notify() {
    saveState();
    listeners.forEach((fn) => fn(state));
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function getState() {
    return state;
  }

  function nowClock() {
    try {
      return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    } catch {
      return 'Now';
    }
  }

  function logAudit(text) {
    state.auditLog.unshift({
      id: 'aud-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      time: nowClock(),
      text
    });
    if (state.auditLog.length > 25) state.auditLog.length = 25;
  }

  function getMember(id) {
    return state.team.find((m) => m.id === id) || {
      id: 'unknown',
      name: 'Unassigned',
      initials: '?',
      role: 'Team',
      color: '#64748B',
      status: 'available'
    };
  }

  function getMetrics() {
    const openAttention = state.attention.filter((a) => a.status === 'open');
    const criticalAttention = openAttention.filter((a) => a.severity === 'critical');
    const openBlockers = state.blockers.filter((b) => b.status === 'open');
    const activePriorities = state.priorities.filter((p) => p.status !== 'done');
    const donePriorities = state.priorities.filter((p) => p.status === 'done');
    const shippedToday = state.activity.filter((a) => a.category === 'shipped').length;
    const totalKept = state.priorities.length + state.attention.length + state.blockers.length + state.activity.length;
    const noiseReduced = Math.min(96, Math.max(60, Math.round((1 - totalKept / Math.max(totalKept + 1, state.rawEventsToday)) * 100)));

    return {
      openAttention: openAttention.length,
      criticalAttention: criticalAttention.length,
      openBlockers: openBlockers.length,
      activePriorities: activePriorities.length,
      donePriorities: donePriorities.length,
      totalPriorities: state.priorities.length,
      shippedToday,
      noiseReduced,
      totalKept
    };
  }

  function syncMemberBlockedStatus(memberId) {
    const member = state.team.find((m) => m.id === memberId);
    if (!member) return;
    const hasBlocker = state.blockers.some((b) => b.blockedId === memberId && b.status === 'open');
    if (hasBlocker) {
      member.status = 'blocked';
    } else if (member.status === 'blocked') {
      member.status = member.loadPct >= 88 ? 'overloaded' : member.loadPct >= 60 ? 'focus' : 'available';
    }
  }

  // ── Actions ──
  function setTheme(theme) {
    state.theme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', state.theme);
    notify();
  }

  function togglePinPriority(id) {
    const item = state.priorities.find((p) => p.id === id);
    if (!item) return;
    item.pinned = !item.pinned;
    state.priorities.sort((a, b) => (b.pinned - a.pinned) || (b.aiScore - a.aiScore));
    logAudit(`${item.pinned ? 'Pinned' : 'Unpinned'} priority "${item.title}".`);
    notify();
  }

  function toggleDonePriority(id) {
    const item = state.priorities.find((p) => p.id === id);
    if (!item) return;
    if (item.status === 'done') {
      item.status = 'on-track';
      item.progress = Math.max(60, item.progress === 100 ? 75 : item.progress);
      logAudit(`Reopened priority "${item.title}".`);
    } else {
      item.status = 'done';
      item.progress = 100;
      item.due = 'Completed ' + nowClock();
      state.activity.unshift({
        id: 'act-' + Date.now(),
        category: 'shipped',
        title: `Completed: ${item.title}`,
        summary: `Marked complete by ${state.manager.name} in WorkRadar.`,
        time: 'Just now',
        clock: nowClock(),
        actorId: item.ownerId,
        sources: item.sources.slice(0, 2),
        mergedCount: 1,
        evidence: item.evidence.slice(0, 1)
      });
      logAudit(`Marked priority "${item.title}" complete.`);
    }
    notify();
  }

  function updatePriorityProgress(id, pct) {
    const item = state.priorities.find((p) => p.id === id);
    if (!item) return;
    item.progress = Math.max(0, Math.min(100, Number(pct) || 0));
    if (item.progress === 100) item.status = 'done';
    else if (item.status === 'done') item.status = 'on-track';
    notify();
  }

  function resolveAttention(id, actionVerb) {
    const item = state.attention.find((a) => a.id === id);
    if (!item) return null;
    item.status = 'resolved';
    item.resolvedAt = nowClock();
    const verb = actionVerb || item.actionLabel || 'Resolved';
    state.activity.unshift({
      id: 'act-' + Date.now(),
      category: 'decision',
      title: `${verb}: ${item.title}`,
      summary: `Handled from WorkRadar Attention Queue by ${state.manager.name}. Downstream owners notified.`,
      time: 'Just now',
      clock: nowClock(),
      actorId: item.ownerId,
      sources: item.sources,
      mergedCount: item.evidence.length || 1,
      evidence: item.evidence.slice(0, 1)
    });
    const last = state.pulseSeries[state.pulseSeries.length - 1];
    if (last) last.resolved += 1;
    logAudit(`${verb} on "${item.title}".`);
    notify();
    return item;
  }

  function snoozeAttention(id) {
    const item = state.attention.find((a) => a.id === id);
    if (!item) return;
    item.severity = item.severity === 'critical' ? 'high' : 'medium';
    item.sla = 'Snoozed 2h';
    logAudit(`Snoozed attention item "${item.title}" for 2 hours.`);
    notify();
  }

  function delegateAttention(id, newOwnerId) {
    const item = state.attention.find((a) => a.id === id);
    if (!item) return;
    const owner = getMember(newOwnerId);
    item.ownerId = newOwnerId;
    item.notes.unshift({
      id: 'note-' + Date.now(),
      text: `Delegated to ${owner.name}.`,
      time: nowClock(),
      author: state.manager.name
    });
    logAudit(`Delegated "${item.title}" to ${owner.name}.`);
    notify();
  }

  function unblockItem(id) {
    const item = state.blockers.find((b) => b.id === id);
    if (!item) return null;
    item.status = 'unblocked';
    item.resolvedAt = nowClock();
    const blockedMember = getMember(item.blockedId);
    syncMemberBlockedStatus(item.blockedId);
    if (item.linkedPriorityId) {
      const pri = state.priorities.find((p) => p.id === item.linkedPriorityId);
      if (pri && pri.status === 'blocked') pri.status = 'on-track';
    }
    state.activity.unshift({
      id: 'act-' + Date.now(),
      category: 'decision',
      title: `Unblocked ${blockedMember.name} (${item.blockedBy})`,
      summary: `Blocker "${item.reason}" marked resolved. ${blockedMember.name} can proceed immediately.`,
      time: 'Just now',
      clock: nowClock(),
      actorId: item.blockedId,
      sources: item.sources,
      mergedCount: item.evidence.length || 1,
      evidence: item.evidence.slice(0, 1)
    });
    const last = state.pulseSeries[state.pulseSeries.length - 1];
    if (last && last.blocked > 0) last.blocked -= 1;
    logAudit(`Marked ${blockedMember.name} unblocked (was waiting on ${item.blockedBy}).`);
    notify();
    return item;
  }

  function recordNudge(blockerId, message) {
    const item = state.blockers.find((b) => b.id === blockerId);
    if (!item) return;
    item.lastNudged = nowClock();
    item.notes.unshift({
      id: 'note-' + Date.now(),
      text: `Nudge sent to ${item.blockedBy}: "${message.slice(0, 110)}${message.length > 110 ? '…' : ''}"`,
      time: nowClock(),
      author: state.manager.name
    });
    logAudit(`Sent AI-drafted nudge to ${item.blockedBy} regarding ${getMember(item.blockedId).name}.`);
    notify();
  }

  function addNote(kind, id, text) {
    const clean = (text || '').trim();
    if (!clean) return;
    const collection = kind === 'priority' ? state.priorities : kind === 'attention' ? state.attention : kind === 'blocker' ? state.blockers : null;
    if (!collection) return;
    const item = collection.find((x) => x.id === id);
    if (!item) return;
    item.notes = item.notes || [];
    item.notes.unshift({
      id: 'note-' + Date.now(),
      text: clean,
      time: nowClock(),
      author: state.manager.name
    });
    logAudit(`Added manager note on "${item.title || item.reason}".`);
    notify();
  }

  function addCustomItem(payload) {
    const { type, title, ownerId, severity, source, description, blockedBy, impact } = payload;
    const cleanTitle = (title || '').trim();
    if (!cleanTitle) return null;
    const src = source || 'slack';

    if (type === 'priority') {
      const obj = {
        id: 'pri-' + Date.now(),
        title: cleanTitle,
        ownerId: ownerId || 'marcus',
        status: 'on-track',
        progress: 15,
        aiScore: severity === 'critical' ? 95 : severity === 'high' ? 86 : 75,
        pinned: severity === 'critical',
        impact: impact || 'Team Goal',
        due: 'Today',
        sources: [src],
        whyItMatters: description || 'Added manually by manager as a key focus item for today.',
        evidence: [{ source: src, ref: 'Manager Log', time: 'Just now', snippet: description || cleanTitle, author: state.manager.name }],
        notes: []
      };
      state.priorities.unshift(obj);
      logAudit(`Added priority "${cleanTitle}".`);
      notify();
      return obj;
    }

    if (type === 'attention') {
      const obj = {
        id: 'att-' + Date.now(),
        title: cleanTitle,
        severity: severity || 'high',
        status: 'open',
        age: 'Just now',
        sla: severity === 'critical' ? 'Action needed ASAP' : 'Review today',
        ownerId: ownerId || 'elena',
        sources: [src],
        description: description || cleanTitle,
        recommendedAction: 'Review linked context and assign clear owner or deadline.',
        actionLabel: 'Mark Resolved',
        evidence: [{ source: src, ref: 'Manager Log', time: 'Just now', snippet: description || cleanTitle, author: state.manager.name }],
        notes: []
      };
      state.attention.unshift(obj);
      logAudit(`Logged attention item "${cleanTitle}".`);
      notify();
      return obj;
    }

    if (type === 'blocker') {
      const obj = {
        id: 'blk-' + Date.now(),
        blockedId: ownerId || 'priya',
        blockedBy: (blockedBy || 'External Dependency').trim(),
        blockedByType: 'external-team',
        duration: 'Just reported',
        severity: severity || 'high',
        status: 'open',
        reason: cleanTitle,
        downstreamImpact: description || impact || 'Impacts today\'s sprint commitments.',
        linkedPriorityId: null,
        sources: [src],
        evidence: [{ source: src, ref: 'Manager Log', time: 'Just now', snippet: description || cleanTitle, author: state.manager.name }],
        notes: []
      };
      state.blockers.unshift(obj);
      syncMemberBlockedStatus(obj.blockedId);
      const last = state.pulseSeries[state.pulseSeries.length - 1];
      if (last) last.blocked += 1;
      logAudit(`Logged blocker for ${getMember(obj.blockedId).name} waiting on ${obj.blockedBy}.`);
      notify();
      return obj;
    }
    return null;
  }

  function toggleSourceConnection(sourceId) {
    const src = state.sources.find((s) => s.id === sourceId);
    if (!src) return;
    src.connected = !src.connected;
    src.lastSync = src.connected ? 'Just now' : 'Paused';
    logAudit(`${src.connected ? 'Reconnected' : 'Paused'} ${src.name} signal stream.`);
    notify();
  }

  function updateAISettings(settings) {
    state.aiSettings = { ...state.aiSettings, ...settings };
    notify();
  }

  function simulateLiveSignal() {
    const pool = window.WorkRadar.data.SIMULATED_EVENTS;
    const ev = pool[state.simulationCursor % pool.length];
    state.simulationCursor += 1;
    state.rawEventsToday += 7;
    state.lastSyncedAt = 'Just now';

    const last = state.pulseSeries[state.pulseSeries.length - 1];
    if (last) last.raw += 7;

    if (ev.kind === 'activity') {
      state.activity.unshift({
        id: 'act-' + Date.now(),
        ...ev.item,
        clock: nowClock()
      });
      if (ev.item.category === 'shipped' && last) last.resolved += 1;
      logAudit(`Synced signal: ${ev.item.title}`);
    } else if (ev.kind === 'blocker-update') {
      const blk = state.blockers.find((b) => b.id === ev.blockerId);
      if (blk && blk.status === 'open') {
        blk.status = 'unblocked';
        blk.resolvedAt = nowClock();
        syncMemberBlockedStatus(blk.blockedId);
        if (last && last.blocked > 0) last.blocked -= 1;
      }
      state.activity.unshift({
        id: 'act-' + Date.now(),
        ...ev.activity,
        clock: nowClock()
      });
      if (last) last.resolved += 1;
      logAudit(`Auto-cleared blocker via email signal: ${ev.activity.title}`);
    } else if (ev.kind === 'attention-new') {
      state.attention.unshift({
        id: 'att-' + Date.now(),
        ...ev.attention
      });
      logAudit(`New escalation synced: ${ev.attention.title}`);
    }

    state.sources.forEach((s) => {
      if (s.connected) {
        s.lastSync = 'Just now';
        s.eventsRaw += Math.floor(Math.random() * 3) + 1;
      }
    });

    notify();
    return ev;
  }

  function resetDemo() {
    const currentTheme = state.theme;
    state = window.WorkRadar.data.buildInitialData();
    state.theme = currentTheme;
    saveState();
    notify();
  }

  window.WorkRadar.store = {
    getState,
    subscribe,
    getMember,
    getMetrics,
    setTheme,
    togglePinPriority,
    toggleDonePriority,
    updatePriorityProgress,
    resolveAttention,
    snoozeAttention,
    delegateAttention,
    unblockItem,
    recordNudge,
    addNote,
    addCustomItem,
    toggleSourceConnection,
    updateAISettings,
    simulateLiveSignal,
    resetDemo
  };
})();

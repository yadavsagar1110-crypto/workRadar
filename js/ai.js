/* WorkRadar Executive AI Synthesis Engine (Live State + Optional BYO LLM Key) */
(function () {
  window.WorkRadar = window.WorkRadar || {};

  function generateExecutiveBrief(state) {
    const { store } = window.WorkRadar;
    const metrics = store.getMetrics();
    const openAtt = state.attention.filter((a) => a.status === 'open');
    const critical = openAtt.filter((a) => a.severity === 'critical');
    const openBlockers = state.blockers.filter((b) => b.status === 'open');
    const topPriority = state.priorities.find((p) => p.status !== 'done');
    const available = state.team.filter((m) => m.status === 'available');

    let headline = '';
    if (critical.length > 0 && openBlockers.length > 0) {
      const topCrit = critical[0];
      const topBlk = openBlockers[0];
      const blkName = store.getMember(topBlk.blockedId).name.split(' ')[0];
      headline = `Team momentum is solid with ${metrics.shippedToday} milestones shipped today, but ${critical.length} critical alert${critical.length > 1 ? 's' : ''} need your sign-off — led by "${topCrit.title}". ${openBlockers.length} teammate${openBlockers.length > 1 ? 's are' : ' is'} currently blocked (${blkName} longest on critical path).`;
    } else if (openAtt.length > 0) {
      headline = `All critical incidents are clear. ${metrics.shippedToday} deliverables shipped today, with ${openAtt.length} remaining item${openAtt.length > 1 ? 's' : ''} in your attention queue and ${openBlockers.length} active blocker${openBlockers.length === 1 ? '' : 's'}.`;
    } else if (openBlockers.length > 0) {
      headline = `Zero urgent alerts! You've cleared your immediate attention queue. Only ${openBlockers.length} external blocker${openBlockers.length === 1 ? '' : 's'} remain to fully unblock ${state.teamName} for release.`;
    } else {
      headline = `All clear across Slack, Jira, GitHub, and Email — zero urgent escalations and zero blocked teammates. ${metrics.donePriorities}/${metrics.totalPriorities} top priorities are complete today.`;
    }

    const chips = [];
    if (topPriority) {
      chips.push({
        label: `Focus: ${topPriority.title.slice(0, 42)}${topPriority.title.length > 42 ? '…' : ''}`,
        action: 'open-detail',
        kind: 'priority',
        id: topPriority.id,
        tone: 'brand'
      });
    }
    if (critical[0]) {
      chips.push({
        label: `Action: ${critical[0].actionLabel || 'Review alert'}`,
        action: 'open-detail',
        kind: 'attention',
        id: critical[0].id,
        tone: 'critical'
      });
    }
    if (openBlockers[0]) {
      const m = store.getMember(openBlockers[0].blockedId);
      chips.push({
        label: `Unblock ${m.name.split(' ')[0]} (${openBlockers[0].duration})`,
        action: 'open-detail',
        kind: 'blocker',
        id: openBlockers[0].id,
        tone: 'warning'
      });
    }
    if (available[0]) {
      chips.push({
        label: `${available[0].name.split(' ')[0]} has bandwidth (${available[0].loadPct}% load)`,
        action: 'nav',
        view: 'team',
        tone: 'success'
      });
    }

    return {
      headline,
      chips,
      noiseLine: `${state.rawEventsToday} raw events distilled into ${metrics.totalKept} actionable signals (${metrics.noiseReduced}% noise reduced)`
    };
  }

  function generateSlackDigest(state) {
    const { store } = window.WorkRadar;
    const metrics = store.getMetrics();
    const topOpen = state.priorities.filter((p) => p.status !== 'done').slice(0, 3);
    const shipped = state.activity.filter((a) => a.category === 'shipped').slice(0, 3);
    const urgent = state.attention.filter((a) => a.status === 'open').slice(0, 3);
    const blocked = state.blockers.filter((b) => b.status === 'open');

    const lines = [
      `*WorkRadar Daily Brief — ${state.teamName}* (${state.sprintLabel})`,
      `Signal summary: ${metrics.shippedToday} shipped · ${metrics.openAttention} attention · ${metrics.openBlockers} blocked`,
      ``,
      `*Top Work Today*`
    ];
    topOpen.forEach((p, i) => {
      const owner = store.getMember(p.ownerId).name.split(' ')[0];
      lines.push(`${i + 1}. ${p.title} (${owner}, ${p.progress}% — ${p.status})`);
    });

    lines.push(``, `*Shipped Today*`);
    if (shipped.length) {
      shipped.forEach((a) => lines.push(`• ${a.title}`));
    } else {
      lines.push(`• No merges recorded yet today.`);
    }

    lines.push(``, `*Needs Attention*`);
    if (urgent.length) {
      urgent.forEach((a) => lines.push(`• [${a.severity.toUpperCase()}] ${a.title} — ${a.sla}`));
    } else {
      lines.push(`• None — queue is clear.`);
    }

    lines.push(``, `*Blocked*`);
    if (blocked.length) {
      blocked.forEach((b) => {
        const who = store.getMember(b.blockedId).name;
        lines.push(`• ${who} → waiting on ${b.blockedBy} (${b.duration}): ${b.reason}`);
      });
    } else {
      lines.push(`• Nobody is blocked.`);
    }

    return lines.join('\n');
  }

  function draftNudgeMessage(blocker, blockedMember, managerName) {
    const first = blockedMember.name.split(' ')[0];
    const target = blocker.blockedBy.split('(')[0].trim();
    const ref = (blocker.evidence && blocker.evidence[0] && blocker.evidence[0].ref) || 'the ticket';
    return `Hi ${target} — quick check-in on ${ref}. ${first} has been waiting for ${blocker.duration} on "${blocker.reason}"\n\nImpact: ${blocker.downstreamImpact}\n\nCould you share a quick status or ETA today, or let me know if we should hop on a 10-minute call to unblock? Appreciate the help!\n— ${managerName}`;
  }

  function answerLocalQuery(question, state) {
    const { store } = window.WorkRadar;
    const q = (question || '').toLowerCase();
    const openAtt = state.attention.filter((a) => a.status === 'open');
    const openBlk = state.blockers.filter((b) => b.status === 'open');
    const activePri = state.priorities.filter((p) => p.status !== 'done');
    const shipped = state.activity.filter((a) => a.category === 'shipped');
    const overloaded = state.team.filter((m) => m.loadPct >= 85 || m.status === 'overloaded');
    const available = state.team.filter((m) => m.status === 'available' || m.loadPct <= 55);

    const esc = window.WorkRadar.icons.esc;

    // Standup / leadership summary
    if (q.includes('leadership') || q.includes('summary') || q.includes('slack') || q.includes('standup') || q.includes('digest') || q.includes('exec')) {
      const topShip = shipped[0] ? esc(shipped[0].title) : 'Steady progress across active sprints';
      const topRisk = openAtt[0] ? esc(openAtt[0].title) : 'No active critical risks';
      return {
        html: `<strong>Executive Snapshot for ${esc(state.teamName)}</strong><ul>
          <li><strong>Momentum:</strong> ${shipped.length} deliverables shipped today (top: ${topShip}).</li>
          <li><strong>Top Risk:</strong> ${topRisk}${openAtt.length > 1 ? ` (+${openAtt.length - 1} more in Attention Queue)` : ''}.</li>
          <li><strong>Blockers:</strong> ${openBlk.length ? `${openBlk.length} teammate${openBlk.length > 1 ? 's' : ''} waiting on external/infra dependencies.` : 'None — everyone is unblocked.'}</li>
          <li><strong>Bottom Line:</strong> ${activePri.filter((p) => p.status === 'at-risk' || p.status === 'blocked').length ? 'Monday v2.14 needs active unblocking today to keep full scope.' : 'Release v2.14 is on track.'}</li>
        </ul>`,
        suggestedFollowUp: 'Copy Slack Brief'
      };
    }

    // Who to check in with first / blocked
    if (q.includes('first') || q.includes('check in') || q.includes('block') || q.includes('stuck') || q.includes('waiting')) {
      if (!openBlk.length && !openAtt.length) {
        return { html: `<strong>Great news:</strong> nobody is currently blocked and there are no open urgent alerts. You can spend focus time on coaching or planning next sprint.` };
      }
      const rows = [];
      if (openAtt[0]) {
        const owner = store.getMember(openAtt[0].ownerId);
        rows.push(`<li><strong>${esc(owner.name)}</strong> (${esc(openAtt[0].severity)}): ${esc(openAtt[0].title)} — <em>${esc(openAtt[0].recommendedAction)}</em></li>`);
      }
      openBlk.slice(0, 3).forEach((b) => {
        const who = store.getMember(b.blockedId);
        rows.push(`<li><strong>${esc(who.name)}</strong> (blocked ${esc(b.duration)}): waiting on ${esc(b.blockedBy)} for ${esc(b.reason)}</li>`);
      });
      return {
        html: `<strong>Recommended check-in order right now:</strong><ul>${rows.join('')}</ul>`
      };
    }

    // Workload / capacity / team balance / reassign
    if (q.includes('load') || q.includes('bandwidth') || q.includes('capacity') || q.includes('overloaded') || q.includes('reassign') || q.includes('help') || q.includes('backend') || q.includes('frontend')) {
      const ov = overloaded.map((m) => `${esc(m.name)} (${m.loadPct}% — ${esc(m.currentFocus)})`).join('; ') || 'Nobody is overloaded';
      const av = available.map((m) => `${esc(m.name)} (${m.loadPct}% — ${esc(m.note)})`).join('; ') || 'No one currently below 55%';
      return {
        html: `<strong>Team Workload &amp; Capacity Balance</strong><ul>
          <li><strong>Highest Load:</strong> ${ov}</li>
          <li><strong>Available Capacity:</strong> ${av}</li>
          <li><strong>AI Recommendation:</strong> ${available[0] && overloaded[0] ? `Shift code reviews or non-incident tasks from ${esc(overloaded[0].name.split(' ')[0])} to ${esc(available[0].name.split(' ')[0])} today.` : 'Workload looks balanced across the squad.'}</li>
        </ul>`
      };
    }

    // PRs / GitHub / reviews
    if (q.includes('pr') || q.includes('github') || q.includes('review') || q.includes('code') || q.includes('ci')) {
      const prItems = [...state.attention, ...state.activity].filter((x) => (x.sources || []).includes('github')).slice(0, 4);
      const list = prItems.map((x) => `<li><strong>${esc(x.title)}</strong> (${x.status === 'resolved' ? 'resolved' : esc(x.age || x.time || 'today')})</li>`).join('');
      return {
        html: `<strong>GitHub &amp; PR Signals Needing Eyes:</strong><ul>${list || '<li>All PRs are healthy and moving smoothly.</li>'}</ul>`
      };
    }

    // Release / risk / Monday / Friday
    if (q.includes('risk') || q.includes('release') || q.includes('v2.14') || q.includes('deadline') || q.includes('monday') || q.includes('friday')) {
      const risks = activePri.filter((p) => p.status === 'at-risk' || p.status === 'blocked');
      const items = risks.map((p) => `<li><strong>${esc(p.title)}</strong> (${esc(p.status)}, ${p.progress}%) — ${esc(p.whyItMatters)}</li>`).join('');
      return {
        html: `<strong>Release Risk Radar (${esc(state.sprintLabel)}):</strong><ul>${items || '<li>No active release risks — all top priorities are on track or complete.</li>'}</ul>`
      };
    }

    // What happened / shipped
    if (q.includes('happen') || q.includes('ship') || q.includes('done') || q.includes('today')) {
      const list = state.activity.slice(0, 5).map((a) => `<li><strong>${esc(a.title)}</strong> <span style="color:var(--text-muted)">(${esc(a.time)} · ${a.sources.join(', ')})</span></li>`).join('');
      return {
        html: `<strong>Top updates synthesized today (${state.rawEventsToday} raw events → ${state.activity.length} digest items):</strong><ul>${list}</ul>`
      };
    }

    // Default helpful synthesis across all 4 pillars
    const topP = activePri[0] ? esc(activePri[0].title) : 'All priorities done';
    return {
      html: `<strong>WorkRadar Brief for "${esc(question)}"</strong><ul>
        <li><strong>Top Work:</strong> ${activePri.length} active (#1: ${topP}).</li>
        <li><strong>Immediate Attention:</strong> ${openAtt.length} open (${openAtt.filter((a) => a.severity === 'critical').length} critical).</li>
        <li><strong>Blocked:</strong> ${openBlk.length} teammate${openBlk.length === 1 ? '' : 's'} currently waiting on dependencies.</li>
        <li><strong>Shipped Today:</strong> ${shipped.length} key updates merged or completed.</li>
      </ul>`
    };
  }

  async function askRadar(question, state) {
    const cfg = state.aiSettings || {};
    if (cfg.provider === 'gemini' && cfg.apiKey && cfg.apiKey.trim().length > 10) {
      try {
        const context = buildCompactContext(state);
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cfg.model || 'gemini-2.5-flash')}:generateContent?key=${encodeURIComponent(cfg.apiKey.trim())}`;
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              role: 'user',
              parts: [{
                text: `You are WorkRadar, a concise executive assistant for engineering managers. Answer in crisp bullets using ONLY the context below.\n\nCONTEXT:\n${context}\n\nQUESTION: ${question}`
              }]
            }]
          })
        });
        if (res.ok) {
          const data = await res.json();
          const txt = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (txt) {
            return { html: formatMarkdownLight(txt), mode: 'Gemini Live' };
          }
        }
      } catch (e) {
        // Gracefully fall back to local synthesis engine
      }
    }

    if (cfg.provider === 'openai' && cfg.apiKey && cfg.apiKey.trim().length > 10) {
      try {
        const context = buildCompactContext(state);
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${cfg.apiKey.trim()}`
          },
          body: JSON.stringify({
            model: cfg.model || 'gpt-4o-mini',
            messages: [
              { role: 'system', content: 'You are WorkRadar, a concise executive assistant for engineering managers. Respond with crisp bullet points.' },
              { role: 'user', content: `CONTEXT:\n${context}\n\nQUESTION: ${question}` }
            ]
          })
        });
        if (res.ok) {
          const data = await res.json();
          const txt = data?.choices?.[0]?.message?.content;
          if (txt) {
            return { html: formatMarkdownLight(txt), mode: 'OpenAI Live' };
          }
        }
      } catch (e) {
        // Gracefully fall back to local synthesis engine
      }
    }

    return { ...answerLocalQuery(question, state), mode: 'Local AI Synthesis' };
  }

  function buildCompactContext(state) {
    const { store } = window.WorkRadar;
    return JSON.stringify({
      team: state.teamName,
      sprint: state.sprintLabel,
      priorities: state.priorities.map((p) => ({ title: p.title, owner: store.getMember(p.ownerId).name, status: p.status, progress: p.progress })),
      attention: state.attention.filter((a) => a.status === 'open').map((a) => ({ title: a.title, severity: a.severity, sla: a.sla })),
      blockers: state.blockers.filter((b) => b.status === 'open').map((b) => ({ person: store.getMember(b.blockedId).name, waitingOn: b.blockedBy, duration: b.duration, reason: b.reason })),
      shipped: state.activity.filter((a) => a.category === 'shipped').map((a) => a.title)
    });
  }

  function formatMarkdownLight(text) {
    const safe = window.WorkRadar.icons.esc(text);
    return safe
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/^[\-\*]\s+(.+)$/gm, '<li>$1</li>')
      .replace(/(<li>[\s\S]+<\/li>)/g, '<ul>$1</ul>')
      .replace(/\n/g, '<br>');
  }

  window.WorkRadar.ai = {
    generateExecutiveBrief,
    generateSlackDigest,
    draftNudgeMessage,
    askRadar
  };
})();

/* WorkRadar Application Controller — Events, Modals, Keyboard Shortcuts & Bootstrap */
(function () {
  const { store, views, ai, icons } = window.WorkRadar;
  const { icon, esc } = icons;

  const ui = {
    activeView: 'overview',
    priorityFilter: 'all',
    attentionFilter: 'open',
    blockerFilter: 'open',
    activitySource: 'all',
    activityCategory: 'all',
    activityMode: 'digest',
    mobileNavOpen: false,
    drawer: null, // { kind, id }
    modal: null,  // { type: 'ai' | 'add' | 'nudge' | 'settings', payload }
    syncing: false,
    aiHistory: [],
    aiSearch: ''
  };

  const appEl = document.getElementById('app');
  const drawerEl = document.getElementById('detailDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const sidebarBackdrop = document.getElementById('sidebarBackdrop');
  const modalShell = document.getElementById('modalShell');
  const modalBackdrop = document.getElementById('modalBackdrop');
  const toastContainer = document.getElementById('toastContainer');

  function showToast(title, desc = '', tone = 'brand') {
    const el = document.createElement('div');
    el.className = `toast ${tone}`;
    el.innerHTML = `
      <span class="toast-dot"></span>
      <div class="toast-body">
        <div class="toast-title">${esc(title)}</div>
        ${desc ? `<div class="toast-desc">${esc(desc)}</div>` : ''}
      </div>
    `;
    toastContainer.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'all 180ms ease';
      setTimeout(() => el.remove(), 200);
    }, 3400);
  }

  async function copyText(text, successTitle) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successTitle || 'Copied to clipboard', 'Ready to paste into Slack or Email.', 'success');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast(successTitle || 'Copied to clipboard', 'Ready to paste into Slack or Email.', 'success');
    }
  }

  function render() {
    const state = store.getState();
    document.documentElement.setAttribute('data-theme', state.theme || 'light');
    appEl.innerHTML = views.renderShell(state, ui);
    sidebarBackdrop.classList.toggle('open', ui.mobileNavOpen);
    renderDrawer();
    renderModal();
  }

  function renderDrawer() {
    const state = store.getState();
    const isOpen = !!ui.drawer;
    drawerEl.classList.toggle('open', isOpen);
    drawerBackdrop.classList.toggle('open', isOpen);
    if (isOpen) {
      drawerEl.innerHTML = views.renderDrawer(state, ui.drawer);
    }
  }

  function getQuickMatches(state, q) {
    if (!q || q.length < 2) return [];
    const matches = [];
    state.priorities.forEach((p) => {
      if (p.title.toLowerCase().includes(q) || p.whyItMatters.toLowerCase().includes(q)) {
        matches.push({ kind: 'priority', id: p.id, label: p.title, sub: 'Top Work · ' + p.status });
      }
    });
    state.attention.forEach((a) => {
      if (a.title.toLowerCase().includes(q) || a.description.toLowerCase().includes(q)) {
        matches.push({ kind: 'attention', id: a.id, label: a.title, sub: 'Attention · ' + a.severity });
      }
    });
    state.blockers.forEach((b) => {
      const m = store.getMember(b.blockedId);
      if (b.reason.toLowerCase().includes(q) || b.blockedBy.toLowerCase().includes(q) || m.name.toLowerCase().includes(q)) {
        matches.push({ kind: 'blocker', id: b.id, label: `${m.name} → ${b.blockedBy}`, sub: 'Blocker · ' + b.reason });
      }
    });
    state.activity.forEach((a) => {
      if (a.title.toLowerCase().includes(q) || a.summary.toLowerCase().includes(q)) {
        matches.push({ kind: 'activity', id: a.id, label: a.title, sub: 'Activity · ' + a.time });
      }
    });
    return matches;
  }

  function renderQuickMatchesHtml(matches) {
    if (!matches.length) return '';
    return `
      <div class="cmd-result-group">
        <div class="drawer-section-label">Matching Signals</div>
        ${matches.slice(0, 4).map((m) => `
          <button class="cmd-result-item" data-action="jump-from-ai" data-kind="${esc(m.kind)}" data-id="${esc(m.id)}">
            <div style="min-width:0;">
              <div class="cmd-result-title truncate">${esc(m.label)}</div>
              <div class="cmd-result-sub truncate">${esc(m.sub)}</div>
            </div>
            ${icon('chevronRight')}
          </button>
        `).join('')}
      </div>
    `;
  }

  function renderModal() {
    const state = store.getState();
    const isOpen = !!ui.modal;
    modalShell.classList.toggle('open', isOpen);
    modalBackdrop.classList.toggle('open', isOpen);
    if (!isOpen) {
      modalShell.innerHTML = '';
      return;
    }

    if (ui.modal.type === 'ai') {
      const prompts = [
        'Who should I check in with first?',
        'Summarize today for leadership',
        'What is putting Monday\'s release at risk?',
        'Compare team workload & capacity',
        'Which PRs need my attention?'
      ];
      const q = (ui.aiSearch || '').trim().toLowerCase();
      const quickMatches = getQuickMatches(state, q);

      const modeBadge = state.aiSettings?.apiKey && state.aiSettings?.provider !== 'local'
        ? `<span class="badge badge-success">${esc(state.aiSettings.provider.toUpperCase())} Live</span>`
        : `<span class="badge badge-brand">Local AI Engine</span>`;

      modalShell.innerHTML = `
        <div class="modal-dialog wide">
          <div class="cmd-input-wrap">
            <span style="color:var(--brand-600);display:inline-flex;">${icon('sparkles')}</span>
            <input id="aiQueryInput" class="cmd-input" type="text" placeholder="Ask WorkRadar anything, or search across tools…" value="${esc(ui.aiSearch)}" autocomplete="off" />
            ${modeBadge}
            <button class="btn btn-primary btn-sm" data-action="submit-ai">Ask</button>
            <button class="btn btn-ghost btn-icon btn-sm" data-action="close-modal" aria-label="Close">${icon('x')}</button>
          </div>
          <div class="modal-body" style="gap:14px;">
            <div id="aiQuickMatches">${renderQuickMatchesHtml(quickMatches)}</div>

            ${ui.aiHistory.length ? `
              <div class="ai-answer-thread" id="aiThread">
                ${ui.aiHistory.map((msg) => msg.role === 'user'
                  ? `<div class="chat-msg user">${esc(msg.text)}</div>`
                  : `<div class="chat-msg assistant">${msg.html}<div style="margin-top:6px;font-size:10.5px;color:var(--text-muted);">Source: ${esc(msg.mode || 'WorkRadar AI')} · Live state</div></div>`
                ).join('')}
              </div>
            ` : `
              <div style="font-size:12.5px;color:var(--text-tertiary);padding:4px 2px;">
                Ask questions across Slack, Jira, GitHub, and Email — answers update live as you unblock teammates or resolve alerts.
              </div>
            `}

            <div class="stack-sm">
              <div class="drawer-section-label">Suggested Prompts</div>
              <div class="cmd-prompts">
                ${prompts.map((p) => `<button class="prompt-chip" data-action="quick-ai-prompt" data-prompt="${esc(p)}">${esc(p)}</button>`).join('')}
              </div>
            </div>
          </div>
          <div class="modal-footer" style="justify-content:space-between;">
            <span style="font-size:11.5px;color:var(--text-muted);">Press <span class="kbd">Enter</span> to ask · <span class="kbd">Esc</span> to close</span>
            <div class="row-center">
              ${ui.aiHistory.length ? `<button class="btn btn-ghost btn-sm" data-action="clear-ai-chat">Clear</button>` : ''}
              <button class="btn btn-secondary btn-sm" data-action="copy-digest">${icon('copy')}Copy Slack Brief</button>
            </div>
          </div>
        </div>
      `;
      setTimeout(() => {
        const inp = document.getElementById('aiQueryInput');
        if (inp) {
          inp.focus();
          inp.setSelectionRange(inp.value.length, inp.value.length);
        }
        const th = document.getElementById('aiThread');
        if (th) th.scrollTop = th.scrollHeight;
      }, 20);
      return;
    }

    if (ui.modal.type === 'add') {
      const defType = (ui.modal.payload && ui.modal.payload.defaultType) || 'priority';
      modalShell.innerHTML = `
        <div class="modal-dialog">
          <div class="modal-header">
            <h3 class="modal-title">${icon('plus')}Log WorkRadar Item</h3>
            <button class="btn btn-ghost btn-icon btn-sm" data-action="close-modal" aria-label="Close">${icon('x')}</button>
          </div>
          <form data-form="add-item">
            <div class="modal-body">
              <div class="field-row">
                <div class="field">
                  <label class="field-label" for="addType">Category</label>
                  <select id="addType" name="type" class="select">
                    <option value="priority" ${defType === 'priority' ? 'selected' : ''}>Top Work Priority</option>
                    <option value="attention" ${defType === 'attention' ? 'selected' : ''}>Immediate Attention Alert</option>
                    <option value="blocker" ${defType === 'blocker' ? 'selected' : ''}>Team Blocker</option>
                  </select>
                </div>
                <div class="field">
                  <label class="field-label" for="addSource">Primary Tool Source</label>
                  <select id="addSource" name="source" class="select">
                    <option value="slack">Slack</option>
                    <option value="jira">Jira</option>
                    <option value="github">GitHub</option>
                    <option value="email">Email</option>
                  </select>
                </div>
              </div>
              <div class="field">
                <label class="field-label" for="addTitle">Title / What needs tracking</label>
                <input id="addTitle" name="title" class="input" type="text" placeholder="e.g., Approve staging DB read replica before load test" required />
              </div>
              <div class="field-row">
                <div class="field">
                  <label class="field-label" for="addOwner">Owner / Blocked Person</label>
                  <select id="addOwner" name="ownerId" class="select">
                    ${state.team.map((m) => `<option value="${esc(m.id)}">${esc(m.name)}</option>`).join('')}
                  </select>
                </div>
                <div class="field">
                  <label class="field-label" for="addSeverity">Urgency / Priority</label>
                  <select id="addSeverity" name="severity" class="select">
                    <option value="critical">Critical</option>
                    <option value="high" selected>High</option>
                    <option value="medium">Medium</option>
                  </select>
                </div>
              </div>
              <div class="field" id="blockedByField" style="display:${defType === 'blocker' ? 'flex' : 'none'};">
                <label class="field-label" for="addBlockedBy">Waiting On (Person / Team / Vendor)</label>
                <input id="addBlockedBy" name="blockedBy" class="input" type="text" placeholder="e.g., Platform Security / Vendor Support" />
              </div>
              <div class="field">
                <label class="field-label" for="addDesc">Context / Impact</label>
                <textarea id="addDesc" name="description" class="textarea" placeholder="Why this matters today or what downstream work is impacted…"></textarea>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary btn-sm" data-action="close-modal">Cancel</button>
              <button type="submit" class="btn btn-primary btn-sm">Add to Radar</button>
            </div>
          </form>
        </div>
      `;
      setTimeout(() => {
        const typeSel = document.getElementById('addType');
        const blkField = document.getElementById('blockedByField');
        if (typeSel && blkField) {
          typeSel.addEventListener('change', () => {
            blkField.style.display = typeSel.value === 'blocker' ? 'flex' : 'none';
          });
        }
        const t = document.getElementById('addTitle');
        if (t) t.focus();
      }, 20);
      return;
    }

    if (ui.modal.type === 'nudge') {
      const blk = state.blockers.find((b) => b.id === ui.modal.payload.id);
      if (!blk) return;
      const member = store.getMember(blk.blockedId);
      const draft = ai.draftNudgeMessage(blk, member, state.manager.name);
      modalShell.innerHTML = `
        <div class="modal-dialog">
          <div class="modal-header">
            <h3 class="modal-title">${icon('send')}AI-Drafted Unblock Nudge</h3>
            <button class="btn btn-ghost btn-icon btn-sm" data-action="close-modal" aria-label="Close">${icon('x')}</button>
          </div>
          <form data-form="send-nudge" data-id="${esc(blk.id)}">
            <div class="modal-body">
              <div class="row-between" style="font-size:12.5px;color:var(--text-secondary);">
                <span>To: <strong style="color:var(--text-primary);">${esc(blk.blockedBy)}</strong></span>
                <span class="badge badge-warning">Blocked ${esc(blk.duration)}</span>
              </div>
              <div class="field">
                <label class="field-label" for="nudgeText">Message (editable before sending)</label>
                <textarea id="nudgeText" name="message" class="textarea" style="min-height:145px;">${esc(draft)}</textarea>
              </div>
              <div style="font-size:11.5px;color:var(--text-tertiary);">Sending logs the follow-up on the blocker card and copies it to your clipboard so you can paste straight into Slack or Email.</div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary btn-sm" data-action="close-modal">Cancel</button>
              <button type="submit" class="btn btn-primary btn-sm">${icon('send')}Send &amp; Copy</button>
            </div>
          </form>
        </div>
      `;
      return;
    }

    if (ui.modal.type === 'settings') {
      const cfg = state.aiSettings || { provider: 'local', apiKey: '', model: 'gemini-2.5-flash' };
      modalShell.innerHTML = `
        <div class="modal-dialog">
          <div class="modal-header">
            <h3 class="modal-title">${icon('settings')}WorkRadar Settings &amp; AI Provider</h3>
            <button class="btn btn-ghost btn-icon btn-sm" data-action="close-modal" aria-label="Close">${icon('x')}</button>
          </div>
          <form data-form="save-settings">
            <div class="modal-body">
              <div class="ai-insight-box" style="font-size:12.5px;">
                <strong>Works 100% locally out of the box.</strong>
                <span>WorkRadar ships with a fast, live-state executive synthesis engine requiring zero API keys. Optionally connect your own Gemini or OpenAI key below for free-form LLM reasoning directly from your browser.</span>
              </div>
              <div class="field-row">
                <div class="field">
                  <label class="field-label" for="aiProvider">AI Engine</label>
                  <select id="aiProvider" name="provider" class="select">
                    <option value="local" ${cfg.provider === 'local' ? 'selected' : ''}>Built-in Local AI Synthesis</option>
                    <option value="gemini" ${cfg.provider === 'gemini' ? 'selected' : ''}>Google Gemini (BYO Key)</option>
                    <option value="openai" ${cfg.provider === 'openai' ? 'selected' : ''}>OpenAI Compatible (BYO Key)</option>
                  </select>
                </div>
                <div class="field">
                  <label class="field-label" for="aiModel">Model ID</label>
                  <input id="aiModel" name="model" class="input mono" type="text" value="${esc(cfg.model || 'gemini-2.5-flash')}" />
                </div>
              </div>
              <div class="field">
                <label class="field-label" for="aiKey">API Key (stored only in your browser localStorage)</label>
                <input id="aiKey" name="apiKey" class="input mono" type="password" value="${esc(cfg.apiKey || '')}" placeholder="Optional — leave blank for local engine" />
              </div>
              <div class="divider"></div>
              <div class="row-between">
                <div>
                  <div style="font-size:13px;font-weight:600;color:var(--text-primary);">Reset Demo Dataset</div>
                  <div style="font-size:11.5px;color:var(--text-tertiary);">Restore all original priorities, alerts, blockers, and signals.</div>
                </div>
                <button type="button" class="btn btn-soft-danger btn-sm" data-action="reset-demo">${icon('trash')}Reset Data</button>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary btn-sm" data-action="close-modal">Close</button>
              <button type="submit" class="btn btn-primary btn-sm">Save Settings</button>
            </div>
          </form>
        </div>
      `;
    }
  }

  async function runAIQuestion(text) {
    const q = (text || '').trim();
    if (!q) return;
    ui.aiHistory.push({ role: 'user', text: q });
    ui.aiSearch = '';
    renderModal();
    const res = await ai.askRadar(q, store.getState());
    ui.aiHistory.push({ role: 'assistant', html: res.html, mode: res.mode });
    if (ui.modal && ui.modal.type === 'ai') {
      renderModal();
    }
  }

  function openModal(type, payload = null) {
    ui.modal = { type, payload };
    ui.mobileNavOpen = false;
    renderModal();
  }

  function closeModal() {
    ui.modal = null;
    renderModal();
  }

  function openDrawer(kind, id) {
    ui.drawer = { kind, id };
    renderDrawer();
  }

  function closeDrawer() {
    ui.drawer = null;
    renderDrawer();
  }

  // Global delegated click handling
  document.addEventListener('click', (e) => {
    const target = e.target.closest('[data-action]');
    if (!target) {
      if (e.target === drawerBackdrop) closeDrawer();
      else if (e.target === modalBackdrop || e.target === modalShell) closeModal();
      else if (e.target === sidebarBackdrop) {
        ui.mobileNavOpen = false;
        render();
      }
      return;
    }

    const action = target.dataset.action;

    // Prevent row/card open-detail when clicking inner action buttons
    const stopActions = [
      'toggle-done-priority', 'toggle-pin-priority', 'resolve-attention',
      'snooze-attention', 'open-nudge', 'unblock-item'
    ];
    if (stopActions.includes(action)) {
      e.stopPropagation();
    }

    switch (action) {
      case 'nav':
        ui.activeView = target.dataset.view || 'overview';
        ui.mobileNavOpen = false;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        render();
        break;
      case 'toggle-mobile-nav':
        ui.mobileNavOpen = !ui.mobileNavOpen;
        render();
        break;
      case 'toggle-theme':
        store.setTheme(store.getState().theme === 'dark' ? 'light' : 'dark');
        break;
      case 'open-ai':
        openModal('ai');
        break;
      case 'close-modal':
        closeModal();
        break;
      case 'open-drawer':
      case 'open-detail':
        openDrawer(target.dataset.kind, target.dataset.id);
        break;
      case 'close-drawer':
        closeDrawer();
        break;
      case 'open-add':
        openModal('add', { defaultType: target.dataset.defaultType || 'priority' });
        break;
      case 'open-settings':
        openModal('settings');
        break;
      case 'open-nudge':
        openModal('nudge', { id: target.dataset.id });
        break;
      case 'toggle-done-priority': {
        store.toggleDonePriority(target.dataset.id);
        const item = store.getState().priorities.find((p) => p.id === target.dataset.id);
        showToast(item?.status === 'done' ? 'Priority completed' : 'Priority reopened', item?.title || '', 'success');
        break;
      }
      case 'toggle-pin-priority':
        store.togglePinPriority(target.dataset.id);
        break;
      case 'resolve-attention': {
        const res = store.resolveAttention(target.dataset.id);
        if (res) {
          showToast(`Action complete: ${res.actionLabel || 'Resolved'}`, res.title, 'success');
          if (ui.drawer && ui.drawer.id === res.id) closeDrawer();
        }
        break;
      }
      case 'snooze-attention':
        store.snoozeAttention(target.dataset.id);
        showToast('Snoozed for 2 hours', 'Lowered priority until follow-up window.', 'warning');
        break;
      case 'unblock-item': {
        const blk = store.unblockItem(target.dataset.id);
        if (blk) {
          const m = store.getMember(blk.blockedId);
          showToast(`${m.name} marked unblocked`, 'Linked priorities and workload updated.', 'success');
          if (ui.drawer && ui.drawer.id === blk.id) closeDrawer();
        }
        break;
      }
      case 'copy-digest': {
        const text = ai.generateSlackDigest(store.getState());
        copyText(text, 'Slack daily brief copied');
        break;
      }
      case 'simulate-signal': {
        ui.syncing = true;
        render();
        setTimeout(() => {
          ui.syncing = false;
          const ev = store.simulateLiveSignal();
          showToast(ev.toastTitle, ev.toastDesc, ev.kind === 'attention-new' ? 'warning' : 'success');
        }, 420);
        break;
      }
      case 'filter-priority':
        ui.priorityFilter = target.dataset.value;
        render();
        break;
      case 'filter-attention':
        ui.attentionFilter = target.dataset.value;
        render();
        break;
      case 'filter-blocker':
        ui.blockerFilter = target.dataset.value;
        render();
        break;
      case 'filter-activity-source':
        ui.activitySource = target.dataset.value;
        render();
        break;
      case 'filter-activity-cat':
        ui.activityCategory = target.dataset.value;
        render();
        break;
      case 'set-activity-mode':
        ui.activityMode = target.dataset.value;
        render();
        break;
      case 'toggle-source':
        store.toggleSourceConnection(target.dataset.id);
        break;
      case 'quick-ai-prompt':
        runAIQuestion(target.dataset.prompt);
        break;
      case 'submit-ai': {
        const inp = document.getElementById('aiQueryInput');
        if (inp) runAIQuestion(inp.value);
        break;
      }
      case 'clear-ai-chat':
        ui.aiHistory = [];
        renderModal();
        break;
      case 'jump-from-ai':
        closeModal();
        openDrawer(target.dataset.kind, target.dataset.id);
        break;
      case 'reset-demo':
        store.resetDemo();
        ui.aiHistory = [];
        closeModal();
        closeDrawer();
        showToast('Demo data restored', 'Back to the fresh morning briefing.', 'success');
        break;
    }
  });

  // Input / change handling
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.id === 'aiQueryInput') {
      ui.aiSearch = t.value;
      const box = document.getElementById('aiQuickMatches');
      if (box) {
        box.innerHTML = renderQuickMatchesHtml(getQuickMatches(store.getState(), t.value.trim().toLowerCase()));
      }
      return;
    }
    if (t.dataset && t.dataset.action === 'priority-progress') {
      store.updatePriorityProgress(t.dataset.id, t.value);
    }
  });

  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset && t.dataset.action === 'delegate-attention') {
      store.delegateAttention(t.dataset.id, t.value);
      const m = store.getMember(t.value);
      showToast('Item delegated', `Reassigned to ${m.name}.`, 'success');
    }
  });

  // Form submissions
  document.addEventListener('submit', (e) => {
    const form = e.target;
    const kind = form.dataset && form.dataset.form;
    if (!kind) return;
    e.preventDefault();

    const fd = new FormData(form);
    if (kind === 'add-item') {
      const payload = {
        type: fd.get('type'),
        source: fd.get('source'),
        title: fd.get('title'),
        ownerId: fd.get('ownerId'),
        severity: fd.get('severity'),
        blockedBy: fd.get('blockedBy'),
        description: fd.get('description')
      };
      store.addCustomItem(payload);
      closeModal();
      showToast('Added to WorkRadar', payload.title, 'success');
    } else if (kind === 'add-note') {
      const text = fd.get('noteText');
      store.addNote(form.dataset.kind, form.dataset.id, text);
      showToast('Note saved', '', 'success');
    } else if (kind === 'send-nudge') {
      const msg = fd.get('message');
      store.recordNudge(form.dataset.id, msg);
      copyText(msg, 'Nudge sent & copied');
      closeModal();
    } else if (kind === 'save-settings') {
      store.updateAISettings({
        provider: fd.get('provider'),
        model: (fd.get('model') || 'gemini-2.5-flash').trim(),
        apiKey: (fd.get('apiKey') || '').trim()
      });
      closeModal();
      showToast('Settings saved', 'AI engine preferences updated.', 'success');
    }
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (ui.modal && ui.modal.type === 'ai') closeModal();
      else openModal('ai');
      return;
    }
    if (e.key === 'Escape') {
      if (ui.modal) closeModal();
      else if (ui.drawer) closeDrawer();
      else if (ui.mobileNavOpen) {
        ui.mobileNavOpen = false;
        render();
      }
      return;
    }
    if (e.key === 'Enter' && ui.modal && ui.modal.type === 'ai' && document.activeElement?.id === 'aiQueryInput') {
      e.preventDefault();
      runAIQuestion(document.activeElement.value);
    }
  });

  // Re-render on store updates
  store.subscribe(() => render());

  // Initial render
  render();
})();

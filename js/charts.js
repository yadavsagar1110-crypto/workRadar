/* WorkRadar Responsive Inline SVG Visualizations (Zero External Dependencies) */
(function () {
  window.WorkRadar = window.WorkRadar || {};

  function renderPulseChart(series) {
    const data = series && series.length ? series : [];
    if (!data.length) return '';

    const W = 560;
    const H = 164;
    const padL = 32;
    const padR = 16;
    const padT = 16;
    const padB = 26;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;
    const maxVal = Math.max(20, ...data.map((d) => d.raw)) * 1.15;

    const x = (i) => padL + (data.length === 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
    const y = (v) => padT + innerH - (v / maxVal) * innerH;

    const linePath = (key) => data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${x(i).toFixed(1)} ${y(d[key]).toFixed(1)}`).join(' ');
    const areaPath = (key) => `${linePath(key)} L ${x(data.length - 1).toFixed(1)} ${(padT + innerH).toFixed(1)} L ${x(0).toFixed(1)} ${(padT + innerH).toFixed(1)} Z`;

    const gridTicks = [0, 0.5, 1].map((t) => {
      const val = Math.round(maxVal * t);
      const gy = y(val);
      return `<line x1="${padL}" y1="${gy.toFixed(1)}" x2="${W - padR}" y2="${gy.toFixed(1)}" stroke="var(--border-subtle)" stroke-dasharray="3 3" />
              <text x="${padL - 8}" y="${(gy + 3.5).toFixed(1)}" text-anchor="end" fill="var(--text-muted)" font-size="10">${val}</text>`;
    }).join('');

    const labels = data.map((d, i) => `<text x="${x(i).toFixed(1)}" y="${H - 6}" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">${d.hour}</text>`).join('');

    const dots = (key, color) => data.map((d, i) =>
      `<circle cx="${x(i).toFixed(1)}" cy="${y(d[key]).toFixed(1)}" r="3.2" fill="var(--bg-surface)" stroke="${color}" stroke-width="2"><title>${d.hour}: ${d[key]} ${key}</title></circle>`
    ).join('');

    return `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;" role="img" aria-label="Signal pulse across today">
        <defs>
          <linearGradient id="wr-raw-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#6366F1" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#6366F1" stop-opacity="0.01"/>
          </linearGradient>
        </defs>
        ${gridTicks}
        <path d="${areaPath('raw')}" fill="url(#wr-raw-grad)" />
        <path d="${linePath('raw')}" fill="none" stroke="#6366F1" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
        <path d="${linePath('resolved')}" fill="none" stroke="#059669" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
        <path d="${linePath('blocked')}" fill="none" stroke="#D97706" stroke-width="1.8" stroke-dasharray="4 3" stroke-linejoin="round" stroke-linecap="round" />
        ${dots('raw', '#6366F1')}
        ${dots('resolved', '#059669')}
        ${dots('blocked', '#D97706')}
        ${labels}
      </svg>
    `;
  }

  function renderDependencyMap(blockers, getMember, esc) {
    const open = blockers.filter((b) => b.status === 'open');
    if (!open.length) {
      return `<div class="empty-state" style="padding:26px 16px;">
        <div class="empty-state-icon">${window.WorkRadar.icons.checkCircle}</div>
        <div class="empty-state-title">Zero active dependency bottlenecks</div>
        <div class="empty-state-desc">Every teammate is clear to ship without waiting on external approvals or environments.</div>
      </div>`;
    }

    const rowH = 66;
    const W = 760;
    const H = Math.max(120, open.length * rowH + 34);

    const rows = open.map((b, idx) => {
      const m = getMember(b.blockedId);
      const cy = 34 + idx * rowH;
      const sevColor = b.severity === 'critical' ? '#DC2626' : b.severity === 'high' ? '#D97706' : '#2563EB';
      const targetShort = b.blockedBy.length > 26 ? b.blockedBy.slice(0, 25) + '…' : b.blockedBy;
      const impactShort = (b.downstreamImpact || '').length > 30 ? b.downstreamImpact.slice(0, 29) + '…' : (b.downstreamImpact || 'Delivery delay');
      const kindLabel = b.blockedByType === 'vendor' ? 'Vendor' : b.blockedByType === 'internal' ? 'Internal' : 'External Team';

      return `
        <g class="dep-node" data-action="open-detail" data-kind="blocker" data-id="${esc(b.id)}">
          <!-- Connector lines -->
          <path d="M 206 ${cy} L 288 ${cy}" stroke="${sevColor}" stroke-width="1.8" stroke-dasharray="4 3" />
          <polygon points="288,${cy - 4} 296,${cy} 288,${cy + 4}" fill="${sevColor}" />
          <path d="M 498 ${cy} L 542 ${cy}" stroke="var(--border-strong)" stroke-width="1.5" />
          <polygon points="542,${cy - 3.5} 549,${cy} 542,${cy + 3.5}" fill="var(--border-strong)" />

          <!-- Wait duration pill -->
          <rect x="220" y="${cy - 18}" width="58" height="15" rx="7.5" fill="var(--bg-surface)" stroke="${sevColor}" stroke-width="0.9" />
          <text x="249" y="${cy - 7.5}" text-anchor="middle" font-size="9" font-weight="700" fill="${sevColor}">${esc(b.duration)}</text>

          <!-- Blocked person node -->
          <rect x="14" y="${cy - 22}" width="192" height="44" rx="10" fill="var(--bg-surface)" stroke="var(--border-default)" stroke-width="1.2" />
          <circle cx="38" cy="${cy}" r="13" fill="${m.color}" />
          <text x="38" y="${cy + 3.8}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFFFFF">${esc(m.initials)}</text>
          <text x="58" y="${cy - 3}" font-size="11.5" font-weight="600" fill="var(--text-primary)">${esc(m.name)}</text>
          <text x="58" y="${cy + 11}" font-size="9.5" fill="var(--text-tertiary)">Blocked · Click to inspect</text>

          <!-- Blocker / Dependency node -->
          <rect x="298" y="${cy - 22}" width="200" height="44" rx="10" fill="var(--warning-bg)" stroke="var(--warning-border)" stroke-width="1.2" />
          <text x="310" y="${cy - 3}" font-size="11" font-weight="700" fill="var(--warning-text)">${esc(targetShort)}</text>
          <text x="310" y="${cy + 11}" font-size="9.5" fill="var(--text-secondary)">${esc(kindLabel)} · ${esc(b.severity.toUpperCase())}</text>

          <!-- Impact node -->
          <rect x="550" y="${cy - 20}" width="196" height="40" rx="9" fill="var(--bg-surface)" stroke="var(--border-default)" stroke-width="1.1" />
          <text x="562" y="${cy - 3}" font-size="9.5" font-weight="600" fill="var(--text-muted)">DOWNSTREAM IMPACT</text>
          <text x="562" y="${cy + 10}" font-size="10.2" font-weight="500" fill="var(--text-secondary)">${esc(impactShort)}</text>
        </g>
      `;
    }).join('');

    return `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;min-width:640px;height:auto;display:block;" role="img" aria-label="Team blocker dependency map">
        ${rows}
      </svg>
    `;
  }

  window.WorkRadar.charts = { renderPulseChart, renderDependencyMap };
})();

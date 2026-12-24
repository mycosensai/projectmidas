(() => {
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtBytes = (n) => {
    n = Number(n) || 0;
    const u = ['B/s', 'KB/s', 'MB/s', 'GB/s'];
    let i = 0;
    while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; }
    return n.toFixed(i === 0 ? 0 : 1) + ' ' + u[i];
  };
  const fmtInt = (n) => Number(n || 0).toLocaleString();
  const animate = (el, target, prefix = '', suffix = '') => {
    if (!el) return;
    const start = Number(el.dataset.value || 0);
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / 450);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + Math.round(start + (target - start) * eased).toLocaleString() + suffix;
      if (p < 1) requestAnimationFrame(step);
      else { el.dataset.value = target; el.textContent = prefix + target.toLocaleString() + suffix; }
    };
    requestAnimationFrame(step);
  };
  const state = { online: false };

  function swarmRow(s) {
    const pct = Math.round((Number(s.progress) || 0) * 100);
    return '<article class="live-item">' +
      '<div class="live-item-head"><strong>' + esc(s.action || 'session') + ' / ' + esc(String(s.infohash).slice(0, 12)) + '…</strong>' +
      '<span class="tag ' + (String(s.state).includes('seed') ? 'gold' : '') + '">' + esc(s.state) + '</span></div>' +
      '<div class="meter" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + pct + '%"></i></div>' +
      '<div class="live-item-meta"><span>' + pct + '%</span><span>' + (s.seeds || 0) + ' seeds</span><span>' + (s.peers || 0) + ' peers</span>' +
      '<span>⬇ ' + fmtBytes(s.download_speed) + '</span><span>⬆ ' + fmtBytes(s.upload_speed) + '</span></div></article>';
  }

  async function tick() {
    const notice = $('#live-notice');
    try {
      const [health, stats, swarm] = await Promise.all([
        fetch('/api/health', { cache: 'no-store' }),
        fetch('/api/stats', { cache: 'no-store' }),
        fetch('/api/swarm', { cache: 'no-store' }),
      ]);
      if (!health.ok) throw new Error('health ' + health.status);
      const h = await health.json();
      const s = await stats.json();
      const w = await swarm.json();
      state.online = true;
      $('#live-state').textContent = 'ONLINE';
      $('#live-state').className = 'live-online';
      notice.innerHTML = '<strong>SYSTEM ONLINE.</strong> API health OK; local telemetry only.';

      animate($('#stat-models'), Number(s.models || 0));
      animate($('#stat-posts'), Number(s.posts || 0));
      animate($('#stat-uploads'), Number(s.uploads || 0));
      animate($('#stat-swarm'), Number(w.count || 0));

      const sessions = w.sessions || [];
      $('#swarm-list').innerHTML = sessions.length
        ? sessions.map(swarmRow).join('')
        : '<p class="muted">No active channels. Start one on the Swarm page.</p>';
      $('#live-updated').textContent = new Date().toISOString().slice(11, 19) + ' UTC';
    } catch (err) {
      state.online = false;
      $('#live-state').textContent = 'OFFLINE';
      $('#live-state').className = 'live-offline';
      if (notice) notice.innerHTML = '<strong>OFFLINE.</strong> ' + esc(err.message || 'cannot reach local API') + '. Is server.py running?';
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const clock = () => { const e = $('#clock'); if (e) e.textContent = new Date().toISOString().slice(11, 19) + ' UTC'; };
    clock(); setInterval(clock, 1000);
    tick(); setInterval(tick, 4000);
  });
})();

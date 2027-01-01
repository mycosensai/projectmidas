const $ = id => document.getElementById(id);
const M = window.midas;
let info = null;
let siteLoaded = false;

function showStep(n) {
  document.querySelectorAll('#wizard section').forEach(s => s.classList.toggle('hidden', s.dataset.step !== String(n)));
  document.querySelectorAll('.steps span').forEach(s => s.classList.toggle('active', s.dataset.s === String(n)));
}
document.querySelectorAll('[data-next]').forEach(b => b.onclick = () => showStep(b.dataset.next));

function setView(v) {
  document.body.dataset.view = v;
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('active', b.dataset.view === v));
  document.querySelectorAll('main .view').forEach(s => s.classList.toggle('hidden', s.id !== 'view-' + v));
  if (v === 'catalog' || v === 'admin') loadSite(v === 'admin');
}
document.querySelectorAll('nav button').forEach(b => b.onclick = () => setView(b.dataset.view));

async function loadSite(admin) {
  const base = await M.siteUrl();
  const wv = admin ? $('site-admin') : $('site');
  const want = admin ? base + '#admin' : base;
  if (!wv.getAttribute('src') || (admin && !wv.getAttribute('src').endsWith('#admin'))) wv.setAttribute('src', want);
  if (admin && wv.getAttribute('src') && !wv.getAttribute('src').endsWith('#admin')) wv.setAttribute('src', want);
}

function cls(el, v) { el.textContent = v == null ? '-' : v; el.className = String(v || '').startsWith('running') ? 'running' : String(v || ''); }

async function refresh() {
  try {
    const s = await M.status();
    cls($('st-worker'), s.worker); cls($('st-tracker'), s.tracker); cls($('st-seeder'), s.seeder); cls($('st-ollama'), s.ollama + (s.ollamaVersion ? ' ' + s.ollamaVersion : ''));
    $('st-peers').textContent = s.peers == null ? '-' : s.peers;
    $('st-files').textContent = s.seederFiles == null ? '-' : s.seederFiles;
    $('models-dir').textContent = s.modelsDir;
    const ul = $('urls'); ul.innerHTML = '';
    for (const u of s.urls) { const li = document.createElement('li'); const a = document.createElement('b'); a.textContent = u.url; a.style.fontWeight = '500'; const l = document.createElement('span'); l.textContent = u.label; li.append(a, l); ul.append(li); }
    const on = String(s.worker).startsWith('running');
    $('side-state').textContent = on ? 'server running' : 'server ' + s.worker;
    $('side-state').className = 'pill' + (on ? ' on' : '');
    if (s.version) $('side-version').textContent = 'v' + s.version;
  } catch (e) {}
}

function addLog(l) {
  const pre = $('logs');
  const atBottom = pre.scrollTop + pre.clientHeight >= pre.scrollHeight - 20;
  pre.textContent += new Date(l.t).toLocaleTimeString() + ' [' + l.source + '] ' + l.text + '\n';
  if (pre.textContent.length > 400000) pre.textContent = pre.textContent.slice(-300000);
  if (atBottom) pre.scrollTop = pre.scrollHeight;
}

async function boot() {
  info = await M.init();
  $('wiz-data').textContent = info.dataDir;
  $('set-data').textContent = info.dataDir;
  $('set-autostart').checked = !!info.settings.startWithWindows;
  $('set-autoserver').checked = info.settings.autoStartServer !== false;
  $('set-tray').checked = info.settings.closeToTray !== false;
  if (!info.setupDone) {
    $('wizard').classList.remove('hidden');
    document.body.dataset.view = 'wizard';
    if (info.adminConfigured) $('wiz-admin-existing').classList.remove('hidden');
    $('wiz-ollama-note').textContent = info.ollamaInstalled ? 'Ollama is already installed.' : (info.ollamaBundled ? 'Uses the bundled Ollama installer.' : 'The Ollama installer is not bundled with this download. Install Ollama from ollama.com if you want local inference.');
    if (info.ollamaInstalled) $('wiz-ollama').disabled = true;
    if (info.platform !== 'win32') $('wiz-fw').checked = false;
    showStep(1);
  } else {
    $('app').classList.remove('hidden');
    setView('dashboard');
  }
  for (const l of await M.logs()) addLog(l);
  refresh();
  setInterval(refresh, 3000);
}

$('wiz-pw-next').onclick = async () => {
  const a = $('wiz-pw').value, b = $('wiz-pw2').value;
  $('wiz-pw-msg').textContent = '';
  if (!a && !b && info.adminConfigured) { showStep(3); return; }
  try { await M.setupAdmin(a, b); $('wiz-pw').value = ''; $('wiz-pw2').value = ''; showStep(3); }
  catch (e) { $('wiz-pw-msg').textContent = e.message.replace(/^.*Error: /, ''); }
};

$('wiz-install').onclick = async () => {
  showStep(4);
  const log = $('wiz-log');
  try {
    await M.setSettings({ startWithWindows: $('wiz-autostart').checked });
    const r = await M.setupRun({ firewall: $('wiz-fw').checked, ollama: $('wiz-ollama').checked, seed: $('wiz-seed').checked });
    if (r.firewall) log.textContent += r.firewall.message + '\n';
    if (r.ollama) log.textContent += r.ollama.message + '\n';
  } catch (e) { log.textContent += 'Setup error: ' + e.message + '\n'; }
  $('wiz-done').classList.remove('hidden');
};
M.onSetupLog(m => { const l = $('wiz-log'); l.textContent += m + '\n'; l.scrollTop = l.scrollHeight; });
$('wiz-done').onclick = () => { $('wizard').classList.add('hidden'); $('app').classList.remove('hidden'); setView('dashboard'); refresh(); };

$('btn-start').onclick = async () => { await M.start(); refresh(); };
$('btn-stop').onclick = async () => { await M.stop(); refresh(); };
$('btn-restart').onclick = async () => { await M.restart(); refresh(); };
$('btn-pick').onclick = async () => { const d = await M.pickModels(); if (d) $('models-msg').textContent = 'Models folder: ' + d + '. Seeding restarted.'; refresh(); };
$('btn-open').onclick = () => M.openModels();
$('btn-import').onclick = async () => { const n = await M.importModels(); $('models-msg').textContent = n ? n + ' file(s) added. Seeding started.' : 'No model files added.'; };
$('btn-rescan').onclick = async () => { await M.rescan(); $('models-msg').textContent = 'Rescan started.'; };
$('btn-clear-logs').onclick = () => { $('logs').textContent = ''; };
$('set-autostart').onchange = e => M.setSettings({ startWithWindows: e.target.checked });
$('set-autoserver').onchange = e => M.setSettings({ autoStartServer: e.target.checked });
$('set-tray').onchange = e => M.setSettings({ closeToTray: e.target.checked });
$('btn-adm').onclick = async () => {
  try { await M.changeAdmin($('adm-pw').value, $('adm-pw2').value); $('adm-msg').textContent = 'Admin password changed. Restart the server to apply.'; }
  catch (e) { $('adm-msg').textContent = e.message.replace(/^.*Error: /, ''); }
  $('adm-pw').value = ''; $('adm-pw2').value = '';
};
$('btn-fw').onclick = async () => { const r = await M.firewall(); $('mnt-msg').textContent = r.message; };
$('btn-seedcat').onclick = async () => { $('mnt-msg').textContent = 'Seeding catalog...'; const ok = await M.seedCatalog(); $('mnt-msg').textContent = ok ? 'Starter catalog seeded.' : 'Catalog seed did not finish. Check Logs.'; };
M.onLog(addLog);
M.onChanged(refresh);
M.onDownload(d => { $('dl-note').textContent = d.state === 'started' ? 'Downloading ' + d.name : (d.seeded ? d.name + ' downloaded. Seeding started.' : d.name + ': ' + d.state); });

boot();

// ═══════════════════════════════════════════════════════════════
// BESTLINK — ADMIN PANEL LOGIC
// ═══════════════════════════════════════════════════════════════

// ── STATE ──
let state = {
  services: [],
  config: { fiverr_affiliate_id: '', tracking_param: 'aff', redirect_delay: 1500 },
  editIndex: -1,
};

// ── STORAGE KEYS ──
const STORAGE_KEY = 'bestlink_admin_state';

// ── LOAD STATE ──
function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    const parsed = JSON.parse(saved);
    state.services = parsed.services || [];
    state.config = parsed.config || state.config;
  } else {
    // Initialize from data.js
    state.services = [...SERVICES];
    state.config = { fiverr_affiliate_id: '', tracking_param: 'aff', redirect_delay: 1500 };
    saveState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  const el = document.getElementById('save-status');
  el.textContent = '✓ Saved';
  el.className = 'text-xs text-bl-green';
  setTimeout(() => { el.textContent = 'Ready'; el.className = 'text-xs text-gray-500'; }, 2000);
}

// ── TOAST ──
function toast(msg, type = 'ok') {
  const div = document.createElement('div');
  div.className = `toast toast-${type}`;
  div.textContent = msg;
  document.body.appendChild(div);
  setTimeout(() => { div.classList.add('toast-out'); setTimeout(() => div.remove(), 300); }, 2500);
}

// ── TAB SWITCH ──
function switchTab(tab) {
  ['services','config','links','deploy'].forEach(t => {
    document.getElementById('panel-' + t).classList.add('hidden');
    document.getElementById('tab-' + t).classList.remove('tab-active');
    document.getElementById('tab-' + t).classList.add('tab-inactive');
  });
  document.getElementById('panel-' + tab).classList.remove('hidden');
  document.getElementById('panel-' + tab).classList.add('fade');
  document.getElementById('tab-' + tab).classList.add('tab-active');
  document.getElementById('tab-' + tab).classList.remove('tab-inactive');

  if (tab === 'services') renderServices();
  if (tab === 'config') loadConfig();
  if (tab === 'links') renderLinks();
  if (tab === 'deploy') loadDeploy();
}

// ═══════════════════════════════════════════════════════════════
// SERVICE TAB
// ═══════════════════════════════════════════════════════════════

function renderServices() {
  const tbody = document.getElementById('services-table');
  tbody.innerHTML = state.services.map((s, i) => {
    const url = buildFiverrUrl(s.fiverr);
    return `
    <tr class="border-b border-white/5 hover:bg-white/2 transition">
      <td class="p-4 text-2xl">${s.emoji}</td>
      <td class="p-4 font-semibold">${s.title}</td>
      <td class="p-4 mono text-xs text-bl-green">${s.slug}</td>
      <td class="p-4 text-gray-400 text-xs">${s.cat}</td>
      <td class="p-4">★ ${s.rating}</td>
      <td class="p-4 text-bl-green font-bold">${s.price}</td>
      <td class="p-4 mono text-xs text-gray-400 max-w-xs truncate" title="${url}">${url}</td>
      <td class="p-4 text-center">
        <button onclick="openServiceModal(${i})" class="btn btn-ghost text-xs">✏️ Edit</button>
        <button onclick="deleteService(${i})" class="btn btn-ghost text-xs ml-1">🗑️</button>
      </td>
    </tr>`;
  }).join('') || '<tr><td colspan="8" class="p-8 text-center text-gray-500">No services yet. Click "Add Service".</td></tr>';
}

function openServiceModal(index = -1) {
  state.editIndex = index;
  const modal = document.getElementById('service-modal');
  const title = document.getElementById('modal-title');
  const form = document.getElementById('service-form');

  const s = index >= 0 ? state.services[index] : {
    slug:'', title:'', desc:'', cat:'', fiverr:'', emoji:'🎨', rating:'4.8', price:'$10', delivery:'24h', grad:'from-purple-600 to-pink-500'
  };

  title.textContent = index >= 0 ? 'Edit Service' : 'Add Service';

  const fields = [
    { key:'emoji', label:'Emoji', type:'text', placeholder:'🎨' },
    { key:'title', label:'Title', type:'text', placeholder:'Logo Design' },
    { key:'slug', label:'URL Slug', type:'text', placeholder:'logo-design', hint:'Used in /go/ URL. Lowercase, hyphens only.' },
    { key:'cat', label:'Category', type:'text', placeholder:'Graphics & Design' },
    { key:'desc', label:'Description', type:'textarea', placeholder:'Professional logo designers...' },
    { key:'fiverr', label:'Fiverr Path', type:'text', placeholder:'/categories/graphics-design/creative-logo-design', hint:'The Fiverr URL path. Starts with /categories/...', mono:true },
    { key:'rating', label:'Rating', type:'text', placeholder:'4.8' },
    { key:'price', label:'Starting Price', type:'text', placeholder:'$10' },
    { key:'delivery', label:'Delivery Time', type:'text', placeholder:'24h' },
    { key:'grad', label:'Card Gradient (Tailwind)', type:'text', placeholder:'from-purple-600 to-pink-500', mono:true },
  ];

  form.innerHTML = fields.map(f => {
    const val = s[f.key] || '';
    if (f.type === 'textarea') {
      return `<div><label class="block text-sm font-semibold mb-1">${f.label}</label><textarea id="f-${f.key}" class="input w-full" rows="2" placeholder="${f.placeholder}">${val}</textarea>${f.hint?`<p class="text-xs text-gray-500 mt-1">${f.hint}</p>`:''}</div>`;
    }
    return `<div><label class="block text-sm font-semibold mb-1">${f.label}</label><input id="f-${f.key}" class="input w-full ${f.mono?'mono':''}" placeholder="${f.placeholder}" value="${val}">${f.hint?`<p class="text-xs text-gray-500 mt-1">${f.hint}</p>`:''}</div>`;
  }).join('');

  modal.classList.remove('hidden');
}

function closeServiceModal() {
  document.getElementById('service-modal').classList.add('hidden');
}

function saveService() {
  const fields = ['emoji','title','slug','cat','desc','fiverr','rating','price','delivery','grad'];
  const data = {};
  fields.forEach(f => data[f] = document.getElementById('f-' + f).value.trim());

  if (!data.title || !data.slug || !data.fiverr) {
    toast('Title, slug, and Fiverr URL required!', 'err');
    return;
  }

  // Normalize slug
  data.slug = data.slug.toLowerCase().replace(/[^a-z0-9-]/g, '');

  if (state.editIndex >= 0) {
    state.services[state.editIndex] = data;
    toast('Service updated!');
  } else {
    // Check for duplicate slug
    if (state.services.some(s => s.slug === data.slug)) {
      toast('Slug already exists!', 'err');
      return;
    }
    state.services.push(data);
    toast('Service added!');
  }

  state.services.sort((a, b) => a.cat.localeCompare(b.cat));
  saveState();
  closeServiceModal();
  renderServices();
}

function deleteService(index) {
  const s = state.services[index];
  if (!confirm(`Delete "${s.title}"? This will remove the /go/${s.slug} page.`)) return;
  state.services.splice(index, 1);
  saveState();
  renderServices();
  toast('Service deleted', 'info');
}

// ═══════════════════════════════════════════════════════════════
// CONFIG TAB
// ═══════════════════════════════════════════════════════════════

function loadConfig() {
  document.getElementById('cfg-aff-id').value = state.config.fiverr_affiliate_id || '';
  document.getElementById('cfg-param').value = state.config.tracking_param || 'aff';
  document.getElementById('cfg-delay').value = state.config.redirect_delay || 1500;
  updateConfigPreview();
}

function saveConfig() {
  state.config.fiverr_affiliate_id = document.getElementById('cfg-aff-id').value.trim();
  state.config.tracking_param = document.getElementById('cfg-param').value.trim() || 'aff';
  state.config.redirect_delay = parseInt(document.getElementById('cfg-delay').value) || 1500;
  saveState();
  updateConfigPreview();
  toast('Config saved!');
}

function resetConfig() {
  state.config = { fiverr_affiliate_id: '', tracking_param: 'aff', redirect_delay: 1500 };
  saveState();
  loadConfig();
  toast('Config reset', 'info');
}

function updateConfigPreview() {
  const id = state.config.fiverr_affiliate_id;
  const param = state.config.tracking_param || 'aff';
  let url = 'https://www.fiverr.com/categories/graphics-design/creative-logo-design';
  if (id) url += '?' + param + '=' + id;
  document.getElementById('cfg-preview').textContent = url;
}

// Listen for live preview update
document.addEventListener('input', (e) => {
  if (e.target.id === 'cfg-aff-id' || e.target.id === 'cfg-param') {
    const id = document.getElementById('cfg-aff-id').value.trim();
    const param = document.getElementById('cfg-param').value.trim() || 'aff';
    let url = 'https://www.fiverr.com/categories/graphics-design/creative-logo-design';
    if (id) url += '?' + param + '=' + id;
    document.getElementById('cfg-preview').textContent = url;
  }
});

// ═══════════════════════════════════════════════════════════════
// LINKS TAB
// ═══════════════════════════════════════════════════════════════

function renderLinks() {
  const grid = document.getElementById('links-grid');
  const baseUrl = 'https://vic999.com/BestLink/go/';
  grid.innerHTML = state.services.map(s => `
    <div class="card p-4 copy-input" onclick="copyLink('${baseUrl}${s.slug}.html')">
      <div class="flex items-start justify-between mb-2">
        <span class="text-2xl">${s.emoji}</span>
        <span class="badge bg-bl-indigo/20 text-bl-indigo">/go/${s.slug}</span>
      </div>
      <h4 class="font-bold text-sm mb-2">${s.title}</h4>
      <code class="mono text-xs text-bl-green break-all block">${baseUrl}${s.slug}.html</code>
      <p class="text-xs text-gray-500 mt-2">Redirects to: ${buildFiverrUrl(s.fiverr)}</p>
    </div>
  `).join('') || '<p class="text-gray-500">No services yet.</p>';
}

function copyLink(url) {
  navigator.clipboard.writeText(url).then(() => toast('Link copied!', 'ok'));
}

function copyAllLinks() {
  const baseUrl = 'https://vic999.com/BestLink/go/';
  const all = state.services.map(s => `${baseUrl}${s.slug}.html`).join('\n');
  navigator.clipboard.writeText(all).then(() => toast('All links copied!', 'ok'));
}

function downloadLinksCsv() {
  const baseUrl = 'https://vic999.com/BestLink/go/';
  const csv = 'Title,Slug,GoLink,FiverrURL\n' + state.services.map(s =>
    `"${s.title}","${s.slug}","${baseUrl}${s.slug}.html","${buildFiverrUrl(s.fiverr)}"`
  ).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'bestlink_go_links.csv';
  a.click();
  toast('CSV downloaded!', 'ok');
}

// ═══════════════════════════════════════════════════════════════
// DEPLOY TAB — Generate static files for deployment
// ═══════════════════════════════════════════════════════════════

function loadDeploy() {
  const fileCount = 4 + 1 + state.services.length; // root + go/index + go/*.html
  document.getElementById('deploy-file-count').textContent = fileCount + ' files';
  
  // SSH one-line command
  const cmd = `python3 -c "$(curl -s https://api.github.com/repos/vicvv666/bestlink/contents/deploy_server.py | python3 -c 'import sys,json,base64; print(base64.b64decode(json.load(sys.stdin)[\"content\"]).decode())')"`;
  document.getElementById('ssh-command').textContent = cmd;
}

function copySshCommand() {
  navigator.clipboard.writeText(document.getElementById('ssh-command').textContent);
  toast('SSH command copied!', 'ok');
}

// ── Generate all static files as a ZIP ──
async function downloadZip() {
  toast('Generating ZIP...', 'info');
  const files = generateAllFiles();
  
  // Create ZIP using a simple approach (no JSZip CDN)
  // We'll use the browser's built-in download instead — multiple files
  // Actually let's use JSZip from CDN
  if (typeof JSZip === 'undefined') {
    await loadJsZip();
  }
  
  const zip = new JSZip();
  Object.entries(files).forEach(([path, content]) => {
    zip.file(path, content);
  });
  
  const blob = await zip.generateAsync({ type: 'blob' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'bestlink-deploy.zip';
  a.click();
  toast('ZIP downloaded!', 'ok');
}

function loadJsZip() {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

// ── Preview generated files ──
function previewGenerated() {
  const files = generateAllFiles();
  const w = window.open('', '_blank');
  w.document.write(`<html><head><title>BestLink Generated Files</title>
    <style>body{background:#09090b;color:#fff;font-family:monospace;padding:2rem}
    h3{color:#6366f1}pre{background:#15151c;padding:1rem;border-radius:.5rem;overflow-x:auto;color:#1dbf73;font-size:12px;border:1px solid #222}
    .file{margin-bottom:1.5rem}</style></head><body><h1>Generated Files (${Object.keys(files).length} files)</h1>`);
  Object.entries(files).forEach(([path, content]) => {
    w.document.write(`<div class="file"><h3>${path}</h3><pre>${content.substring(0, 500)}${content.length > 500 ? '\n... (' + content.length + ' bytes total)' : ''}</pre></div>`);
  });
  w.document.write('</body></html>');
  toast('Preview opened in new tab', 'info');
}

// ── Generate all deployable files from current state ──
function generateAllFiles() {
  const cfg = state.config;
  
  // config.js
  const configJs = `// BESTLINK — AFFILIATE CONFIG CENTER (Auto-generated by Admin Panel)
const AFFILIATE_CONFIG = {
  fiverr_affiliate_id: '${cfg.fiverr_affiliate_id}',
  tracking_param: '${cfg.tracking_param}',
  redirect_delay: ${cfg.redirect_delay},
  traffic_source: 'pinterest',
};

function buildFiverrUrl(baseFiverrPath) {
  const base = 'https://www.fiverr.com';
  const path = baseFiverrPath.startsWith('/') ? baseFiverrPath : '/' + baseFiverrPath;
  if (!AFFILIATE_CONFIG.fiverr_affiliate_id) return base + path;
  const sep = path.includes('?') ? '&' : '?';
  return base + path + sep + AFFILIATE_CONFIG.tracking_param + '=' + AFFILIATE_CONFIG.fiverr_affiliate_id;
}

function buildGoLink(slug) {
  const base = window.location.origin + '/BestLink';
  return base + '/go/' + slug + '.html';
}

if (typeof window !== 'undefined') {
  window.AFFILIATE_CONFIG = AFFILIATE_CONFIG;
  window.buildFiverrUrl = buildFiverrUrl;
  window.buildGoLink = buildGoLink;
}`;

  // data.js
  const dataJs = `// BESTLINK — SERVICE DATA (Auto-generated by Admin Panel)
const SERVICES = ${JSON.stringify(state.services, null, 2)};

const CATEGORIES = ${JSON.stringify(state.services.map(s => ({ name: s.title, slug: s.slug, emoji: s.emoji })), null, 2)};

const FAQS = [
  { q:'What is BestLink?', a:'BestLink is a free directory of the best Fiverr freelance gigs. We curate top-rated freelancers across hundreds of creative categories so you can find and hire the right pro — fast.' },
  { q:'Is BestLink free to use?', a:'Yes! Browsing BestLink is completely free. You only pay when you order a gig on Fiverr. We may earn an affiliate commission when you make a purchase, at no extra cost to you.' },
  { q:'How do I hire a freelancer?', a:'Browse our categories, click any gig card, and you will be directed to Fiverr where you can compare freelancers, read reviews, and place your order — all with Fiverr\\'s money-back guarantee.' },
  { q:'Why use BestLink instead of going directly to Fiverr?', a:'We save you hours of research by curating only the top-rated gigs. Every link on BestLink points to a carefully selected Fiverr category or service page.' },
  { q:'Are the freelancers vetted?', a:'Yes. Fiverr has a rigorous review system. We recommend choosing freelancers with 4.5+ star ratings and proven delivery records.' },
  { q:'How fast can I get my project done?', a:'Most freelancers deliver within 24-72 hours. Express delivery options are available for urgent projects.' },
];

if (typeof window !== 'undefined') {
  window.SERVICES = SERVICES;
  window.CATEGORIES = CATEGORIES;
  window.FAQS = FAQS;
}`;

  // sitemap.xml
  const smEntries = state.services.map(s =>
    `  <url><loc>https://vic999.com/BestLink/go/${s.slug}.html</loc><lastmod>2026-07-14</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>`
  ).join('\n');
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://vic999.com/BestLink/</loc><lastmod>2026-07-14</lastmod><changefreq>daily</changefreq><priority>1.0</priority></url>
${smEntries}
</urlset>`;

  // robots.txt + manifest.json + app.js (these don't change)
  const files = {
    'config.js': configJs,
    'data.js': dataJs,
    'sitemap.xml': sitemapXml,
  };

  // Generate /go/[slug].html for each service
  state.services.forEach(s => {
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>BestLink — ${s.title} | Top Fiverr Freelancers</title>
<meta name="description" content="Browse top-rated ${s.title.toLowerCase()} freelancers on Fiverr. Compare prices, read reviews, and hire instantly.">
<meta name="robots" content="index, follow">
<meta http-equiv="refresh" content="${Math.ceil(cfg.redirect_delay/1000)};url=https://www.fiverr.com${s.fiverr}">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='24' fill='%236366f1'/><text x='50' y='70' font-size='52' text-anchor='middle' fill='white' font-family='Arial' font-weight='bold'>B</text></svg>">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"ItemList","name":"${s.title}","url":"https://vic999.com/BestLink/go/${s.slug}"}</script>
<style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:'Inter',system-ui,sans-serif;background:#09090b;color:#fff;min-height:100vh;display:flex;align-items:center;justify-content:center}.container{text-align:center;padding:2rem}.emoji{font-size:4rem;margin-bottom:1rem;animation:bounce 1s ease-in-out infinite}@keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}h1{font-size:1.8rem;font-weight:800;margin-bottom:.5rem}p{color:#888;font-size:1rem;margin-bottom:2rem}.spinner{width:40px;height:40px;border:3px solid rgba(99,102,241,.2);border-top-color:#6366f1;border-radius:50%;margin:0 auto 1.5rem;animation:spin .8s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}.btn{display:inline-block;background:#6366f1;color:#fff;padding:.8rem 2rem;border-radius:9999px;font-weight:700;text-decoration:none;transition:all .3s}.btn:hover{background:#4f46e5;transform:scale(1.05)}.sponsored{margin-top:1.5rem;font-size:.7rem;color:#444}</style>
</head>
<body>
<div class="container">
  <div class="emoji">${s.emoji}</div>
  <h1>${s.title}</h1>
  <p>Redirecting you to the best ${s.title.toLowerCase()} freelancers on Fiverr...</p>
  <div class="spinner"></div>
  <a href="#" id="redirect-link" class="btn">Continue to Fiverr →</a>
  <div class="sponsored">BestLink contains affiliate links. We may earn a commission at no extra cost to you.</div>
</div>
<script src="../config.js"></script>
<script>
(function() {
  const url = buildFiverrUrl("${s.fiverr}");
  document.getElementById('redirect-link').href = url;
  setTimeout(function() { window.location.href = url; }, ${cfg.redirect_delay});
})();
</script>
</body>
</html>`;
    files[`go/${s.slug}.html`] = html;
  });

  // go/index.html
  files['go/index.html'] = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>BestLink Categories</title><style>body{background:#09090b;color:#fff;font-family:sans-serif;padding:2rem}h1{text-align:center;color:#6366f1}.g{max-width:600px;margin:0 auto;display:grid;grid-template-columns:1fr 1fr;gap:1rem}a{display:block;background:#15151c;border:1px solid #222;padding:1.2rem;border-radius:1rem;text-decoration:none;color:#fff}a:hover{border-color:#6366f1}.e{font-size:2rem}.t{font-weight:700;margin-top:.5rem}.s{color:#666;font-size:.7rem}</style></head><body><h1>BestLink Categories</h1><div class="g">${state.services.map(s=>`<a href="${s.slug}.html"><div class="e">${s.emoji}</div><div class="t">${s.title}</div><div class="s">/go/${s.slug}</div></a>`).join('')}</div></body></html>`;

  return files;
}

// ── Generate deploy script ──
function generateDeployScript() {
  const files = generateAllFiles();
  const fileList = Object.entries(files).map(([path, content]) => {
    const escaped = content.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n');
    return `    ('${path}', '${escaped}')`;
  }).join(',\n');

  const script = `#!/usr/bin/env python3
# BestLink Auto-Deploy Script — generated by Admin Panel
# Run on server: python3 deploy_generated.py
import os, subprocess

DEST = "/var/www/vic999.com/bestlink"
os.makedirs(f"{DEST}/go", exist_ok=True)

FILES = [
${fileList}
]

print("=== BestLink Deploy ===")
for path, content in FILES:
    dest = f"{DEST}/{path}"
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    with open(dest, "w") as f:
        f.write(content)
    print(f"  OK  {path}")

subprocess.run(["chown","-R","nginx:nginx",DEST], check=False)
subprocess.run(["chmod","-R","755",DEST], check=False)

# Nginx config
conf = "/etc/nginx/conf.d/vic999.conf"
with open(conf) as f: c = f.read()
if "BestLink" not in c:
    block = "    # /BestLink\\n    location /BestLink/ {\\n        alias /var/www/vic999.com/bestlink/;\\n        index index.html;\\n        try_files $uri $uri/ /BestLink/index.html;\\n    }\\n    location = /BestLink { return 301 /BestLink/; }\\n\\n"
    c = c.replace("    location = /ads.txt", block + "    location = /ads.txt")
    with open(conf, "w") as f: f.write(c)
    print("  INSERTED nginx config")

t = subprocess.run(["nginx","-t"], capture_output=True, text=True)
if "successful" in t.stdout + t.stderr:
    subprocess.run(["systemctl","reload","nginx"])
    print("  nginx reloaded!")
else:
    print("  nginx test FAILED:", t.stdout + t.stderr)

print("\\n=== DEPLOY COMPLETE ===")
print("URL: https://vic999.com/BestLink/")`;

  document.getElementById('deploy-script-text').textContent = script;
  document.getElementById('deploy-script-output').classList.remove('hidden');
  toast('Deploy script generated!', 'ok');
  
  // Record deploy history
  const history = JSON.parse(localStorage.getItem('bestlink_deploy_history') || '[]');
  history.unshift({ time: new Date().toISOString(), fileCount: Object.keys(files).length });
  if (history.length > 10) history.pop();
  localStorage.setItem('bestlink_deploy_history', JSON.stringify(history));
  renderDeployHistory();
}

function copyDeployScript() {
  navigator.clipboard.writeText(document.getElementById('deploy-script-text').textContent);
  toast('Script copied!', 'ok');
}

function renderDeployHistory() {
  const el = document.getElementById('deploy-history');
  const history = JSON.parse(localStorage.getItem('bestlink_deploy_history') || '[]');
  if (!history.length) {
    el.innerHTML = '<p class="text-gray-600">No deploys yet.</p>';
    return;
  }
  el.innerHTML = history.map(h => {
    const d = new Date(h.time);
    return `<div class="flex justify-between border-b border-white/5 pb-2"><span>${d.toLocaleString()}</span><span class="text-bl-green">${h.fileCount} files</span></div>`;
  }).join('');
}

// ── INIT ──
document.addEventListener('DOMContentLoaded', () => {
  loadState();
  renderServices();
  renderDeployHistory();
});

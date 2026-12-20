const STORE = 'nova-circuitlab-workspace-v01';

const modules = {
  planning: ['Planning Studio', 'Define project goals, input/output requirements, power limits, constraints and safety notes.'],
  creation: ['Creation Studio', 'Develop and customize engineering building blocks and project-specific designs.'],
  components: ['Component Library', 'Organize electronic components, specifications, ratings, suppliers and datasheets.'],
  designer: ['Circuit Designer', 'Arrange components, connect nodes and prepare a circuit schematic.'],
  simulation: ['Simulation Lab', 'Configure analyses, run the simulation engine and inspect waveforms and results.'],
  testing: ['Testing Center', 'Validate design rules, verify requirements and record test evidence.'],
  reports: ['Reports Center', 'Prepare bill of materials, project summaries, test evidence and engineering reports.'],
  projects: ['Project Manager', 'Manage project records, stages, revisions and project files.']
};

const STAGES = ['Planning', 'Designing', 'Assembling', 'Simulation', 'Testing', 'Completed'];
const STAGE_PROGRESS = {
  Planning: 15,
  Designing: 35,
  Assembling: 50,
  Simulation: 70,
  Testing: 85,
  Completed: 100
};

let projects = [
  {
    id: 'NOVA-001',
    name: 'Voltage Divider Demo',
    type: 'Electronics',
    stage: 'Simulation',
    description: 'Explore voltage division with a two-resistor circuit.',
    progress: 70,
    updated: 'Starter project',
    created: new Date().toISOString(),
    revisions: []
  },
  {
    id: 'NOVA-002',
    name: 'LED Indicator Circuit',
    type: 'Electronics',
    stage: 'Planning',
    description: 'Plan a simple LED indicator with current-limiting resistor.',
    progress: 15,
    updated: 'Starter project',
    created: new Date().toISOString(),
    revisions: []
  }
];

let activity = [];
let currentProject = null;

try {
  const saved = JSON.parse(localStorage.getItem(STORE) || 'null');
  if (saved && Array.isArray(saved.projects)) {
    projects = saved.projects.map(p => ({ ...p, revisions: Array.isArray(p.revisions) ? p.revisions : [] }));
    activity = Array.isArray(saved.activity) ? saved.activity : [];
  }
} catch (e) {}

const $ = id => document.getElementById(id);

function save() {
  try {
    localStorage.setItem(STORE, JSON.stringify({ projects, activity }));
  } catch (e) {
    toast('Could not save: browser storage may be full.');
  }
}

function toast(msg) {
  const t = $('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => t.classList.remove('show'), 2400);
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function stageClass(s) {
  return s === 'Completed' ? 'green' : s === 'Planning' ? 'amber' : s === 'Simulation' ? 'blue' : '';
}

function projectCard(p) {
  const pct = Math.max(0, Math.min(100, Number(p.progress) || 0));
  return `
    <article class="card project">
      <div class="project-top">
        <div class="project-icon">⌘</div>
        <span class="pill ${stageClass(p.stage)}">${esc(p.stage)}</span>
      </div>
      <div>
        <h3>${esc(p.name)}</h3>
        <p>${esc(p.type)} · ${esc(p.id)}</p>
        <p>${esc(p.description || 'No description added yet.')}</p>
      </div>
      <div>
        <div class="progress-label"><span>Project progress</span><b>${pct}%</b></div>
        <div class="progress"><i style="width:${pct}%"></i></div>
      </div>
      <div class="project-foot">
        <span>${esc(p.updated || 'Recently created')}</span>
        <button class="open-link" data-open="${esc(p.id)}">Open project →</button>
      </div>
    </article>
  `;
}

function render() {
  const grid = $('projectGrid');
  const all = $('allProjectGrid');
  if (grid) grid.innerHTML = projects.slice(0, 3).map(projectCard).join('') || '<div class="empty">No projects yet. Create your first engineering project.</div>';
  if (all) all.innerHTML = projects.map(projectCard).join('') || '<div class="empty">No projects found. Create your first project.</div>';

  const totalRevs = projects.reduce((sum, p) => sum + ((p.revisions || []).length), 0);
  $('totalStat').textContent = String(projects.length).padStart(2, '0');
  $('progressStat').textContent = String(projects.filter(p => p.stage !== 'Completed').length).padStart(2, '0');
  $('doneStat').textContent = String(projects.filter(p => p.stage === 'Completed').length).padStart(2, '0');
  $('revStat').textContent = String(totalRevs).padStart(2, '0');
  $('projectCount').textContent = `${projects.length} project${projects.length === 1 ? '' : 's'}`;

  $('activityList').innerHTML = (activity.slice(0, 5).map(a => `
    <div class="activity-row"><i class="dot"></i><div><b>${esc(a.title)}</b><small>${esc(a.when)}</small></div></div>
  `).join('')) || '<div class="activity-row"><i class="dot"></i><div><b>Workspace initialized</b><small>NOVA CircuitLab v0.1 is ready for project work.</small></div></div>';

  document.querySelectorAll('[data-open]').forEach(b => {
    b.onclick = () => openProject(b.dataset.open);
  });
}

function log(title) {
  activity.unshift({ title, when: new Date().toLocaleString() });
  activity = activity.slice(0, 12);
  save();
}

function showView(name) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  const el = $('view-' + name);
  if (el) el.classList.add('active');
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('active', b.dataset.view === name));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderDetail(p) {
  $('detailTitle').textContent = p.name;
  $('detailSub').textContent = `${p.id} · ${p.type} · ${p.stage} (${p.progress}%)`;
  $('detailName').textContent = p.name;
  $('detailDescription').textContent = p.description || 'No description added yet.';

  const idx = Math.max(0, STAGES.indexOf(p.stage));
  $('stageBar').innerHTML = STAGES.map((st, i) => `
    <button type="button" class="stage-step ${i < idx ? 'done' : ''} ${i === idx ? 'current' : ''}" data-set-stage="${st}">${i + 1}. ${st}</button>
  `).join('');

  document.querySelectorAll('[data-set-stage]').forEach(btn => {
    btn.onclick = () => {
      const s = btn.dataset.setStage;
      p.stage = s;
      p.progress = STAGE_PROGRESS[s] ?? p.progress;
      p.updated = 'Updated just now';
      log(`Stage changed to ${s}: ${p.name}`);
      save();
      render();
      renderDetail(p);
      toast(`Stage updated to ${s}.`);
    };
  });

  const revs = p.revisions || [];
  $('revCount').textContent = `${revs.length} revision${revs.length === 1 ? '' : 's'}`;
  $('revList').innerHTML = revs.length
    ? revs.map((r, i) => `
      <div class="rev-row">
        <div>
          <b>${esc(r.ver)} · <span class="pill ${stageClass(r.stage)}">${esc(r.stage)}</span></b>
          <small>${esc(r.note || 'Saved snapshot')} — ${esc(r.when)}</small>
        </div>
        <div class="rev-actions">
          <span style="font-size:11px;color:var(--muted)">${Number(r.progress) || 0}%</span>
          <button type="button" class="btn sm" data-restore="${i}">Restore</button>
        </div>
      </div>
    `).join('')
    : '<div class="empty" style="padding:18px">No revisions saved yet.</div>';

  document.querySelectorAll('[data-restore]').forEach(btn => {
    btn.onclick = () => {
      const r = p.revisions[Number(btn.dataset.restore)];
      if (!r) return;
      p.stage = r.stage;
      p.progress = r.progress;
      p.updated = `Restored ${r.ver}`;
      log(`Restored ${r.ver} of ${p.name}`);
      save();
      render();
      renderDetail(p);
      toast(`Restored snapshot ${r.ver}.`);
    };
  });

  $('detailModules').innerHTML = Object.entries(modules).map(([k, v]) => `
    <button class="workspace" data-detail-go="${k}"><div class="wico">✧</div><b>${v[0]}</b><small>${v[1]}</small></button>
  `).join('');

  document.querySelectorAll('[data-detail-go]').forEach(b => {
    b.onclick = () => b.dataset.detailGo === 'projects' ? showView('projects') : openModule(b.dataset.detailGo);
  });
}

function openProject(id) {
  const p = projects.find(x => x.id === id);
  if (!p) return;
  currentProject = id;
  renderDetail(p);
  showView('detail');
}

function openModule(key) {
  const m = modules[key];
  if (!m) return;
  const proj = projects.find(p => p.id === currentProject);
  $('moduleTitle').textContent = m[0];
  $('moduleHeading').textContent = proj ? `${m[0]} · ${proj.name}` : m[0];
  $('moduleSub').textContent = currentProject ? `Project ${currentProject}` : 'General workspace';
  $('moduleDescription').textContent = m[1];
  if (window.NovaSim) window.NovaSim.mount(key === 'simulation');
  showView('module');
}

function openModal() {
  $('modal').classList.add('show');
  $('pName').focus();
}

function closeModal() {
  $('modal').classList.remove('show');
  $('projectForm').reset();
}

document.addEventListener('click', e => {
  const btn = e.target.closest('#saveRevBtn');
  if (!btn || !currentProject) return;
  const p = projects.find(x => x.id === currentProject);
  if (!p) return;
  p.revisions = p.revisions || [];
  const nextVer = `v1.${p.revisions.length}`;
  p.revisions.unshift({
    ver: nextVer,
    stage: p.stage,
    progress: p.progress,
    note: `Snapshot at ${p.stage} stage`,
    when: new Date().toLocaleString()
  });
  p.updated = `Saved ${nextVer}`;
  log(`Saved revision ${nextVer}: ${p.name}`);
  save();
  render();
  renderDetail(p);
  toast(`Revision ${nextVer} saved.`);
});

$('newBtn').onclick = openModal;
$('newBtn2').onclick = openModal;
$('cancelModal').onclick = closeModal;
$('modal').addEventListener('click', e => {
  if (e.target === $('modal')) closeModal();
});

$('projectForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('pName').value.trim();
  if (!name) return;
  const stage = $('pStage').value;
  const progress = STAGE_PROGRESS[stage] ?? 0;
  const nextNum = Math.max(0, ...projects.map(p => Number((p.id.match(/\d+/) || [])[0]) || 0)) + 1;
  const id = 'NOVA-' + String(nextNum).padStart(3, '0');
  projects.unshift({
    id,
    name,
    type: $('pType').value,
    stage,
    description: $('pDesc').value.trim(),
    progress,
    updated: 'Just created',
    created: new Date().toISOString(),
    revisions: [{
      ver: 'v1.0',
      stage,
      progress,
      note: 'Initial snapshot',
      when: new Date().toLocaleString()
    }]
  });
  log(`Created project: ${name}`);
  save();
  render();
  closeModal();
  toast('Project created successfully.');
});

$('nav').addEventListener('click', e => {
  const b = e.target.closest('[data-view]');
  if (!b) return;
  const v = b.dataset.view;
  if (modules[v] && v !== 'projects') openModule(v);
  else showView(v);
});

document.querySelectorAll('[data-go]').forEach(b => {
  b.addEventListener('click', () => b.dataset.go === 'projects' ? showView('projects') : openModule(b.dataset.go));
});

$('backProjects').onclick = () => showView('projects');
$('backModule').onclick = () => currentProject ? openProject(currentProject) : showView('dashboard');

$('searchProjects').addEventListener('input', filterProjects);
$('filterStage').addEventListener('change', filterProjects);

function filterProjects() {
  const q = $('searchProjects').value.toLowerCase();
  const s = $('filterStage').value;
  const list = projects.filter(p =>
    (p.name + ' ' + p.id + ' ' + p.type + ' ' + p.description).toLowerCase().includes(q) &&
    (!s || p.stage === s)
  );
  $('allProjectGrid').innerHTML = list.map(projectCard).join('') || '<div class="empty">No matching projects.</div>';
  document.querySelectorAll('[data-open]').forEach(b => {
    b.onclick = () => openProject(b.dataset.open);
  });
}

$('exportBtn').onclick = () => {
  const blob = new Blob([JSON.stringify({ app: 'NOVA CircuitLab', version: '0.1', projects, activity }, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'nova-circuitlab-projects.json';
  a.click();
  URL.revokeObjectURL(a.href);
  toast('Project data exported.');
};

$('importBtn').onclick = () => $('importFile').click();
$('importFile').onchange = async e => {
  const f = e.target.files[0];
  if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    if (!Array.isArray(data.projects)) throw Error();
    projects = data.projects.map(p => ({ ...p, revisions: Array.isArray(p.revisions) ? p.revisions : [] }));
    activity = Array.isArray(data.activity) ? data.activity : [];
    save();
    render();
    toast('Project data imported.');
  } catch (err) {
    toast('Invalid NOVA project JSON file.');
  }
  e.target.value = '';
};

render();

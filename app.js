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
  Planning: 15, Designing: 35, Assembling: 50,
  Simulation: 70, Testing: 85, Completed: 100
};

let projects = [
  {
    id: 'NOVA-001', name: 'Voltage Divider Demo', type: 'Electronics',
    stage: 'Simulation',
    description: 'Explore voltage division with a two-resistor circuit.',
    progress: 70, updated: 'Starter project',
    created: new Date().toISOString(), revisions: []
  },
  {
    id: 'NOVA-002', name: 'LED Indicator Circuit', type: 'Electronics',
    stage: 'Planning',
    description: 'Plan a simple LED indicator with current-limiting resistor.',
    progress: 15, updated: 'Starter project',
    created: new Date().toISOString(), revisions: []
  }
];

let activity = [];
let currentProject = null;

const $ = id => document.getElementById(id);

function normalizeProject(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) {
    throw new Error('Project record must be an object.');
  }

  const id = typeof p.id === 'string' ? p.id.trim() : '';
  const name = typeof p.name === 'string' ? p.name.trim() : '';
  const stage = STAGES.includes(p.stage) ? p.stage : 'Planning';

  if (!id || !name) throw new Error('Every project needs an ID and name.');

  const progressNumber = Number(p.progress);
  const progress = Number.isFinite(progressNumber)
    ? Math.max(0, Math.min(100, progressNumber))
    : STAGE_PROGRESS[stage];

  const revisions = Array.isArray(p.revisions)
    ? p.revisions.filter(r => r && typeof r === 'object' && !Array.isArray(r))
      .map((r, index) => ({
        ...r,
        ver: typeof r.ver === 'string' && r.ver.trim() ? r.ver : `v1.${index}`,
        stage: STAGES.includes(r.stage) ? r.stage : stage,
        progress: Number.isFinite(Number(r.progress))
          ? Math.max(0, Math.min(100, Number(r.progress)))
          : progress,
        note: typeof r.note === 'string' ? r.note : 'Saved snapshot',
        when: typeof r.when === 'string' ? r.when : 'Date not recorded',
        snapshot: r.snapshot && typeof r.snapshot === 'object' && !Array.isArray(r.snapshot)
          ? r.snapshot
          : null
      }))
    : [];

  return {
    ...p,
    id, name, stage, progress,
    type: typeof p.type === 'string' && p.type.trim() ? p.type : 'Uncategorized',
    description: typeof p.description === 'string' ? p.description : '',
    updated: typeof p.updated === 'string' ? p.updated : 'Imported project',
    created: typeof p.created === 'string' ? p.created : new Date().toISOString(),
    revisions
  };
}

function loadSavedData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (!saved || !Array.isArray(saved.projects)) return;

    const loaded = saved.projects.map(normalizeProject);
    const ids = loaded.map(p => p.id);
    if (new Set(ids).size !== ids.length) throw new Error('Duplicate project IDs.');

    projects = loaded;
    activity = Array.isArray(saved.activity)
      ? saved.activity.filter(a => a && typeof a.title === 'string')
        .map(a => ({ title: a.title, when: typeof a.when === 'string' ? a.when : '' }))
      : [];
  } catch (error) {
    console.error('NOVA saved data could not be loaded:', error);
    toast('Saved data could not be read. Existing browser data was left unchanged.');
  }
}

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
function logActivity(title) {
  activity.unshift({
    title,
    when: new Date().toLocaleString()
  });
  activity = activity.slice(0, 30);
  save();
}

function getProject(id) {
  return projects.find(p => p.id === id);
}

function getCurrentProject() {
  return getProject(currentProject);
}

function renderStats() {
  const total = projects.length;
  const completed = projects.filter(p => p.stage === 'Completed').length;
  const inProgress = total - completed;
  const revisions = projects.reduce((sum, p) => sum + p.revisions.length, 0);

  if ($('totalProjects')) $('totalProjects').textContent = total;
  if ($('progressStat')) $('progressStat').textContent = inProgress;
  if ($('completedStat')) $('completedStat').textContent = completed;
  if ($('revisionStat')) $('revisionStat').textContent = revisions;
}

function renderProjectCards(target, list = projects) {
  const el = $(target);
  if (!el) return;

  if (!list.length) {
    el.innerHTML = '<p class="empty-state">No projects found.</p>';
    return;
  }

  el.innerHTML = list.map(p => `
    <article class="project-card">
      <div class="project-card-top">
        <span class="project-id">${esc(p.id)}</span>
        <span class="status ${stageClass(p.stage)}">${esc(p.stage)}</span>
      </div>
      <h3>${esc(p.name)}</h3>
      <p>${esc(p.description)}</p>
      <div class="progress-track">
        <div class="progress-fill" style="width:${p.progress}%"></div>
      </div>
      <div class="project-card-bottom">
        <span>${p.progress}% complete</span>
        <button class="btn btn-small" data-open-project="${esc(p.id)}">Open Project</button>
      </div>
    </article>
  `).join('');
}

function renderActivity() {
  const el = $('activityList');
  if (!el) return;

  el.innerHTML = activity.length
    ? activity.slice(0, 8).map(a => `
        <div class="activity-item">
          <span>${esc(a.title)}</span>
          <small>${esc(a.when)}</small>
        </div>
      `).join('')
    : '<p class="empty-state">No recent activity.</p>';
}

function render() {
  renderStats();
  renderProjectCards('recentProjects', projects.slice(0, 3));
  renderProjectCards('allProjects', projects);
  renderActivity();
  renderProjectDetail();
}

function renderProjectDetail() {
  const p = getCurrentProject();
  const el = $('projectDetail');
  if (!el) return;

  if (!p) {
    el.innerHTML = '<p>Select a project to view its details.</p>';
    return;
  }

  el.innerHTML = `
    <div class="project-detail-header">
      <div>
        <span class="project-id">${esc(p.id)}</span>
        <h2>${esc(p.name)}</h2>
        <p>${esc(p.description)}</p>
      </div>
      <span class="status ${stageClass(p.stage)}">${esc(p.stage)}</span>
    </div>
    <div class="progress-track">
      <div class="progress-fill" style="width:${p.progress}%"></div>
    </div>
    <p>${p.progress}% complete</p>
    <label for="stageSelect">Project stage</label>
    <select id="stageSelect">
      ${STAGES.map(s => `
        <option value="${s}" ${s === p.stage ? 'selected' : ''}>${s}</option>
      `).join('')}
    </select>
    <label for="projectNote">Revision note</label>
    <textarea id="projectNote" placeholder="Describe your changes..."></textarea>
    <button class="btn" id="updateStageBtn">Update Stage</button>
    <button class="btn" id="saveRevBtn">Save Revision</button>
    <h3>Revision History</h3>
    <div id="revisionList">
      ${p.revisions.length ? p.revisions.map((r, i) => `
        <div class="revision-item">
          <div>
            <strong>${esc(r.ver)}</strong>
            <small>${esc(r.when)}</small>
            <p>${esc(r.note)}</p>
          </div>
          <button class="btn btn-small" data-restore-revision="${i}">Restore</button>
        </div>
      `).join('') : '<p>No revisions saved yet.</p>'}
    </div>
  `;

  $('stageSelect').addEventListener('change', e => {
    p.stage = e.target.value;
    p.progress = STAGE_PROGRESS[p.stage];
  });

  $('updateStageBtn').addEventListener('click', () => {
    p.stage = $('stageSelect').value;
    p.progress = STAGE_PROGRESS[p.stage];
    p.updated = new Date().toLocaleString();
    logActivity(`Updated ${p.name} stage to ${p.stage}`);
    save();
    render();
    toast('Project stage updated.');
  });

  $('saveRevBtn').addEventListener('click', () => {
    const next = p.revisions.length + 1;
    p.revisions.push({
      ver: `v1.${next}`,
      stage: p.stage,
      progress: p.progress,
      note: $('projectNote').value.trim() || 'Saved project snapshot',
      when: new Date().toLocaleString(),
      snapshot: {
        name: p.name,
        type: p.type,
        description: p.description,
        stage: p.stage,
        progress: p.progress
      }
    });
    logActivity(`Saved revision for ${p.name}`);
    save();
    render();
    toast('Revision saved.');
  });

  el.querySelectorAll('[data-restore-revision]').forEach(btn => {
    btn.addEventListener('click', () => {
      restoreRevision(Number(btn.dataset.restoreRevision));
    });
  });
}

function restoreRevision(index) {
  const p = getCurrentProject();
  if (!p || !p.revisions[index]) return;

  const r = p.revisions[index];
  p.stage = STAGES.includes(r.stage) ? r.stage : 'Planning';
  p.progress = Number.isFinite(Number(r.progress))
    ? Number(r.progress)
    : STAGE_PROGRESS[p.stage];

  if (r.snapshot) {
    if (typeof r.snapshot.name === 'string') p.name = r.snapshot.name;
    if (typeof r.snapshot.type === 'string') p.type = r.snapshot.type;
    if (typeof r.snapshot.description === 'string') p.description = r.snapshot.description;
  }

  p.updated = new Date().toLocaleString();
  logActivity(`Restored ${r.ver} for ${p.name}`);
  save();
  render();
  toast('Revision restored.');
}

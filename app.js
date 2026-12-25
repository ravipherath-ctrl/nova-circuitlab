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
    revisions,

    planning: p.planning && typeof p.planning === 'object' && !Array.isArray(p.planning)
      ? {
          goals: typeof p.planning.goals === 'string' ? p.planning.goals : '',
          requirements: typeof p.planning.requirements === 'string' ? p.planning.requirements : '',
          inputs: typeof p.planning.inputs === 'string' ? p.planning.inputs : '',
          outputs: typeof p.planning.outputs === 'string' ? p.planning.outputs : '',
          power: typeof p.planning.power === 'string' ? p.planning.power : '',
          constraints: typeof p.planning.constraints === 'string' ? p.planning.constraints : '',
          safety: typeof p.planning.safety === 'string' ? p.planning.safety : ''
        }
      : {
          goals: '',
          requirements: '',
          inputs: '',
          outputs: '',
          power: '',
          constraints: '',
 
          safety: ''
        },

    creation: p.creation && typeof p.creation === 'object' && !Array.isArray(p.creation)
      ? {
          components: Array.isArray(p.creation.components)
            ? p.creation.components
                .filter(part => part && typeof part === 'object')
                .map((part, index) => ({
                  id: typeof part.id === 'string' ? part.id : `part-${index + 1}`,
                  name: typeof part.name === 'string' ? part.name : '',
                  value: typeof part.value === 'string' ? part.value : '',
                  quantity: Math.max(1, Math.min(999, Number(part.quantity) || 1)),
                  purpose: typeof part.purpose === 'string' ? part.purpose : ''
                }))
                .filter(part => part.name.trim())
            : [],
          checklist: {
            goals: Boolean(p.creation.checklist?.goals),
            requirements: Boolean(p.creation.checklist?.requirements),
            components: Boolean(p.creation.checklist?.components),
            ratings: Boolean(p.creation.checklist?.ratings),
            safety: Boolean(p.creation.checklist?.safety),
            schematic: Boolean(p.creation.checklist?.schematic)
          },
          notes: typeof p.creation.notes === 'string' ? p.creation.notes : ''
        }
      : {
          components: [],
          checklist: {
            goals: false,
            requirements: false,
            components: false,
            ratings: false,
            safety: false,
            schematic: false
          },
          notes: ''
          },
    
    designer: p.designer && typeof p.designer === 'object'
      ? {
          components: Array.isArray(p.designer.components)
            ? p.designer.components
                .filter(part => part && typeof part === 'object')
                .map((part, index) => ({
                  id: String(part.id || `D${index + 1}`),
                  type: String(part.type || 'resistor'),
                  name: String(part.name || `R${index + 1}`),value: String(part.value || ''),
electricalPrimary: Number.isFinite(Number(part.electricalPrimary))
  ? Number(part.electricalPrimary)
  : getElectricalDefaults(part.type || 'resistor').primary,
electricalSecondary: Number.isFinite(Number(part.electricalSecondary))
  ? Number(part.electricalSecondary)
  : getElectricalDefaults(part.type || 'resistor').secondary,
x: Math.max(20, Math.min(880, Number(part.x) || 100)),
                  y: Math.max(20, Math.min(500, Number(part.y) || 100))
                }))
            : [],
          wires: Array.isArray(p.designer.wires)
            ? p.designer.wires
                .filter(w => w && typeof w === 'object')
                .map(w => ({
                  id: String(w.id || ''),
                  from: String(w.from || ''),
                  fromPin: ['left', 'right'].includes(w.fromPin)
                    ? w.fromPin : 'center',
                  to: String(w.to || ''),
                  toPin: ['left', 'right'].includes(w.toPin)
                    ? w.toPin : 'center'
                }))
            : []
        }
      : { components: [], wires: [] }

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
    </article>`;
}

function bindProjectOpenButtons() {
  document.querySelectorAll('[data-open]').forEach(b => {
    b.onclick = () => openProject(b.dataset.open);
  });
}

function render() {
  const grid = $('projectGrid');
  const all = $('allProjectGrid');
  if (grid) grid.innerHTML = projects.slice(0, 3).map(projectCard).join('') ||
    '<div class="empty">No projects yet. Create your first engineering project.</div>';
  if (all) all.innerHTML = projects.map(projectCard).join('') ||
    '<div class="empty">No projects found. Create your first project.</div>';

  const totalRevs = projects.reduce((sum, p) => sum + p.revisions.length, 0);
  $('totalStat').textContent = String(projects.length).padStart(2, '0');

  // "In progress" means all projects that have not reached Completed.
  $('progressStat').textContent = String(
    projects.filter(p => p.stage !== 'Completed').length
  ).padStart(2, '0');

  $('doneStat').textContent = String(
    projects.filter(p => p.stage === 'Completed').length
  ).padStart(2, '0');
  $('revStat').textContent = String(totalRevs).padStart(2, '0');
  $('projectCount').textContent = `${projects.length} project${projects.length === 1 ? '' : 's'}`;

  $('activityList').innerHTML = activity.slice(0, 5).map(a => `
    <div class="activity-row"><i class="dot"></i><div><b>${esc(a.title)}</b><small>${esc(a.when)}</small></div></div>
  `).join('') || '<div class="activity-row"><i class="dot"></i><div><b>Workspace initialized</b><small>NOVA CircuitLab v0.1 is ready for project work.</small></div></div>';

  bindProjectOpenButtons();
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

  // Keep navigation highlighting consistent for detail/module screens.
  const navView = name === 'detail' ? 'projects'
    : name === 'module' ? (currentModuleKey || '') : name;
  document.querySelectorAll('#nav button').forEach(b => {
    b.classList.toggle('active', b.dataset.view === navView);
  });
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
      p.progress = STAGE_PROGRESS[s];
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
  $('revList').innerHTML = revs.length ? revs.map((r, i) => `
    <div class="rev-row">
      <div>
        <b>${esc(r.ver)} · <span class="pill ${stageClass(r.stage)}">${esc(r.stage)}</span></b>
        <small>${esc(r.note || 'Saved snapshot')} — ${esc(r.when)}</small>
      </div>
      <div class="rev-actions">
        <span style="font-size:11px;color:var(--muted)">${Number(r.progress) || 0}%</span>
        <button type="button" class="btn sm" data-restore="${i}">Restore</button>
      </div>
    </div>`).join('') : '<div class="empty" style="padding:18px">No revisions saved yet.</div>';

  document.querySelectorAll('[data-restore]').forEach(btn => {
    btn.onclick = () => {
      const r = p.revisions[Number(btn.dataset.restore)];
      if (!r) return;

      // Restore the full project snapshot when available.
      if (r.snapshot) {
        const restored = normalizeProject({ ...r.snapshot, revisions: p.revisions });
        Object.assign(p, restored);
      } else {
        // Compatibility with revisions saved by the earlier v0.1 app.
        p.stage = STAGES.includes(r.stage) ? r.stage : p.stage;
        p.progress = Math.max(0, Math.min(100, Number(r.progress) || 0));
      }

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
    b.onclick = () => b.dataset.detailGo === 'projects'
      ? showView('projects') : openModule(b.dataset.detailGo);
  });
}

function openProject(id) {
  const p = projects.find(x => x.id === id);
  if (!p) return;
  currentProject = id;
  renderDetail(p);
  showView('detail');
}

let currentModuleKey = null;


function openModule(key) {
  const m = modules[key];
  if (!m) return;

  currentModuleKey = key;
  const proj = projects.find(p => p.id === currentProject);

  $('moduleTitle').textContent = m[0];
  $('moduleHeading').textContent = proj
    ? `${m[0]} · ${proj.name}`
    : m[0];

  $('moduleSub').textContent = proj
    ? `Project ${currentProject}`
    : 'General workspace';

  $('moduleDescription').textContent = m[1];

  // Hide all special module areas.
  $('planningStudio').style.display = 'none';
  $('creationStudio').style.display = 'none';
  $('componentLibrary').style.display = 'none';
  $('circuitDesigner').style.display = 'none';
  $('simLab').style.display = 'none';
  $('modulePlaceholder').style.display = 'block';
  $('testingStudio').style.display = 'none';
  
  if (key === 'planning') {
    $('planningStudio').style.display = 'block';
    $('modulePlaceholder').style.display = 'none';
    renderPlanning();
  }

  if (key === 'creation') {
    $('creationStudio').style.display = 'block';
    $('modulePlaceholder').style.display = 'none';
    renderCreation();
  }

  if (key === 'components') {
    $('componentLibrary').style.display = 'block';
    $('modulePlaceholder').style.display = 'none';
    renderComponentLibrary();
  }

  if (key === 'designer') {
    $('circuitDesigner').style.display = 'block';
    $('modulePlaceholder').style.display = 'none';
    renderDesigner();
  }
  if (key === 'testing') {
  $('testingStudio').style.display = 'block';
  $('modulePlaceholder').style.display = 'none';
  renderTestingCenter();
}
  if (key === 'simulation' && window.NovaSim) {
    window.NovaSim.mount(true);
  }

  showView('module');
}

const NOVA_COMPONENTS = [
  {
    id: 'resistor',
    name: 'Resistor',
    type: 'resistor',
    category: 'passive',
    description: 'Limits current and divides voltage.',
    rating: 'Resistance: Ω | Tolerance: %'
  },
  {
    id: 'capacitor',
    name: 'Capacitor',
    type: 'capacitor',
    category: 'passive',
    description: 'Stores electrical energy in an electric field.',
    rating: 'Capacitance: F | Voltage: V'
  },
  {
    id: 'led',
    name: 'LED',
    type: 'led',
    category: 'semiconductor',
    description: 'Emits light when forward biased.',
    rating: 'Forward voltage: V | Current: A'
  },
  {
    id: 'battery',
    name: 'DC Battery',
    type: 'battery',
    category: 'power',
    description: 'Provides DC electrical energy.',
    rating: 'Output voltage: V'
  },
  {
    id: 'ground',
    name: 'Ground',
    type: 'ground',
    category: 'power',
    description: 'Provides the circuit reference node.',
    rating: 'Reference voltage: V'
  }
];

let selectedLibraryComponent = null;

function renderComponentLibrary() {
  const search = $('librarySearch').value.toLowerCase().trim();
  const category = $('libraryCategory').value;

  const filtered = NOVA_COMPONENTS.filter(component => {
    const matchesSearch =
      (component.name + ' ' + component.description)
      .toLowerCase().includes(search);

    const matchesCategory =
      category === 'all' || component.category === category;

    return matchesSearch && matchesCategory;
  });

  $('libraryCount').textContent =
    `${filtered.length} Components`;

  $('libraryGrid').innerHTML = filtered.length
    ? filtered.map(component => `
      <div class="creation-component">
        <div>
          <b>${esc(component.name)}</b>
          <small>${esc(component.description)}</small>
          <small>${esc(component.rating)}</small>
        </div>
        <button class="btn sm"
          type="button"
          data-library-select="${component.id}">
          View Details
        </button>
      </div>
    `).join('')
    : '<div class="empty">No matching components found.</div>';

  document.querySelectorAll('[data-library-select]').forEach(button => {
    button.onclick = () => {
      selectLibraryComponent(button.dataset.librarySelect);
    };
  });
}

function selectLibraryComponent(id) {
  const component = NOVA_COMPONENTS.find(item => item.id === id);
  if (!component) return;

  selectedLibraryComponent = component;

  $('libraryDetails').innerHTML = `
    <h3>${esc(component.name)}</h3>
    <p>${esc(component.description)}</p>
    <p><b>Category:</b> ${esc(component.category)}</p>
    <p><b>Specifications:</b> ${esc(component.rating)}</p>
  `;

  $('libraryAddBtn').disabled = false;
  $('libraryStatus').textContent =
    `${component.name} selected.`;
}

$('librarySearch').addEventListener('input', renderComponentLibrary);
$('libraryCategory').addEventListener('change', renderComponentLibrary);

$('libraryAddBtn').addEventListener('click', () => {
  if (!selectedLibraryComponent) return;

  const component = selectedLibraryComponent;

  openModule('designer');
  designerTool = component.type;

  $('designerStatus').textContent =
    `${component.name} selected from Component Library. Tap the canvas to place it.`;

  toast(`${component.name} ready to add to circuit.`);
});

function renderPlanning() {
  const select = $('planningProjectSelect');
  const form = $('planningForm');
  const empty = $('planningEmpty');

  // Select a valid project.
  if (!projects.some(p => p.id === currentProject)) {
    currentProject = projects.length ? projects[0].id : null;
  }

  select.innerHTML = projects.map(p =>
    `<option value="${esc(p.id)}">${esc(p.name)} · ${esc(p.id)}</option>`
  ).join('');

  select.value = currentProject || '';

  const project = projects.find(p => p.id === currentProject);
  const hasProject = Boolean(project);

  form.style.display = hasProject ? 'block' : 'none';
  empty.style.display = hasProject ? 'none' : 'block';

  if (!project) return;

  const data = project.planning || {};

  $('planGoals').value = data.goals || '';
  $('planRequirements').value = data.requirements || '';
  $('planInputs').value = data.inputs || '';
  $('planOutputs').value = data.outputs || '';
  $('planPower').value = data.power || '';
  $('planConstraints').value = data.constraints || '';
  $('planSafety').value = data.safety || '';
}

// Change the active project.
$('planningProjectSelect').addEventListener('change', e => {
  currentProject = e.target.value || null;
  openModule('planning');
});

// Save planning information.
$('planningForm').addEventListener('submit', e => {
  e.preventDefault();

  const project = projects.find(p => p.id === currentProject);

  if (!project) {
    toast('Create a project before saving planning.');
    return;
  }

  project.planning = {
    goals: $('planGoals').value.trim(),
    requirements: $('planRequirements').value.trim(),
    inputs: $('planInputs').value.trim(),
    outputs: $('planOutputs').value.trim(),
    power: $('planPower').value.trim(),
    constraints: $('planConstraints').value.trim(),
    safety: $('planSafety').value.trim()
  };

  project.updated = 'Planning saved';

  log(`Planning saved: ${project.name}`);
  save();
  render();

  toast('Planning saved for this project.');
});

const CREATION_CHECKS = [
  ['goals', 'Review project goals'],
  ['requirements', 'Confirm functional requirements'],
  ['components', 'Identify required components'],
  ['ratings', 'Check component ratings'],
  ['safety', 'Review power limits and safety'],
  ['schematic', 'Prepare circuit schematic']
];

function renderCreation() {
  const select = $('creationProjectSelect');
  const form = $('componentForm');
  const empty = $('creationEmpty');

  if (!projects.some(p => p.id === currentProject)) {
    currentProject = projects.length ? projects[0].id : null;
  }

  select.innerHTML = projects.map(p =>
    `<option value="${esc(p.id)}">${esc(p.name)} · ${esc(p.id)}</option>`
  ).join('');

  select.value = currentProject || '';

  const project = projects.find(p => p.id === currentProject);
  const hasProject = Boolean(project);

  empty.style.display = hasProject ? 'none' : 'block';
  form.style.display = hasProject ? 'block' : 'none';
  $('saveCreationBtn').disabled = !hasProject;

  if (!project) {
    $('creationPlanningSummary').innerHTML =
      '<div class="empty">Create a project to begin.</div>';
    $('creationComponentList').innerHTML =
      '<div class="empty">No project selected.</div>';
    $('creationChecklist').innerHTML = '';
    $('creationNotes').value = '';
    return;
  }

  if (!project.creation) {
    project.creation = {
      components: [],
      checklist: {},
      notes: ''
    };
  }

  const plan = project.planning || {};

  const summaryItems = [
    ['Project Goals', plan.goals],
    ['Requirements', plan.requirements],
    ['Inputs', plan.inputs],
    ['Outputs', plan.outputs],
    ['Power Limits', plan.power],
    ['Design Constraints', plan.constraints],
    ['Safety Notes', plan.safety]
  ];

  const hasPlanning = summaryItems.some(item =>
    String(item[1] || '').trim()
  );

  $('creationPlanningSummary').innerHTML = hasPlanning
    ? summaryItems.map(item => `
        <div class="creation-summary-item">
          <b>${esc(item[0])}</b>
          <p>${esc(item[1] || 'Not specified yet.')}</p>
        </div>
      `).join('')
    : '<div class="empty">No planning information yet. Add details in Planning Studio.</div>';

  const parts = project.creation.components || [];

  $('creationComponentList').innerHTML = parts.length
    ? parts.map(part => `
        <div class="creation-part">
          <div>
            <b>${esc(part.name)}</b>
            <small>
              ${esc(part.value || 'Value not specified')}
              · Qty: ${part.quantity}
            </small>
            <small>${esc(part.purpose || 'Purpose not specified')}</small>
          </div>
          <button type="button" class="btn sm"
            data-remove-part="${esc(part.id)}">Remove</button>
        </div>
      `).join('')
    : '<div class="empty">No components added yet.</div>';

  const checks = project.creation.checklist || {};

  $('creationChecklist').innerHTML = CREATION_CHECKS.map(([key, label]) => `
    <label class="creation-check">
      <input type="checkbox"
        data-creation-check="${key}"
        ${checks[key] ? 'checked' : ''}>
      <span>${esc(label)}</span>
    </label>
  `).join('');

  $('creationNotes').value = project.creation.notes || '';
  $('creationSaveStatus').textContent = 'Remember to save your design record.';
}


// Change active Creation Studio project.
$('creationProjectSelect').addEventListener('change', e => {
  currentProject = e.target.value || null;
  openModule('creation');
});


// Add a component to the active project.
$('componentForm').addEventListener('submit', e => {
  e.preventDefault();

  const project = projects.find(p => p.id === currentProject);

  if (!project) {
    toast('Create a project before adding components.');
    return;
  }

  const name = $('newPartName').value.trim();

  if (!name) {
    toast('Enter a component name.');
    return;
  }

  const quantity = Number($('newPartQty').value);

  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 999) {
    toast('Quantity must be between 1 and 999.');
    return;
  }

  if (!project.creation) {
    project.creation = {
      components: [],
      checklist: {},
      notes: ''
    };
  }

  project.creation.components.push({
    id: `part-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
    name,
    value: $('newPartValue').value.trim(),
    quantity,
    purpose: $('newPartPurpose').value.trim()
  });

  project.updated = 'Components updated';

  log(`Component added to ${project.name}`);
  save();

  $('componentForm').reset();
  $('newPartQty').value = '1';

  renderCreation();
  render();

  toast('Component added successfully.');
});


// Remove a component.
$('creationComponentList').addEventListener('click', e => {
  const button = e.target.closest('[data-remove-part]');
  if (!button) return;

  const project = projects.find(p => p.id === currentProject);
  if (!project || !project.creation) return;

  const partId = button.dataset.removePart;

  project.creation.components =
    project.creation.components.filter(part => part.id !== partId);

  project.updated = 'Component removed';

  log(`Component removed from ${project.name}`);
  save();

  renderCreation();
  render();

  toast('Component removed.');
});


// Save checklist changes automatically.
$('creationChecklist').addEventListener('change', e => {
  const checkbox = e.target.closest('[data-creation-check]');
  if (!checkbox) return;

  const project = projects.find(p => p.id === currentProject);
  if (!project) return;

  if (!project.creation) {
    project.creation = {
      components: [],
      checklist: {},
      notes: ''
    };
  }

  const key = checkbox.dataset.creationCheck;
  project.creation.checklist[key] = checkbox.checked;

  project.updated = 'Checklist updated';

  save();

  $('creationSaveStatus').textContent = 'Checklist saved automatically.';
});


// Save design notes.
$('saveCreationBtn').addEventListener('click', () => {
  const project = projects.find(p => p.id === currentProject);

  if (!project) {
    toast('Create a project first.');
    return;
  }

  if (!project.creation) {
    project.creation = {
      components: [],
      checklist: {},
      notes: ''
    };
  }

  project.creation.notes = $('creationNotes').value.trim();
  project.updated = 'Design record saved';

  log(`Design record saved: ${project.name}`);
  save();

  render();
  $('creationSaveStatus').textContent = 'Design record saved successfully.';

  toast('Design record saved.');
});

/* =====================================
   NOVA CircuitLab - Circuit Designer v1
===================================== */

let designerTool = null;
let designerConnectMode = false;
let designerFirstConnection = null;
let designerSelected = null;
const ELECTRICAL_DEFAULTS = {
  resistor: {
    primaryLabel: 'Resistance (Ω)',
    secondaryLabel: 'Tolerance (%)',
    primary: 10000,
    secondary: 5
  },
  capacitor: {
    primaryLabel: 'Capacitance (F)',
    secondaryLabel: 'Voltage Rating (V)',
    primary: 0.0001,
    secondary: 16
  },
  led: {
    primaryLabel: 'Forward Voltage (V)',
    secondaryLabel: 'Maximum Current (A)',
    primary: 2,
    secondary: 0.02
  },
  battery: {
    primaryLabel: 'Voltage (V)',
    secondaryLabel: '',
    primary: 5,
    secondary: 0
  },
  ground: {
    primaryLabel: 'Reference Voltage (V)',
    secondaryLabel: '',
    primary: 0,
    secondary: 0
  }
};

function getElectricalDefaults(type) {
  return ELECTRICAL_DEFAULTS[type] || ELECTRICAL_DEFAULTS.resistor;
}
const DESIGNER_TYPES = {
  resistor: { label: 'Resistor', prefix: 'R', value: '10 kΩ' },
  capacitor: { label: 'Capacitor', prefix: 'C', value: '100 µF' },
  led: { label: 'LED', prefix: 'D', value: 'Red LED' },
  battery: { label: 'Battery', prefix: 'V', value: '5 V' },
  ground: { label: 'Ground', prefix: 'GND', value: '0 V' }
};

function getDesignerProject() {
  return projects.find(p => p.id === currentProject) || null;
}

function ensureDesignerData(project) {
  if (!project.designer) {
    project.designer = { components: [], wires: [] };
  }
  if (!Array.isArray(project.designer.components)) {
    project.designer.components = [];
  }
  if (!Array.isArray(project.designer.wires)) {
    project.designer.wires = [];
  }
}

function getDesignerPinDefinitions(part) {
  const labels = {
    resistor: {
      left: 'Pin 1',
      right: 'Pin 2'
    },
    capacitor: {
      left: 'Pin 1',
      right: 'Pin 2'
    },
    led: {
      left: 'Anode (+)',
      right: 'Cathode (-)'
    },
    battery: {
      left: 'Positive (+)',
      right: 'Negative (-)'
    },
    ground: {
      left: 'GND',
      right: 'GND'
    }
  };

  const typeLabels = labels[part.type] || labels.resistor;

  return ['left', 'right'].map(pin => ({
    id: pin,
    label: typeLabels[pin],
    x: pin === 'left' ? -35 : 35,
    y: 0
  }));
}

function buildDesignerElectricalNodes(project) {
  ensureDesignerData(project);

  const parent = new Map();
  const pinRecords = new Map();

  const makeKey = (componentId, pinId) =>
    `${componentId}::${pinId}`;

  function addPin(componentId, pinId, label) {
    const key = makeKey(componentId, pinId);

    if (!parent.has(key)) {
      parent.set(key, key);
      pinRecords.set(key, {
        componentId,
        pinId,
        label
      });
    }

    return key;
  }

  function find(key) {
    if (!parent.has(key)) return null;

    if (parent.get(key) !== key) {
      parent.set(key, find(parent.get(key)));
    }

    return parent.get(key);
  }

  function union(a, b) {
    const rootA = find(a);
    const rootB = find(b);

    if (!rootA || !rootB || rootA === rootB) return;

    parent.set(rootB, rootA);
  }

  const validPins = ['left', 'right', 'center'];

  project.designer.components.forEach(part => {
    getDesignerPinDefinitions(part).forEach(pin => {
      addPin(part.id, pin.id, pin.label);
    });

    // Both ground terminals belong to one common node.
    if (part.type === 'ground') {
      union(
        makeKey(part.id, 'left'),
        makeKey(part.id, 'right')
      );
    }
  });

  project.designer.wires.forEach(wire => {
    const fromPart = project.designer.components.find(
      p => p.id === wire.from
    );

    const toPart = project.designer.components.find(
      p => p.id === wire.to
    );

    if (!fromPart || !toPart) return;

    const fromPin = validPins.includes(wire.fromPin)
      ? wire.fromPin : 'center';

    const toPin = validPins.includes(wire.toPin)
      ? wire.toPin : 'center';

    const fromKey = addPin(
      fromPart.id,
      fromPin,
      fromPin === 'center' ? 'Legacy connection' : fromPin
    );

    const toKey = addPin(
      toPart.id,
      toPin,
      toPin === 'center' ? 'Legacy connection' : toPin
    );

    union(fromKey, toKey);
  });

  const groups = new Map();

  parent.forEach((value, key) => {
    const root = find(key);

    if (!groups.has(root)) {
      groups.set(root, []);
    }

    groups.get(root).push(pinRecords.get(key));
  });

  const sortedGroups = [...groups.values()].sort((a, b) =>
    a.map(p => `${p.componentId}:${p.pinId}`)
      .join('|')
      .localeCompare(
        b.map(p => `${p.componentId}:${p.pinId}`)
          .join('|')
      )
  );

  const nodes = [];
  const pinToNode = {};

  sortedGroups.forEach((pins, index) => {
    const nodeId = `N${String(index + 1).padStart(3, '0')}`;

    pins.forEach(pin => {
      pinToNode[makeKey(pin.componentId, pin.pinId)] = nodeId;
    });

    nodes.push({
      id: nodeId,
      pins
    });
  });

  return {
    nodes,
    pinToNode
  };
}

function renderDesignerNodeInspector(project) {
  let panel = $('designerNodeInspector');

  if (!panel) {
    panel = document.createElement('div');
    panel.id = 'designerNodeInspector';
    panel.style.cssText =
      'margin-top:15px;padding:16px;background:#14243a;border:1px solid #344a66;border-radius:12px';

    $('designerCanvas').parentElement.insertAdjacentElement(
      'afterend',
      panel
    );
  }

  const result = buildDesignerElectricalNodes(project);
  const parts = project.designer.components;

  panel.innerHTML = `
    <h3 style="margin:0 0 6px;font-size:14px">
      Electrical Node Inspector
    </h3>
    <p style="font-size:11px;color:#9fb3cc">
      ${result.nodes.length} electrical nodes detected
    </p>
    <div id="designerNodeList"></div>
  `;

  const list = panel.querySelector('#designerNodeList');

  if (!result.nodes.length) {
    list.textContent = 'No electrical nodes available.';
    return;
  }

  list.innerHTML = result.nodes.map(node => {
    const pins = node.pins.map(pin => {
      const part = parts.find(
        p => p.id === pin.componentId
      );

      if (!part) return '';

      return `
        <span style="display:inline-block;margin:3px;padding:5px 8px;
          background:#203650;border-radius:6px;font-size:11px">
          ${esc(part.name)} · ${esc(pin.label)}
        </span>
      `;
    }).join('');

    return `
      <div style="margin-bottom:10px;padding:10px;
        background:#0b1422;border:1px solid #344a66;border-radius:8px">
        <b style="color:#70d8f2">${esc(node.id)}</b>
        <div>${pins}</div>
      </div>
    `;
  }).join('');
}

  function renderDesignerValidation(project) {
  let panel = $('designerValidation');

  if (!panel) {
    panel = document.createElement('div');
    panel.id = 'designerValidation';
    panel.style.cssText =
      'margin-top:15px;padding:16px;background:#14243a;border:1px solid #344a66;border-radius:12px';

    const nodePanel = $('designerNodeInspector');
    nodePanel.insertAdjacentElement('afterend', panel);
  }

  const components = project.designer.components;
  const wires = project.designer.wires;

  const connectedPins = new Set();

  wires.forEach(wire => {
    connectedPins.add(`${wire.from}::${wire.fromPin || 'center'}`);
    connectedPins.add(`${wire.to}::${wire.toPin || 'center'}`);
  });

  const issues = [];

  components.forEach(part => {
    const pins = getDesignerPinDefinitions(part);
    const connectedCount = pins.filter(pin =>
      connectedPins.has(`${part.id}::${pin.id}`)
    ).length;

    if (connectedCount === 0) {
      issues.push({
        type: 'warning',
        message: `${part.name} has no wire connections.`
      });
    } else {
      pins.forEach(pin => {
        if (!connectedPins.has(`${part.id}::${pin.id}`)) {
          issues.push({
            type: 'warning',
            message: `${part.name} · ${pin.label} is unconnected.`
          });
        }
      });
    }
  });

  if (!components.some(p => p.type === 'battery')) {
    issues.push({
      type: 'error',
      message: 'No battery or power source found.'
    });
  }

  if (!components.some(p => p.type === 'ground')) {
    issues.push({
      type: 'warning',
      message: 'No ground component found.'
    });
  }
  // LED polarity validation (direct battery-node check)
  const electrical = buildDesignerElectricalNodes(project);
  const pinNodes = electrical.pinToNode;

  const batteries = components.filter(
    part => part.type === 'battery'
  );
  // Battery short-circuit detection
  batteries.forEach(battery => {
    const positiveNode = pinNodes[`${battery.id}::left`];
    const negativeNode = pinNodes[`${battery.id}::right`];

    if (
      positiveNode &&
      negativeNode &&
      positiveNode === negativeNode
    ) {
      issues.push({
        type: 'error',
        message: `${battery.name} has a short circuit! Positive (+) and Negative (-) are connected to the same electrical node.`
      });
    }
  });
  const leds = components.filter(
    part => part.type === 'led'
  );

  leds.forEach(led => {
    const anodeNode = pinNodes[`${led.id}::left`];
    const cathodeNode = pinNodes[`${led.id}::right`];

    if (
      anodeNode &&
      cathodeNode &&
      anodeNode === cathodeNode
    ) {
      issues.push({
        type: 'warning',
        message: `${led.name} has both terminals connected to the same electrical node.`
      });
      return;
    }

    batteries.forEach(battery => {
      const positiveNode = pinNodes[`${battery.id}::left`];
      const negativeNode = pinNodes[`${battery.id}::right`];

      if (
        (anodeNode && anodeNode === negativeNode) ||
        (cathodeNode && cathodeNode === positiveNode)
      ) {
        issues.push({
          type: 'warning',
          message: `${led.name} may be connected with reversed polarity. Check Anode (+) and Cathode (-).`
        });
      }
    });
  });
    // Circuit Validation v5 - Component Short Detection

components.forEach(part => {
  if (
    part.type !== 'resistor' &&
    part.type !== 'capacitor'
  ) {
    return;
  }

  const leftNode = pinNodes[`${part.id}::left`];
  const rightNode = pinNodes[`${part.id}::right`];

  if (
    leftNode &&
    rightNode &&
    leftNode === rightNode
  ) {
    issues.push({
      type: 'warning',
      message: `${part.name} has a short circuit. Both terminals are connected to the same electrical node.`
    });
  }
});
  // Circuit Validation v4 - Connection Intelligence

  const knownComponents = new Map(
    components.map(part => [part.id, part])
  );

  const checkedWires = new Set();

  wires.forEach(wire => {
    const fromPart = knownComponents.get(wire.from);
    const toPart = knownComponents.get(wire.to);

    // Invalid component references
    if (!fromPart || !toPart) {
      issues.push({
        type: 'error',
        message: 'Wire has an invalid or missing component connection.'
      });
      return;
    }

    const fromPin = wire.fromPin || 'center';
    const toPin = wire.toPin || 'center';

    const fromValid = fromPin === 'center' ||
      getDesignerPinDefinitions(fromPart).some(
        pin => pin.id === fromPin
      );

    const toValid = toPin === 'center' ||
      getDesignerPinDefinitions(toPart).some(
        pin => pin.id === toPin
      );

    // Invalid terminal references
    if (!fromValid || !toValid) {
      issues.push({
        type: 'error',
        message: 'Wire has an invalid component terminal connection.'
      });
      return;
    }

    const start = `${wire.from}::${fromPin}`;
    const end = `${wire.to}::${toPin}`;

    // Self connection
    if (start === end) {
      issues.push({
        type: 'error',
        message: 'Invalid self-connection detected on a component terminal.'
      });
      return;
    }

    // Duplicate wire detection (including reversed direction)
    const wireKey = [start, end].sort().join('|');

    if (checkedWires.has(wireKey)) {
      issues.push({
        type: 'warning',
        message: 'Duplicate wire connection detected.'
      });
    } else {
      checkedWires.add(wireKey);
    }
  });
    
// Circuit Validation v6 - Advanced Connection Intelligence

// 1. Component Self-Loop Detection
wires.forEach(wire => {
  const fromPin = wire.fromPin || 'center';
  const toPin = wire.toPin || 'center';

  if (
    wire.from === wire.to &&
    fromPin !== toPin
  ) {
    const part = components.find(
      item => item.id === wire.from
    );

    if (part) {
      issues.push({
        type: 'warning',
        message: `${part.name} has a direct self-loop between its own terminals.`
      });
    }
  }
});

// 2. Power-to-Ground Detection
const groundComponents = components.filter(
  part => part.type === 'ground'
);

const groundNodes = new Set();

groundComponents.forEach(ground => {
  const leftNode = pinNodes[`${ground.id}::left`];
  const rightNode = pinNodes[`${ground.id}::right`];

  if (leftNode) groundNodes.add(leftNode);
  if (rightNode) groundNodes.add(rightNode);
});

batteries.forEach(battery => {
  const positiveNode = pinNodes[`${battery.id}::left`];
  const negativeNode = pinNodes[`${battery.id}::right`];

  if (
    positiveNode &&
    groundNodes.has(positiveNode) &&
    positiveNode !== negativeNode
  ) {
    issues.push({
      type: 'error',
      message: `${battery.name} positive terminal is connected to Ground. Check for a power-to-ground short circuit.`
    });
  }
});
const errorCount = issues.filter(
    item => item.type === 'error'
  ).length;

  const warningCount = issues.filter(
    item => item.type === 'warning'
  ).length;

  panel.innerHTML = `
    <h3 style="margin:0 0 8px;font-size:14px">
      Circuit Validation
    </h3>

    <div style="font-size:12px;margin-bottom:12px">
      <span style="color:${errorCount ? '#ff7373' : '#8fd6a9'}">
        ${errorCount} errors
      </span>
      ·
      <span style="color:#f3c66a">
        ${warningCount} warnings
      </span>
    </div>

    ${
      issues.length
        ? issues.map(issue => `
            <div style="padding:9px;margin-bottom:6px;
              background:#0b1422;border-radius:7px;
              border-left:3px solid ${
                issue.type === 'error' ? '#ff7373' : '#f3c66a'
              }">
              <span style="font-size:12px">
                ${issue.type === 'error' ? 'ERROR' : 'WARNING'}
              </span>
              <div style="font-size:12px;margin-top:4px">
                ${esc(issue.message)}
              </div>
            </div>
          `).join('')
        : '<p style="color:#8fd6a9;font-size:12px">No basic validation issues detected.</p>'
    }
  `;
  }
function renderDesigner() {

  const select = $('designerProjectSelect');

  if (!projects.some(p => p.id === currentProject)) {
    currentProject = projects.length ? projects[0].id : null;
  }

  select.innerHTML = projects.map(p =>
    `<option value="${esc(p.id)}">${esc(p.name)} · ${esc(p.id)}</option>`
  ).join('');

  select.value = currentProject || '';

  const project = getDesignerProject();
  const empty = $('designerEmpty');
  const hasProject = Boolean(project);

  empty.style.display = hasProject ? 'none' : 'block';

  [
    'designerCanvas',
    'designerConnectBtn',
    'designerDeleteBtn',
    'designerClearBtn',
    'designerApplyBtn',
    'designerSaveBtn'
  ].forEach(id => {
    $(id).style.display = hasProject ? '' : 'none';
  });

  if (!project) {
    $('designerParts').innerHTML = '';
    $('designerWires').innerHTML = '';
    $('designerSelectionInfo').textContent = 'No project selected.';
    return;
  }

  ensureDesignerData(project);

  designerSelected = null;
  designerFirstConnection = null;
  designerConnectMode = false;

  $('designerConnectBtn').textContent = 'Connect Components';
  $('designerSelectionInfo').textContent =
    'Select a component to edit its properties.';

  $('designerPartName').value = '';
  $('designerPartValue').value = '';

  drawDesigner(project);
  $('designerStatus').textContent =
    `${project.designer.components.length} components · ${project.designer.wires.length} wires`;
}

function renderTestingCenter() {
  const select = $('testingProjectSelect');

  if (!select) return;

  if (!projects.some(p => p.id === currentProject)) {
    currentProject = projects.length ? projects[0].id : null;
  }

  select.innerHTML = projects.map(project =>
    `<option value="${esc(project.id)}">${esc(project.name)} · ${esc(project.id)}</option>`
  ).join('');

  select.value = currentProject || '';

  $('testingSummary').innerHTML =
    '<div class="empty">Select a project and run design tests.</div>';

  $('testingResults').innerHTML =
    '<div class="empty">Test results will appear here.</div>';
}

$('testingProjectSelect').addEventListener('change', function() {
  currentProject = this.value;
});

$('runTestsBtn').addEventListener('click', function() {
  const project = projects.find(p =>
    p.id === $('testingProjectSelect').value
  );

  if (!project) {
    $('testingSummary').innerHTML =
      '<div class="empty">Please select a project first.</div>';
    return;
  }

  ensureDesignerData(project);

  renderDesignerNodeInspector(project);
  renderDesignerValidation(project);

  const validation = $('designerValidation');

  if (!validation) return;

  const countText =
    validation.children[1]?.textContent || 'Test completed';

  $('testingSummary').innerHTML = `
    <div class="stat">
      <div class="label">Test Status</div>
      <div class="value">Completed</div>
      <div class="hint">${esc(project.name)}</div>
    </div>
    <p>${esc(countText)}</p>
  `;

  $('testingResults').innerHTML =
    Array.from(validation.children)
      .slice(2)
      .map(element => element.outerHTML)
      .join('') ||
    '<p style="color:#8fd6a9">No validation issues detected.</p>';

  project.updated = 'Testing completed';
  save();

  toast('Design tests completed.');
});

function drawDesigner(project) {
  const parts = project.designer.components;
  const wires = project.designer.wires;

    $('designerWires').innerHTML = wires.map(wire => {
    const from = parts.find(p => p.id === wire.from);
    const to = parts.find(p => p.id === wire.to);

    if (!from || !to) return '';

    const x1 = from.x + (
      wire.fromPin === 'left' ? -35 :
      wire.fromPin === 'right' ? 35 : 0
    );

    const x2 = to.x + (
      wire.toPin === 'left' ? -35 :
      wire.toPin === 'right' ? 35 : 0
    );

    return `
      <line x1="${x1}" y1="${from.y}"
        x2="${x2}" y2="${to.y}"
        stroke="#57c8e8"
        stroke-width="3"
        stroke-linecap="round"/>
    `;
  }).join('');

  $('designerParts').innerHTML = parts.map(part => {
    const selected = part.id === designerSelected;
    let symbol = '';

    if (part.type === 'resistor') {
      symbol = `
        <path d="M-35 0 L-23 0 L-17 -10 L-7 10
          L3 -10 L13 10 L23 0 L35 0"
          fill="none" stroke="#f3c66a" stroke-width="3"/>
      `;
    } else if (part.type === 'capacitor') {
      symbol = `
        <path d="M-35 0 H-7 M-7 -16 V16 M7 -16 V16 M7 0 H35"
          fill="none" stroke="#70d8f2" stroke-width="3"/>
      `;
    } else if (part.type === 'led') {
  symbol = `
    <path d="M-35 0 H-13 M14 0 H35"
      fill="none" stroke="#ff7373" stroke-width="3"/>
    <path d="M-13 -15 L14 0 L-13 15 Z"
      fill="#ff7373" stroke="#ffaaaa" stroke-width="2"/>
    <path d="M17 -13 L29 -25 M23 -25 H29 V-19"
      fill="none" stroke="#ffaaaa" stroke-width="2.5"/>
    <path d="M7 -18 L19 -30 M13 -30 H19 V-24"
      fill="none" stroke="#ffaaaa" stroke-width="2.5"/>
  `;
    } else if (part.type === 'battery') {
      symbol = `
        <path d="M-35 0 H-10 M-10 -17 V17 M2 -10 V10
          M2 0 H35" fill="none" stroke="#8fd6a9" stroke-width="3"/>
      `;
    } else {
      symbol = `
        <path d="M0 -18 V0 M-18 0 H18 M-12 8 H12 M-6 16 H6"
          fill="none" stroke="#a8b8d1" stroke-width="3"/>
      `;
    }

    return `
      <g data-designer-part="${esc(part.id)}"
        transform="translate(${part.x} ${part.y})"
        style="cursor:pointer">
        <rect x="-47" y="-38" width="94" height="76"
          rx="9" fill="${selected ? '#244c78' : '#14243a'}"
          stroke="${selected ? '#66a5ff' : '#405a78'}"
          stroke-width="${selected ? 2.5 : 1.3}"/>
        ${symbol}
                <circle
          data-designer-terminal="${esc(part.id)}|left"
          cx="-35" cy="0" r="7"
          fill="#57c8e8"
          stroke="#ffffff" stroke-width="1.5"
          style="cursor:crosshair"/>

        <circle
          data-designer-terminal="${esc(part.id)}|right"
          cx="35" cy="0" r="7"
          fill="#57c8e8"
          stroke="#ffffff" stroke-width="1.5"
          style="cursor:crosshair"/>
        <text x="0" y="27" text-anchor="middle"
          fill="#e8eef8" font-size="11" font-weight="bold">
          ${esc(part.name)}
        </text>
        <text x="0" y="50" text-anchor="middle"
          fill="#9fb3cc" font-size="10">
          ${esc(part.value)}
        </text>
      </g>
    `;
  }).join('');
 renderDesignerNodeInspector(project);
renderDesignerValidation(project);
}

function nextDesignerReference(project, type) {
  const prefix = DESIGNER_TYPES[type].prefix;
  const used = project.designer.components
    .map(p => p.name)
    .filter(name => name.startsWith(prefix));

  let n = 1;
  while (used.includes(`${prefix}${n}`)) n++;

  return `${prefix}${n}`;
}

function addDesignerPart(type, x, y) {
  const project = getDesignerProject();
  if (!project || !DESIGNER_TYPES[type]) return;

  ensureDesignerData(project);

  const reference = nextDesignerReference(project, type);

const electrical = getElectricalDefaults(type);

const part = {
  id: `design-${Date.now()}-${Math.random().toString(16).slice(2, 7)}`,
  type,
  name: reference,
  value: DESIGNER_TYPES[type].value,
  electricalPrimary: electrical.primary,
  electricalSecondary: electrical.secondary,
  x: Math.round(Math.max(55, Math.min(845, x))),
  y: Math.round(Math.max(55, Math.min(465, y)))
};
  project.designer.components.push(part);
  designerSelected = part.id;

  drawDesigner(project);
  selectDesignerPart(part);

  $('designerStatus').textContent = 'Unsaved circuit changes.';
}

function selectDesignerPart(part) {
  designerSelected = part.id;

  const electrical = getElectricalDefaults(part.type);

  $('designerPartName').value = part.name;
  $('designerPartValue').value = part.value;

  $('designerElectricalPrimary').value =
    part.electricalPrimary ?? electrical.primary;

  $('designerElectricalSecondary').value =
    part.electricalSecondary ?? electrical.secondary;

  $('designerElectricalPrimary').previousElementSibling.textContent =
    electrical.primaryLabel;

  const secondaryField =
    $('designerElectricalSecondary').parentElement;

  secondaryField.style.display =
    electrical.secondaryLabel ? '' : 'none';

  $('designerElectricalSecondary').previousElementSibling.textContent =
    electrical.secondaryLabel;

  $('designerSelectionInfo').textContent =
    `${DESIGNER_TYPES[part.type].label} selected`;

  const project = getDesignerProject();
  if (project) drawDesigner(project);
}

$('designerProjectSelect').addEventListener('change', e => {
  currentProject = e.target.value || null;
  renderDesigner();
});

document.querySelectorAll('[data-add-component]').forEach(button => {
  button.addEventListener('click', () => {
    designerTool = button.dataset.addComponent;
    designerConnectMode = false;
    designerFirstConnection = null;

    $('designerStatus').textContent =
      `Selected ${DESIGNER_TYPES[designerTool].label}. Tap the canvas to place it.`;
  });
});

$('designerCanvas').addEventListener('click', e => {
  const project = getDesignerProject();
  if (!project) return;

    const terminalElement = e.target.closest(
    '[data-designer-terminal]'
  );

  if (terminalElement && designerConnectMode) {
    const terminalData =
      terminalElement.dataset.designerTerminal.split('|');

    const connection = {
      id: terminalData[0],
      pin: terminalData[1]
    };

    if (!designerFirstConnection) {
      designerFirstConnection = connection;

      $('designerStatus').textContent =
        'First terminal selected. Select another terminal.';

      return;
    }

    if (
      designerFirstConnection.id === connection.id &&
      designerFirstConnection.pin === connection.pin
    ) {
      return;
    }

    const duplicate = project.designer.wires.some(w =>
  (
    w.from === designerFirstConnection.id &&
    w.fromPin === designerFirstConnection.pin &&
    w.to === connection.id &&
    w.toPin === connection.pin
  ) ||
  (
    w.from === connection.id &&
    w.fromPin === connection.pin &&
    w.to === designerFirstConnection.id &&
    w.toPin === designerFirstConnection.pin
  )
);

if (duplicate) {
  $('designerStatus').textContent =
    'This wire connection already exists.';
} else {
  project.designer.wires.push({
    id: `wire-${Date.now()}`,
    from: designerFirstConnection.id,
    fromPin: designerFirstConnection.pin,
    to: connection.id,
    toPin: connection.pin
  });

  $('designerStatus').textContent =
    'Terminal connection added. Save your circuit.';
}

    designerFirstConnection = null;
    designerConnectMode = false;

    $('designerConnectBtn').textContent =
      'Connect Components';

    drawDesigner(project);


    return;
  }

  const partElement = e.target.closest('[data-designer-part]');

  if (partElement) {
    const part = project.designer.components.find(
      p => p.id === partElement.dataset.designerPart
    );

    if (!part) return;

    if (designerConnectMode) {
      $('designerStatus').textContent =
        'Please tap a blue terminal dot to connect.';
      return;
    }

    designerTool = null;
    selectDesignerPart(part);
    return;
  }

  if (designerTool) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) * 900 / rect.width;
    const y = (e.clientY - rect.top) * 520 / rect.height;

    addDesignerPart(designerTool, x, y);
    designerTool = null;
    return;
  }

  designerSelected = null;
  $('designerSelectionInfo').textContent =
    'Select a component to edit its properties.';
  drawDesigner(project);
});

$('designerConnectBtn').addEventListener('click', () => {
  designerTool = null;
  designerConnectMode = !designerConnectMode;
  designerFirstConnection = null;

  $('designerConnectBtn').textContent = designerConnectMode
    ? 'Cancel Connection'
    : 'Connect Components';

  $('designerStatus').textContent = designerConnectMode
    ? 'Select the first component, then the second component.'
    : 'Connection mode cancelled.';
});

$('designerApplyBtn').addEventListener('click', () => {
  const project = getDesignerProject();
  if (!project || !designerSelected) {
    toast('Select a component first.');
    return;
  }

  const part = project.designer.components.find(
    p => p.id === designerSelected
  );

  if (!part) return;

  const name = $('designerPartName').value.trim();
  if (!name) {
    toast('Component reference cannot be empty.');
    return;
  }
const primary = Number($('designerElectricalPrimary').value);
const secondary = Number($('designerElectricalSecondary').value);

if (!Number.isFinite(primary) || primary < 0) {
  toast('Enter a valid electrical property.');
  return;
}

const electrical = getElectricalDefaults(part.type);

if (electrical.secondaryLabel &&
    (!Number.isFinite(secondary) || secondary < 0)) {
  toast('Enter a valid second electrical property.');
  return;
}

part.name = name;
part.value = $('designerPartValue').value.trim();
part.electricalPrimary = primary;
part.electricalSecondary = electrical.secondaryLabel ? secondary : 0;

drawDesigner(project);

project.updated = 'Component properties saved';
save();

$('designerStatus').textContent = 'Properties saved successfully.';
toast('Component properties saved.');
});

$('designerDeleteBtn').addEventListener('click', () => {
  const project = getDesignerProject();
  if (!project || !designerSelected) {
    toast('Select a component first.');
    return;
  }

  const id = designerSelected;

  project.designer.components =
    project.designer.components.filter(p => p.id !== id);

  project.designer.wires =
    project.designer.wires.filter(w => w.from !== id && w.to !== id);

  designerSelected = null;
  renderDesigner();

  $('designerStatus').textContent = 'Component deleted. Save your circuit.';
});

$('designerClearBtn').addEventListener('click', () => {
  const project = getDesignerProject();
  if (!project) return;

  if (!confirm('Clear all components and wires in this project?')) return;

  project.designer = { components: [], wires: [] };
  designerSelected = null;
  designerTool = null;
  renderDesigner();

  $('designerStatus').textContent = 'Canvas cleared. Save your circuit.';
});

$('designerSaveBtn').addEventListener('click', () => {
  const project = getDesignerProject();
  if (!project) return;

  ensureDesignerData(project);
  project.updated = 'Circuit design saved';

  log(`Circuit design saved: ${project.name}`);
  save();
  render();

  $('designerStatus').textContent =
    `Saved · ${project.designer.components.length} components · ${project.designer.wires.length} wires`;

  toast('Circuit design saved successfully.');
});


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

 
  const snapshot = JSON.parse(JSON.stringify({
    id: p.id,
    name: p.name,
    type: p.type,
    stage: p.stage,
    description: p.description,
    progress: p.progress,
    updated: p.updated,
    created: p.created,
    planning: p.planning || {
      goals: '',
      requirements: '',
      inputs: '',
      outputs: '',
      power: '',
      constraints: '',
      safety: ''
    },
    creation: p.creation || {
      components: [],
      checklist: {},
      notes: ''
    },
    designer: p.designer || {
      components: [],
      wires: []
    }
  }));



  p.revisions.unshift({
    ver: nextVer, stage: p.stage, progress: p.progress,
    note: `Snapshot at ${p.stage} stage`,
    when: new Date().toLocaleString(), snapshot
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
  const nextNum = Math.max(0, ...projects.map(p =>
    Number((p.id.match(/\d+/) || [])[0]) || 0
  )) + 1;
  const id = 'NOVA-' + String(nextNum).padStart(3, '0');

  const project = {
    id, name, type: $('pType').value, stage,
    description: $('pDesc').value.trim(), progress,
    
    updated: 'Just created', created: new Date().toISOString(),
    revisions: [],
        planning: {
      goals: '',
      requirements: '',
      inputs: '',
      outputs: '',
      power: '',
      constraints: '',
      safety: ''
    },

    creation: {
      components: [],
      checklist: {
        goals: false,
        requirements: false,
        components: false,
        ratings: false,
        safety: false,
        schematic: false
      },
      notes: ''
      },
      designer: {
        components: [],
        wires: []
      }
  };

  project.revisions.push({
    ver: 'v1.0', stage, progress, note: 'Initial snapshot',
    when: new Date().toLocaleString(),
    snapshot: JSON.parse(JSON.stringify({
      id: project.id, name: project.name, type: project.type,
      stage: project.stage, description: project.description,
      
      progress: project.progress,
      updated: project.updated,
      created: project.created,
      planning: project.planning,
      creation: project.creation,
      designer: project.designer
    }))
  });

  projects.unshift(project);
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
  b.addEventListener('click', () => b.dataset.go === 'projects'
    ? showView('projects') : openModule(b.dataset.go));
});

$('backProjects').onclick = () => showView('projects');
$('backModule').onclick = () => currentProject
  ? openProject(currentProject) : showView('dashboard');

$('searchProjects').addEventListener('input', filterProjects);
$('filterStage').addEventListener('change', filterProjects);

function filterProjects() {
  const q = $('searchProjects').value.toLowerCase();
  const s = $('filterStage').value;
  const list = projects.filter(p =>
    (p.name + ' ' + p.id + ' ' + p.type + ' ' + p.description).toLowerCase().includes(q) &&
    (!s || p.stage === s)
  );
  $('allProjectGrid').innerHTML = list.map(projectCard).join('') ||
    '<div class="empty">No matching projects.</div>';
  bindProjectOpenButtons();
}

$('exportBtn').onclick = () => {
  const blob = new Blob([JSON.stringify({
    app: 'NOVA CircuitLab', version: '0.2', projects, activity
  }, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'nova-circuitlab-projects.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('Project data exported.');
};

$('importBtn').onclick = () => $('importFile').click();
$('importFile').onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;

  try {
    const data = JSON.parse(await file.text());
    if (!data || typeof data !== 'object' || !Array.isArray(data.projects)) {
      throw new Error('Invalid project file structure.');
    }

    const importedProjects = data.projects.map(normalizeProject);
    const ids = importedProjects.map(p => p.id);
    if (new Set(ids).size !== ids.length) {
      throw new Error('Duplicate project IDs found.');
    }

    const importedActivity = Array.isArray(data.activity)
      ? data.activity.filter(a => a && typeof a.title === 'string')
        .map(a => ({ title: a.title, when: typeof a.when === 'string' ? a.when : '' }))
      : [];

    // Only replace existing data after every project has passed validation.
    projects = importedProjects;
    activity = importedActivity.slice(0, 100);
    currentProject = null;
    save();
    render();
    showView('dashboard');
    toast('Project data imported.');
  } catch (err) {
    console.error('NOVA import failed:', err);
    toast('Import failed: invalid or damaged project data.');
  }

  e.target.value = '';
};

loadSavedData();
render();

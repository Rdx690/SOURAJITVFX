import { getPortfolioContent, normalizeContent, resetPortfolioContent, savePortfolioContent } from './content.js';
import './admin.css';

const clone = (value) => JSON.parse(JSON.stringify(value));
const escapeHTML = (value) => String(value ?? '').replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character]);
const getPath = (object, path) => path.split('.').reduce((current, key) => current?.[key], object);
const setPath = (object, path, value) => {
  const keys = path.split('.');
  const last = keys.pop();
  const target = keys.reduce((current, key) => current[key], object);
  target[last] = value;
};

let draft = clone(getPortfolioContent());
let dirty = false;
const app = document.body;
const ADMIN_AUTH_KEY = 'sourajitvfx-admin-auth';
const ADMIN_PASSWORD_HASH = 'ce0c39db8005c1a520994f19fabade80df2c8ba252fb751e8d12a2767bbc07e9';

const field = (label, path, value, options = {}) => {
  const tag = options.multiline ? 'textarea' : 'input';
  const type = options.type || 'text';
  const valueAttribute = tag === 'input' ? `type="${type}" value="${escapeHTML(value)}"` : '';
  return `<label class="admin-field ${options.wide ? 'admin-field-wide' : ''}"><span>${label}</span><${tag} ${valueAttribute} data-path="${path}" ${options.csv ? 'data-csv="true"' : ''} placeholder="${escapeHTML(options.placeholder || '')}">${tag === 'textarea' ? escapeHTML(value) : ''}</${tag}>${options.hint ? `<small>${options.hint}</small>` : ''}</label>`;
};

function renderShell() {
  app.className = 'admin-body';
  app.innerHTML = `
    <div class="admin-app">
      <aside class="admin-sidebar">
        <a class="admin-brand" href="/" aria-label="Back to SOURAJITVFX portfolio"><span class="admin-brand-mark"><img src="/assets/sourajitvfx-logo.png" alt="" /></span><span>SOURAJIT<span>VFX</span></span></a>
        <div class="admin-sidebar-copy"><span>CONTROL ROOM / 001</span><h1>Content<br /><em>desk.</em></h1><p>Shape the public portfolio without touching the code.</p></div>
        <nav class="admin-nav" aria-label="Admin sections"><a href="#profile">Profile <span>01</span></a><a href="#directions">Directions <span>02</span></a><a href="#toolkit">Toolkit <span>03</span></a><a href="#data">Data <span>04</span></a></nav>
        <div class="admin-sidebar-footer"><span class="admin-local-dot"></span><p>LOCAL WORKSPACE<br /><strong>Changes save in this browser</strong></p><a href="/" class="admin-back-link">← View live site</a><button class="admin-lock-button" type="button" data-action="logout">Lock dashboard</button></div>
      </aside>
      <main class="admin-main">
        <header class="admin-topbar"><div><span class="admin-kicker">SOURAJITVFX / ADMIN</span><h2>Manage your story.</h2></div><div class="admin-top-actions"><span class="admin-save-state" id="save-state">All changes saved</span><a class="admin-outline-button" href="/" target="_blank" rel="noopener">Open portfolio ↗</a></div></header>
        <div class="admin-notice"><span>i</span><p>This is a local content manager. It updates the public portfolio on this browser. Use Export JSON to move your content to another device or keep a backup.</p></div>

        <section class="admin-panel" id="profile"><div class="admin-panel-heading"><div><span class="admin-section-number">01</span><h3>Profile &amp; voice</h3></div><p>Identity details and the copy that introduces you.</p></div><div class="admin-form-grid">${field('Full name', 'profile.fullName', draft.profile.fullName)}${field('Brand name', 'profile.brand', draft.profile.brand)}${field('Profession', 'profile.profession', draft.profile.profession)}${field('Location', 'profile.location', draft.profile.location)}${field('Date of birth', 'profile.dob', draft.profile.dob)}${field('Age', 'profile.age', draft.profile.age, { type: 'number' })}${field('Nationality', 'profile.nationality', draft.profile.nationality)}${field('Email', 'profile.email', draft.profile.email, { type: 'email' })}${field('Instagram handle', 'profile.instagram', draft.profile.instagram)}${field('Instagram URL', 'profile.instagramUrl', draft.profile.instagramUrl, { type: 'url' })}${field('GitHub URL', 'profile.githubUrl', draft.profile.githubUrl, { type: 'url' })}${field('Bio', 'profile.bio', draft.profile.bio, { multiline: true, wide: true })}</div><div class="admin-subsection"><div class="admin-subsection-heading"><span>Page copy</span><small>Keep the voice direct and specific.</small></div><div class="admin-form-grid">${field('Hero role', 'copy.heroRole', draft.copy.heroRole)}${field('Hero introduction', 'copy.heroIntro', draft.copy.heroIntro, { multiline: true })}${field('About lead', 'copy.aboutLede', draft.copy.aboutLede, { multiline: true })}${field('Focus introduction', 'copy.focusIntro', draft.copy.focusIntro, { multiline: true })}${field('Toolkit introduction', 'copy.toolkitIntro', draft.copy.toolkitIntro, { multiline: true })}${field('Contact kicker', 'copy.contactKicker', draft.copy.contactKicker, { multiline: true })}</div></div></section>

        <section class="admin-panel" id="directions"><div class="admin-panel-heading"><div><span class="admin-section-number">02</span><h3>Focus directions</h3></div><p>Edit the four capability cards shown in the public “The focus” section.</p></div><div id="discipline-editor" class="admin-editor-stack"></div><button class="admin-add-button" type="button" data-action="add-discipline">＋ Add direction</button></section>

        <section class="admin-panel" id="toolkit"><div class="admin-panel-heading"><div><span class="admin-section-number">03</span><h3>Toolkit groups</h3></div><p>Add, rename, reorder later, or remove the creative, build and exploration tools you want to show.</p></div><div id="toolkit-editor" class="admin-editor-stack"></div><button class="admin-add-button" type="button" data-action="add-group">＋ Add toolkit group</button></section>

        <section class="admin-panel" id="data"><div class="admin-panel-heading"><div><span class="admin-section-number">04</span><h3>Backup &amp; transfer</h3></div><p>Export a JSON snapshot or import one from another browser.</p></div><textarea class="admin-json" id="import-json" placeholder="Paste an exported SOURAJITVFX JSON file here…"></textarea><div class="admin-data-actions"><button class="admin-outline-button" type="button" data-action="export">Download JSON backup</button><button class="admin-solid-button" type="button" data-action="import">Import JSON</button></div></section>
        <div class="admin-actionbar"><span id="dirty-message">Edit a field to prepare a change.</span><div><button class="admin-reset-button" type="button" data-action="reset">Reset to defaults</button><button class="admin-solid-button admin-save-button" type="button" data-action="save">Save changes <span>↗</span></button></div></div>
      </main>
    </div>`;
  renderDisciplines();
  renderToolkit();
  bindAdminEvents();
}

function renderDisciplines() {
  const editor = document.querySelector('#discipline-editor');
  editor.innerHTML = draft.disciplines.map((item, index) => `
    <article class="admin-editor-card"><div class="admin-editor-card-top"><span>Direction ${String(index + 1).padStart(2, '0')}</span><button class="admin-icon-button" type="button" data-action="remove-discipline" data-index="${index}" aria-label="Remove direction">×</button></div><div class="admin-form-grid">${field('Label', `disciplines.${index}.label`, item.label)}${field('Accent', `disciplines.${index}.accent`, item.accent)}${field('Title', `disciplines.${index}.title`, item.title, { wide: true })}${field('Description', `disciplines.${index}.copy`, item.copy, { multiline: true, wide: true })}${field('Tags', `disciplines.${index}.tags`, (item.tags || []).join(', '), { csv: true, wide: true, hint: 'Separate tags with commas.' })}</div></article>`).join('');
}

function renderToolkit() {
  const editor = document.querySelector('#toolkit-editor');
  editor.innerHTML = draft.toolkit.map((group, groupIndex) => `
    <article class="admin-editor-card toolkit-admin-card"><div class="admin-editor-card-top"><span>Group ${String(groupIndex + 1).padStart(2, '0')}</span><button class="admin-icon-button" type="button" data-action="remove-group" data-group-index="${groupIndex}" aria-label="Remove toolkit group">×</button></div>${field('Group name', `toolkit.${groupIndex}.group`, group.group)}<div class="admin-items-heading"><div><span>Items</span><small>Name / URL / Logo URL</small></div><button class="admin-mini-button" type="button" data-action="add-item" data-group-index="${groupIndex}">＋ Add item</button></div><div class="admin-items-list">${(group.items || []).map((item, itemIndex) => { const entry = typeof item === 'string' ? { name: item, url: '', logoUrl: '' } : item; return `<div class="admin-item-row admin-item-row-rich"><span class="admin-item-index">${String(itemIndex + 1).padStart(2, '0')}</span><input type="text" data-path="toolkit.${groupIndex}.items.${itemIndex}.name" value="${escapeHTML(entry.name)}" placeholder="Name" aria-label="Toolkit item ${itemIndex + 1} name" /><input type="url" data-path="toolkit.${groupIndex}.items.${itemIndex}.url" value="${escapeHTML(entry.url)}" placeholder="https://tool-url.com" aria-label="Toolkit item ${itemIndex + 1} URL" /><input type="url" data-path="toolkit.${groupIndex}.items.${itemIndex}.logoUrl" value="${escapeHTML(entry.logoUrl)}" placeholder="https://.../logo.svg" aria-label="Toolkit item ${itemIndex + 1} logo URL" /><button class="admin-remove-item" type="button" data-action="remove-item" data-group-index="${groupIndex}" data-item-index="${itemIndex}" aria-label="Remove toolkit item">×</button></div>`; }).join('')}</div></article>`).join('');
}

function setDirty() {
  dirty = true;
  document.querySelector('#save-state').textContent = 'Unsaved changes';
  document.querySelector('#save-state').classList.add('is-dirty');
  document.querySelector('#dirty-message').textContent = 'Your edits are ready to save.';
}

function setClean(message = 'All changes saved') {
  dirty = false;
  document.querySelector('#save-state').textContent = message;
  document.querySelector('#save-state').classList.remove('is-dirty');
  document.querySelector('#dirty-message').textContent = 'Edit a field to prepare a change.';
}

function saveDraft() {
  draft = savePortfolioContent(draft);
  setClean('Saved just now');
}

function actionResult(message, kind = 'success') {
  const state = document.querySelector('#save-state');
  state.textContent = message;
  state.classList.toggle('is-dirty', kind === 'error');
  window.setTimeout(() => { if (!dirty) setClean(); }, 2600);
}

async function hashPassword(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function renderLogin(error = '') {
  app.className = 'admin-body admin-login-body';
  app.innerHTML = `<main class="admin-login"><div class="admin-login-card"><a class="admin-brand" href="/" aria-label="Back to SOURAJITVFX portfolio"><span class="admin-brand-mark"><img src="/assets/sourajitvfx-logo.png" alt="" /></span><span>SOURAJIT<span>VFX</span></span></a><span class="admin-kicker">PRIVATE AREA / ADMIN</span><h1>Enter the<br /><em>control room.</em></h1><p class="admin-login-copy">Toolkit links, logos, profile copy and portfolio content live here.</p><form id="admin-login-form"><label class="admin-field"><span>Admin password</span><input id="admin-password" type="password" autocomplete="current-password" required placeholder="Enter password" /></label><p class="admin-login-error" id="admin-login-error">${escapeHTML(error)}</p><button class="admin-solid-button admin-login-button" type="submit">Unlock dashboard <span>↗</span></button></form><small class="admin-login-note">Browser-local protection. For real multi-user security, connect a server/database authentication layer.</small></div></main>`;
  document.querySelector('#admin-login-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = event.currentTarget.querySelector('button');
    const input = document.querySelector('#admin-password');
    button.disabled = true;
    button.textContent = 'Checking…';
    const valid = (await hashPassword(input.value)) === ADMIN_PASSWORD_HASH;
    if (!valid) {
      document.querySelector('#admin-login-error').textContent = 'Incorrect password. Try again.';
      input.value = '';
      input.focus();
      button.disabled = false;
      button.innerHTML = 'Unlock dashboard <span>↗</span>';
      return;
    }
    sessionStorage.setItem(ADMIN_AUTH_KEY, 'true');
    draft = clone(getPortfolioContent());
    renderShell();
  });
}

function bootAdmin() {
  if (sessionStorage.getItem(ADMIN_AUTH_KEY) === 'true') renderShell();
  else renderLogin();
}

function bindAdminEvents() {
  document.querySelector('.admin-app').addEventListener('input', (event) => {
    const target = event.target.closest('[data-path]');
    if (!target) return;
    const path = target.dataset.path;
    const value = target.dataset.csv === 'true' ? target.value.split(',').map((item) => item.trim()).filter(Boolean) : target.value;
    setPath(draft, path, value);
    setDirty();
  });

  document.querySelector('.admin-app').addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const action = button.dataset.action;
    const groupIndex = Number(button.dataset.groupIndex);
    const itemIndex = Number(button.dataset.itemIndex);
    const index = Number(button.dataset.index);

    if (action === 'save') saveDraft();
    if (action === 'logout') { sessionStorage.removeItem(ADMIN_AUTH_KEY); dirty = false; bootAdmin(); }
    if (action === 'add-group') { draft.toolkit.push({ group: 'New Group', items: [{ name: 'New Item', url: '', logoUrl: '' }] }); renderToolkit(); setDirty(); }
    if (action === 'remove-group') { draft.toolkit.splice(groupIndex, 1); renderToolkit(); setDirty(); }
    if (action === 'add-item') { draft.toolkit[groupIndex].items.push({ name: 'New Item', url: '', logoUrl: '' }); renderToolkit(); setDirty(); }
    if (action === 'remove-item') { draft.toolkit[groupIndex].items.splice(itemIndex, 1); renderToolkit(); setDirty(); }
    if (action === 'add-discipline') { draft.disciplines.push({ number: String(draft.disciplines.length + 1).padStart(2, '0'), label: 'NEW DIRECTION', title: 'A new direction.', copy: 'Describe the capability here.', tags: ['New', 'Skill'], accent: 'violet' }); renderDisciplines(); setDirty(); }
    if (action === 'remove-discipline') { draft.disciplines.splice(index, 1); renderDisciplines(); setDirty(); }
    if (action === 'reset') {
      if (!window.confirm('Reset all editable content to the original SOURAJITVFX defaults?')) return;
      draft = resetPortfolioContent();
      renderShell();
      setClean('Defaults restored');
    }
    if (action === 'export') {
      const payload = JSON.stringify(normalizeContent(draft), null, 2);
      document.querySelector('#import-json').value = payload;
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([payload], { type: 'application/json' }));
      link.download = 'sourajitvfx-content-backup.json';
      link.click();
      URL.revokeObjectURL(link.href);
      actionResult('Backup downloaded');
    }
    if (action === 'import') {
      try {
        const parsed = JSON.parse(document.querySelector('#import-json').value);
        draft = normalizeContent(parsed);
        renderShell();
        setDirty();
        actionResult('Import ready — save to apply');
      } catch {
        actionResult('Import failed — check your JSON', 'error');
      }
    }
  });
}

bootAdmin();

window.addEventListener('beforeunload', (event) => {
  if (!dirty) return;
  event.preventDefault();
  event.returnValue = '';
});

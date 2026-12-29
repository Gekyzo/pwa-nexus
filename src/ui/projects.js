import { findProject, appUrl, iconUrl } from '#projects';
import { treeOf, filterTree } from '#roadmap';
import { roadmapView, pendingOf, discardEntry, restoreEntry, messageOf } from '#queue';
import { intlTag } from '#i18n';
import { $, el, ui, state, cache, t, lang, render, apply } from '#ui/context';
import { setView } from '#ui/nav';
import { committed } from '#ui/sync';
import { directoryProjects } from '#atlas';
import { coverOf, drawTerrain } from '#ui/atlas-art';

// The handler of a tap on an item row: the item sheet sets it (UI-2).
let itemHandler = () => {};
export const onItem = (fn) => {
  itemHandler = fn;
};

export const openProject = (repo) => {
  ui.repo = repo;
  ui.query = '';
  render();
};

const roadmapOf = (repo) => roadmapView(cache[repo], pendingOf(state, repo));

const timeOf = (ms) => new Intl.DateTimeFormat(intlTag(lang), { dateStyle: 'short', timeStyle: 'short' }).format(ms);

// Items, waiting actions and the last sync, on one line (UI-1).
const metaOf = (project) => {
  const entry = cache[project.repo];
  const { sections } = roadmapOf(project.repo);
  const count = sections.reduce((sum, section) => sum + section.items.length, 0);
  const waiting = pendingOf(state, project.repo).length;
  const status = !entry ? t('projects.notLoaded') : entry.missing ? t('projects.noRoadmap') : t('projects.synced', { time: timeOf(entry.fetchedAt) });
  return [entry && !entry.missing ? t('projects.items', { count }) : null, waiting ? t('projects.pending', { count: waiting }) : null, status]
    .filter(Boolean)
    .join(' · ');
};

// The icon of the app at its Pages site, over the first letter of the label, which stays when the
// icon does not load (UI-12).
const projectIcon = (project) => {
  const image = el('img', { className: 'project-icon-image', src: iconUrl(project.repo), alt: '', decoding: 'async' });
  image.addEventListener('error', () => image.remove());
  const node = el('span', { className: 'project-icon' }, [el('span', { textContent: project.label.charAt(0).toUpperCase() }), image]);
  node.setAttribute('aria-hidden', 'true');
  return node;
};

// A card of the home: the icon, the label and the line of UI-1. A tap opens the project.
const projectCard = (project) => {
  const button = el('button', { className: 'project-card', type: 'button', onclick: () => openProject(project.repo) }, [
    coverOf(project.repo),
    projectIcon(project),
    el('span', { className: 'project-card-name', textContent: project.label }),
    el('span', { className: 'project-card-repo', textContent: project.repo }),
    el('small', { className: 'project-card-meta', textContent: metaOf(project) }),
  ]);
  if (ui.repo === project.repo) button.setAttribute('aria-current', 'true');
  return el('li', {}, [button]);
};

// The head of the project screen: its icon, its repository and the link to its app (UI-12).
const renderHead = (project) => {
  $('project-head').hidden = !project;
  if (!project) return;
  $('project-head-icon').replaceChildren(projectIcon(project));
  $('project-head-repo').textContent = project.repo;
  $('project-link').href = appUrl(project.repo);
};

const keyOf = (repo, path) => `${repo}\n${path}`;

const fold = (key) => {
  ui.folded = ui.folded.includes(key) ? ui.folded.filter((other) => other !== key) : [...ui.folded, key];
  render();
};

// A later item with the title of an earlier one cannot be told apart by an action: its row is
// read-only and says why (UI-11).
const itemRow = (path, item, onItem) => {
  const onclick = item.duplicate ? null : () => onItem({ path, title: item.title });
  const name = el('button', { className: 'item-row-name', type: 'button', disabled: Boolean(item.duplicate), onclick }, [
    el('span', { textContent: item.title }),
    ...(item.body ? [el('small', { className: 'item-row-meta', textContent: item.body })] : []),
    ...(item.duplicate ? [el('small', { className: 'item-row-meta', textContent: t('item.duplicate') })] : []),
  ]);
  return el('li', { className: 'item-row' }, [el('div', { className: 'item-row-body' }, [name])]);
};

// A section is a head that folds, then its rows and its H3 sections, nested one level (UI-2).
// While a search runs, each section is open and a tap on its head does nothing (UI-8). `name` is
// the fold key of the file, `onItem` opens a row and `label` names a section; Ideas uses all three.
export const sectionNodes = (name, section, { onItem = itemHandler, label = null, nested = false } = {}) => {
  const key = keyOf(name, section.path);
  const searching = ui.query.trim() !== '';
  const open = searching || !ui.folded.includes(key);
  const onclick = searching ? null : () => fold(key);
  const button = el('button', { className: 'section-head-button', type: 'button', onclick }, [
    el('span', { textContent: `${label ?? (nested ? section.title : section.path)} · ${section.total}` }),
    el('span', { className: 'chevron', textContent: open ? '▾' : '▸' }),
  ]);
  button.setAttribute('aria-expanded', String(open));
  const head = el('li', { className: nested ? 'section-head nested' : 'section-head' }, [button]);
  if (!open) return [head];
  const rows = section.items.map((item) => itemRow(section.path, item, onItem));
  if (nested) rows.forEach((row) => row.classList.add('nested'));
  return [head, ...rows, ...section.children.flatMap((child) => sectionNodes(name, child, { onItem, nested: true }))];
};

// An action that no longer applies stays until the user discards it (SYNC-6, UI-5).
export const staleBanner = (entry) =>
  el('section', { className: 'banner' }, [
    el('strong', { textContent: t('sync.staleTitle') }),
    el('p', { className: 'banner-text', textContent: messageOf(entry) }),
    el('button', {
      className: 'button outline',
      type: 'button',
      textContent: t('sync.discard'),
      onclick: () => {
        const index = state.queue.findIndex((one) => one.id === entry.id);
        apply(discardEntry(state, entry.id), { undoText: t('toast.discarded'), undo: (now) => restoreEntry(now, entry, index, [...committed]).state });
      },
    }),
  ]);

const emptyText = (project, roadmap, tree) => {
  if (!project) return t('projects.pick');
  const entry = cache[project.repo];
  if (!entry) return t('roadmap.notLoaded');
  if (entry.missing) return t('roadmap.missing');
  if (!roadmap.sections.length) return t('roadmap.noSections');
  return tree.length ? '' : t('roadmap.noMatch');
};

export const renderProjects = () => {
  const visible = ui.view === 'projects';
  $('projects').hidden = !visible;
  if (ui.repo !== null && !findProject(state, ui.repo)) ui.repo = null;
  const shown = directoryProjects(state.projects, $('find-project').value, $('sort-project').value);
  $('project-list').replaceChildren(...shown.map(projectCard));
  $('dir-count').textContent = String(shown.length);
  $('no-repo').hidden = shown.length > 0 || state.projects.length === 0;
  const spotlight = state.projects[0] ?? null;
  $('feature').hidden = !spotlight || Boolean(ui.repo);
  if (spotlight) {
    $('spot-name').textContent = spotlight.label;
    $('spot-desc').textContent = `${spotlight.repo} · ${metaOf(spotlight)}`;
  }
  $('projects-empty').hidden = state.projects.length > 0;
  const project = ui.repo === null ? null : findProject(state, ui.repo);
  const roadmap = project ? roadmapOf(project.repo) : { sections: [] };
  renderHead(project);
  $('detail-meta').textContent = project ? metaOf(project) : '';
  // The pane shows the roadmap alone below 840px, and beside the list from 840px (LAY-3).
  if (project) $('projects').dataset.detail = '';
  else delete $('projects').dataset.detail;
  const tree = filterTree(treeOf(roadmap.sections), ui.query);
  const search = $('roadmap-search');
  search.hidden = !project || roadmap.sections.length === 0;
  if (search.value !== ui.query) search.value = ui.query;
  const empty = emptyText(project, roadmap, tree);
  $('roadmap-empty').textContent = empty;
  $('roadmap-empty').hidden = !empty;
  const failed = project ? roadmap.failed : [];
  const stale = project ? pendingOf(state, project.repo).filter((entry) => entry.stale || failed.includes(entry.id)) : [];
  $('roadmap-stale').replaceChildren(...stale.map(staleBanner));
  $('roadmap-list').replaceChildren(...tree.flatMap((section) => sectionNodes(project.repo, section)));
  // The + of the app belongs to the section in view: Ideas sets it on its own (IDEA-9).
  if (ui.view !== 'ideas') $('fab').setAttribute('aria-label', t('item.add'));
  if (ui.view !== 'ideas') $('fab').hidden = !visible || !project || roadmap.sections.length === 0 || ui.sheetOpen;
};

export const bind = () => {
  drawTerrain($('terrain'));
  $('spot-open').addEventListener('click', () => { if (state.projects[0]) openProject(state.projects[0].repo); });
  $('find-project').addEventListener('input', render);
  $('sort-project').addEventListener('change', render);
  $('roadmap-back').addEventListener('click', () => openProject(null));
  $('projects-add').addEventListener('click', () => {
    setView('settings');
    $('project-repo').focus();
  });
  $('roadmap-search').addEventListener('input', (event) => {
    ui.query = event.target.value;
    render();
  });
};

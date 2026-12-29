import { $, ui, state, storage, t, setRender, render, showToast, hideToast, toastAction, clickGuardUntil } from '#ui/context';
import { findProject } from '#projects';
import { bind as bindCatalog, renderCatalog, setCatalogVisible } from '#ui/catalog';
import { bind as bindNav, renderNav } from '#ui/nav';
import { bind as bindProjects, renderProjects } from '#ui/projects';
import { bind as bindSync, renderSync, syncAll } from '#ui/sync';
import { bind as bindItem, renderItemSheet, closeItemSheet } from '#ui/item';
import { bind as bindIdeas, renderIdeas, isNameOpen, closeNameSheet } from '#ui/ideas';
import { bind as bindSettings, applyLanguage, renderSettings } from '#ui/settings';
import { bind as bindInstall, renderInstall } from '#ui/install';
import { readVersion, renderVersion, offerUpdate } from '#ui/update';
import { bind as bindOnboarding, closeOnboarding, turnOnboarding } from '#ui/onboarding';
import { bind as bindWhatsNew, startWhatsNew, isWhatsNewOpen, closeWhatsNew } from '#ui/whatsnew';
import { pathOf, parsePath } from '#atlas-route';

let lastPath = location.hash;
let routed = false;
let replaying = false;
const restoreRoute = () => {
  const route = parsePath(location.hash);
  if (!route) return;
  replaying = true;
  Object.assign(ui, route, { query: '', sheetOpen: false, nameOpen: false });
  lastPath = location.hash;
  render();
  replaying = false;
};
const initialRoute = parsePath(location.hash);
if (initialRoute) Object.assign(ui, initialRoute);

const renderAll = () => {
  renderNav();
  const project = ui.view === 'projects' && ui.repo !== null ? findProject(state, ui.repo) : null;
  const idea = ui.view === 'ideas' ? ui.idea : null;
  $('title').textContent = project?.label ?? idea ?? t(`nav.${ui.view}`);
  $('atlas-current').textContent = t(`nav.${ui.view}`);
  $('intro').textContent = project || idea ? '' : t(`atlas.${ui.view}Intro`);
  document.title = `${$('title').textContent} · Nexus`;
  setCatalogVisible(ui.view === 'catalog');
  renderCatalog();
  renderProjects();
  renderIdeas();
  renderSync();
  renderItemSheet();
  $('settings').hidden = ui.view !== 'settings';
  renderSettings();
  renderVersion();
  renderInstall();
  const nextPath = pathOf(ui);
  if (nextPath !== lastPath) {
    history[!routed || replaying ? 'replaceState' : 'pushState'](null, '', nextPath);
    lastPath = nextPath;
  }
  routed = true;
};
setRender(renderAll);
// The sheets with a head from 840px start below the header (DSV-5).
new ResizeObserver(([entry]) => {
  document.documentElement.style.setProperty('--header-height', `${Math.round(entry.borderBoxSize[0].blockSize)}px`);
}).observe(document.querySelector('.app-header'));

bindNav();
bindProjects();
bindCatalog();
bindSync();
bindItem();
bindIdeas();
bindSettings();
bindInstall();
bindOnboarding();
bindWhatsNew();
window.addEventListener('popstate', restoreRoute);
window.addEventListener('hashchange', restoreRoute);

document.addEventListener(
  'click',
  (event) => {
    if (Date.now() >= clickGuardUntil) return;
    event.preventDefault();
    event.stopPropagation();
  },
  true,
);

document.addEventListener('keydown', (event) => {
  if (ui.onboarding !== null) {
    if (event.key === 'Escape') closeOnboarding();
    else if (event.key === 'ArrowRight') turnOnboarding(1);
    else if (event.key === 'ArrowLeft') turnOnboarding(-1);
    return;
  }
  if (event.key !== 'Escape') return;
  if (isWhatsNewOpen()) {
    closeWhatsNew();
    return;
  }
  if (ui.sheetOpen) closeItemSheet();
  else if (isNameOpen()) closeNameSheet();
  else if (ui.repo !== null || ui.idea !== null) {
    Object.assign(ui, { repo: null, idea: null });
    render();
  }
});

$('toast-action').addEventListener('click', () => {
  const action = toastAction;
  hideToast();
  action?.run();
});

applyLanguage();
if (ui.onboarding !== null) $('onboarding-next').focus();
if (!storage) showToast(t('error.noStorage'));
navigator.storage?.persist?.().catch(() => {});
navigator.serviceWorker?.register('./sw.js').catch(() => {});
// Read once at the start: the worker answers from the cache, then stores the file of the next deploy.
// The first sync waits for it, so its commits name the version (SYNC-4, SYNC-8).
readVersion('./version.json').then((running) => {
  ui.version.running = running;
  renderVersion();
  startWhatsNew(running);
  syncAll();
  navigator.serviceWorker?.ready.then(offerUpdate).catch(() => {});
});

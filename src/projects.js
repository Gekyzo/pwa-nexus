import { APP_SLUG } from '#config';
import { isEntry, fileOf, ROADMAP_PATH } from '#queue';

// The doc of the app: the projects and the queue of actions that wait for a sync (PROJ-1).
const sameRepo = (a, b) => a.toLowerCase() === b.toLowerCase();

export const DOC_KEY = `${APP_SLUG}.doc`;
export const MAX_LABEL = 40;
export const REPO = /^[\w.-]+\/[\w.-]+$/;

export const DEFAULT_PROJECTS = [
  { repo: 'Gekyzo/pwa-shopping-list', label: 'Bodega' },
  { repo: 'Gekyzo/pwa-wardrobe', label: 'Attire' },
  { repo: 'Gekyzo/pwa-financial-calculator', label: 'Compound' },
  { repo: 'Gekyzo/pwa-shifts', label: 'Rota' },
  { repo: 'Gekyzo/pwa-nexus', label: 'Nexus' },
  { repo: 'Gekyzo/pwa-lists', label: 'Stash' },
  { repo: 'Gekyzo/pwa-landlord', label: 'Landlord' },
  { repo: 'Gekyzo/pwa-tenant', label: 'Tenant' },
  { repo: 'Gekyzo/pwa-learning-swe', label: 'LearnSWE' },
  { repo: 'Gekyzo/pwa-training-routines', label: 'Routines' },
  { repo: 'Gekyzo/pwa-foodie', label: 'Spinach' },
  { repo: 'Gekyzo/calendar', label: 'Calendar' },
];

// The default projects that a doc saved before `defaults` existed was offered (PROJ-4).
const FIRST_DEFAULTS = ['Gekyzo/pwa-shopping-list', 'Gekyzo/pwa-wardrobe', 'Gekyzo/pwa-financial-calculator'];

// The repositories that GitHub renamed: the old name, in lower case, to the new one (PROJ-6).
export const RENAMED = { 'gekyzo/shopping-list': 'Gekyzo/pwa-shopping-list' };

export const renamed = (repo) => RENAMED[repo.toLowerCase()] ?? repo;

// The first of each repository, in any case: a doc with the old and the new name keeps one.
const firstOfEach = (items, repoOf) => items.filter((item, index) => items.findIndex((other) => sameRepo(repoOf(other), repoOf(item))) === index);

export const emptyDoc = () => ({
  version: 1,
  projects: DEFAULT_PROJECTS.map((project) => ({ ...project })),
  queue: [],
  defaults: DEFAULT_PROJECTS.map((project) => project.repo),
});

// The GitHub Pages site of the repository; `<owner>.github.io` is the root of the site (PROJ-5).
export const appUrl = (repo) => {
  const [owner, name] = repo.split('/');
  const host = `${owner.toLowerCase()}.github.io`;
  return name.toLowerCase() === host ? `https://${host}/` : `https://${host}/${name}/`;
};

// Each app made from pwa-template serves its icon at this path (PROJ-5).
export const iconUrl = (repo) => `${appUrl(repo)}icons/icon-192.png`;

export const findProject =(state, repo) => state.projects.find((project) => project.repo === repo) ?? null;

const missing = (state) => ({ state, error: { key: 'error.projectMissing' } });

// A blank label is the name of the repository.
const checkLabel = (label, repo) => {
  const clean = String(label ?? '').trim() || repo.split('/')[1];
  if (clean.length > MAX_LABEL) return { error: { key: 'error.labelTooLong', params: { max: MAX_LABEL } } };
  return { clean };
};

// `owner/name`, from what the user pasted: a URL of GitHub or a clone name ends the same way.
const cleanRepo = (repo) =>
  String(repo ?? '')
    .trim()
    .replace(/^https?:\/\/github\.com\//i, '')
    .replace(/\.git$/, '')
    .replace(/\/+$/, '');

export const addProject = (state, repo, label = '') => {
  const clean = renamed(cleanRepo(repo));
  if (!REPO.test(clean)) return { state, error: { key: 'error.repoInvalid' } };
  if (state.projects.some((project) => sameRepo(project.repo, clean))) return { state, error: { key: 'error.repoTaken' } };
  const { clean: name, error } = checkLabel(label, clean);
  if (error) return { state, error };
  return { state: { ...state, projects: [...state.projects, { repo: clean, label: name }] } };
};

export const renameProject = (state, repo, label) => {
  if (!findProject(state, repo)) return missing(state);
  const { clean, error } = checkLabel(label, repo);
  if (error) return { state, error };
  return { state: { ...state, projects: state.projects.map((project) => (project.repo === repo ? { ...project, label: clean } : project)) } };
};

// The queued actions of the project go with it (PROJ-2): the screen asks first.
export const removeProject = (state, repo) => {
  if (!findProject(state, repo)) return missing(state);
  return {
    state: {
      ...state,
      projects: state.projects.filter((project) => project.repo !== repo),
      // The ideas of the repository are no part of its project: they stay (PROJ-2).
      queue: state.queue.filter((entry) => entry.repo !== repo || fileOf(entry) !== ROADMAP_PATH),
    },
  };
};

// The inverse of removeProject: the project goes back at `index`, and its actions after the
// queue as it is now, without those whose id is in `committed` (UI-10).
export const restoreProject = (state, { project, index, entries }, committed = []) => {
  if (findProject(state, project.repo)) return { state };
  const projects = [...state.projects];
  projects.splice(Math.min(index, projects.length), 0, project);
  const back = entries.filter((entry) => !committed.includes(entry.id) && !state.queue.some((one) => one.id === entry.id));
  return { state: { ...state, projects, queue: [...state.queue, ...back] } };
};

// Adds each default project that the doc was never offered, once: a default that the user removed
// stays removed, and a repository already in the list is not added twice (PROJ-4).
export const offerDefaults = (state) => {
  const offered = state.defaults ?? FIRST_DEFAULTS;
  const fresh = DEFAULT_PROJECTS.filter(
    ({ repo }) => !offered.some((other) => sameRepo(other, repo)) && !state.projects.some((project) => sameRepo(project.repo, repo)),
  );
  return {
    ...state,
    projects: [...state.projects, ...fresh.map((project) => ({ ...project }))],
    defaults: DEFAULT_PROJECTS.map((project) => project.repo),
  };
};

const validProject = (project) =>
  typeof project === 'object' &&
  project !== null &&
  typeof project.repo === 'string' &&
  REPO.test(project.repo) &&
  typeof project.label === 'string' &&
  project.label.trim() !== '';

// A clean version 1 doc, or null. Add a migration here when the version goes up.
export const normalizeDoc = (data) => {
  if (typeof data !== 'object' || data === null || data.version !== 1) return null;
  if (!Array.isArray(data.projects) || !Array.isArray(data.queue)) return null;
  if (!data.projects.every(validProject) || !data.queue.every(isEntry)) return null;
  const { defaults } = data;
  if (defaults !== undefined && !(Array.isArray(defaults) && defaults.every((repo) => typeof repo === 'string' && REPO.test(repo)))) return null;
  if (new Set(data.projects.map((project) => project.repo.toLowerCase())).size !== data.projects.length) return null;
  const projects = firstOfEach(
    data.projects.map(({ repo, label }) => ({ repo: renamed(repo), label: label.trim() })),
    (project) => project.repo,
  );
  const queue = data.queue.map(({ id, repo, file, op, args, createdAt, stale, sent }) => ({
    id,
    repo: renamed(repo),
    ...(file ? { file } : {}),
    op,
    args,
    createdAt,
    ...(stale ? { stale } : {}),
    ...(sent ? { sent } : {}),
  }));
  return { version: 1, projects, queue, ...(defaults ? { defaults: firstOfEach(defaults.map(renamed), (repo) => repo) } : {}) };
};

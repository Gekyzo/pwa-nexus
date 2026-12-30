import { APP_SLUG } from '#config';
import { SEED_ENTRIES } from '#catalog-seed';

export const CATALOG_KEY = `${APP_SLUG}.catalog`;
export const KINDS = ['app', 'project', 'idea'];
const nameKey = (name) => String(name).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const copy = (entry) => ({ ...entry });

export const emptyCatalog = () => ({
  version: 1, entries: SEED_ENTRIES.map(copy), offered: SEED_ENTRIES.map(({ id }) => id),
});
export const normalizeCatalog = (data) => {
  if (!data || data.version !== 1 || !Array.isArray(data.entries) || !Array.isArray(data.offered)) return null;
  if (!data.offered.every((id) => typeof id === 'string')) return null;
  const entries = [];
  for (const raw of data.entries) {
    if (!raw || typeof raw !== 'object' || typeof raw.id !== 'string' || !/^[\w./-]+$/.test(raw.id)
      || typeof raw.name !== 'string' || !raw.name.trim() || raw.name.length > 80
      || !KINDS.includes(raw.kind)) return null;
    const entry = { id: raw.id, name: raw.name.trim(), kind: raw.kind };
    for (const key of ['summary', 'family', 'path', 'repo']) {
      if (raw[key] !== undefined && typeof raw[key] !== 'string') return null;
      entry[key] = (raw[key] ?? '').trim();
    }
    if (entry.summary.length > 500 || entry.family.length > 60 || entry.path.length > 200 || entry.repo.length > 120) return null;
    entries.push(entry);
  }
  if (new Set(entries.map(({ id }) => id)).size !== entries.length) return null;
  return { version: 1, entries, offered: [...new Set(data.offered)] };
};
export const offerSeed = (catalog) => {
  const offered = new Set(catalog.offered);
  const entries = catalog.entries.map((entry) => {
    if (entry.id !== 'calendar-2.0') return entry;
    const seed = SEED_ENTRIES.find(({ id }) => id === entry.id);
    const nameTaken = catalog.entries.some((other) => other !== entry && nameKey(other.name) === nameKey(seed.name));
    const oldSummary = entry.summary === 'Calendar prototype'
      || entry.summary === 'SEED Calendar for Android with project-linked events, reminders and a home screen widget';
    return {
      ...entry,
      name: entry.name === entry.id && !nameTaken ? seed.name : entry.name,
      summary: oldSummary ? seed.summary : entry.summary,
      repo: oldSummary && !entry.repo ? seed.repo : entry.repo,
    };
  });
  return {
    ...catalog,
    entries: [...entries, ...SEED_ENTRIES.filter(({ id }) => !offered.has(id) && !catalog.entries.some((e) => e.id === id)).map(copy)],
    offered: SEED_ENTRIES.map(({ id }) => id),
  };
};
export const findEntry = (catalog, id) => catalog.entries.find((entry) => entry.id === id) ?? null;
export const searchEntries = (catalog, query, kind = '') => {
  const words = nameKey(query).split(' ').filter(Boolean);
  return catalog.entries.filter((entry) => (!kind || entry.kind === kind)
    && words.every((word) => nameKey([entry.name, entry.summary, entry.family, entry.path].join(' ')).includes(word)));
};
export const relatedEntries = (catalog, candidate, limit = 6) => {
  const words = new Set(nameKey(candidate.name).split(' ').filter((word) => word.length > 2));
  return catalog.entries.filter((entry) => entry.id !== candidate.id).map((entry) => ({
    entry,
    score: (candidate.family && candidate.family.toLowerCase() === entry.family.toLowerCase() ? 3 : 0)
      + [...words].filter((word) => nameKey(entry.name + ' ' + entry.summary).includes(word)).length,
  })).filter(({ score }) => score > 0).sort((a, b) => b.score - a.score || a.entry.name.localeCompare(b.entry.name))
    .slice(0, limit).map(({ entry }) => entry);
};
export const saveEntry = (catalog, input, { id: newId = crypto.randomUUID() } = {}) => {
  const name = String(input.name ?? '').trim();
  if (!name || name.length > 80) return { error: 'name' };
  const existing = input.id ? findEntry(catalog, input.id) : null;
  if (input.id && !existing) return { error: 'missing' };
  if (catalog.entries.some((entry) => entry.id !== input.id && nameKey(entry.name) === nameKey(name))) return { error: 'duplicate' };
  const id = input.id ?? `custom/${newId}`;
  const entry = { id, name, kind: KINDS.includes(input.kind) ? input.kind : 'idea' };
  for (const key of ['summary', 'family', 'path', 'repo']) entry[key] = String(input[key] ?? '').trim();
  if (entry.summary.length > 500 || entry.family.length > 60 || entry.path.length > 200 || entry.repo.length > 120) return { error: 'length' };
  return { catalog: { ...catalog, entries: existing
    ? catalog.entries.map((item) => item.id === id ? entry : item)
    : [...catalog.entries, entry] } };
};
export const removeEntry = (catalog, id) => ({ ...catalog, entries: catalog.entries.filter((entry) => entry.id !== id) });

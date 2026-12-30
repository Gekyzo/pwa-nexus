import test from 'node:test';
import assert from 'node:assert/strict';
import { directoryProjects, pageOf } from '../src/atlas.js';
import { pathOf, parsePath } from '../src/atlas-route.js';

const projects = [
  { repo: 'owner/bodega', label: 'Bodega' },
  { repo: 'owner/attire', label: 'Attire' },
  { repo: 'other/new-work', label: 'New work' },
];

test('atlas directory searches labels and repositories and preserves index order by default (MAP-001)', () => {
  assert.deepEqual(directoryProjects(projects, 'owner').map((p) => p.label), ['Bodega', 'Attire']);
  assert.deepEqual(directoryProjects(projects, 'new work').map((p) => p.repo), ['other/new-work']);
  assert.deepEqual(directoryProjects(projects, 'none'), []);
  assert.deepEqual(projects.map((p) => p.label), ['Bodega', 'Attire', 'New work']);
});

test('atlas directory sorts a copy in both directions', () => {
  assert.deepEqual(directoryProjects(projects, '', 'az').map((p) => p.label), ['Attire', 'Bodega', 'New work']);
  assert.deepEqual(directoryProjects(projects, '', 'za').map((p) => p.label), ['New work', 'Bodega', 'Attire']);
});

test('portfolio pagination clamps after filtering or removing entries (CAT-001)', () => {
  const entries = Array.from({ length: 25 }, (_, id) => ({ id }));
  assert.deepEqual(pageOf(entries, 2).entries.map((entry) => entry.id), [24]);
  assert.deepEqual(pageOf(entries.slice(0, 4), 2), { page: 0, pages: 1, entries: entries.slice(0, 4) });
  assert.deepEqual(pageOf([], 3), { page: 0, pages: 0, entries: [] });
});

test('module and detail routes round trip and reject malformed paths (NAV-001)', () => {
  for (const route of [
    { view: 'projects', repo: 'owner/a b', idea: null },
    { view: 'ideas', repo: null, idea: 'A/B & C' },
    { view: 'catalog', repo: null, idea: null },
    { view: 'settings', repo: null, idea: null },
  ]) assert.deepEqual(parsePath(pathOf(route)), route);
  for (const hash of ['#/projects/%broken', '#/settings/extra', '#/unknown', '#/projects/']) assert.equal(parsePath(hash), null);
});

test('suite membership follows the repository and combines with search and sort', () => {
  const calendar = { repo: 'gekyzo/Calendar', label: 'Agenda' };
  const entries = [...projects, calendar, { repo: 'other/calendar', label: 'Calendar' }];
  assert.deepEqual(directoryProjects(entries, '', 'default', 'orbit'), [calendar]);
  assert.deepEqual(directoryProjects(entries, 'agenda', 'az', 'orbit'), [calendar]);
  assert.deepEqual(directoryProjects(entries, 'owner', 'az', 'orbit'), []);
  assert.deepEqual(directoryProjects(entries, 'owner', 'az', 'none'), [projects[1], projects[0]]);
  assert.deepEqual(directoryProjects(entries, 'calendar'), entries.slice(-2));
});

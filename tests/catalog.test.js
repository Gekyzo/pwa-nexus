import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyCatalog, normalizeCatalog, offerSeed, saveEntry, removeEntry, searchEntries, relatedEntries } from '#catalog';

test('seeded personal inventory is a valid local catalog (CAT-1, CAT-2)', () => {
  const catalog = emptyCatalog();
  assert.ok(catalog.entries.length >= 40);
  assert.equal(normalizeCatalog(catalog)?.entries.length, catalog.entries.length);
  assert.ok(catalog.entries.some(({ id }) => id === 'polaris/bodega'));
  assert.ok(catalog.entries.every(({ path }) => !path || path.startsWith('personal/') || path.startsWith('polaris/')));
});
test('offering the seed does not restore a removed entry (CAT-2)', () => {
  const catalog = emptyCatalog();
  const removed = removeEntry(catalog, 'polaris/bodega');
  assert.equal(offerSeed(removed).entries.some(({ id }) => id === 'polaris/bodega'), false);
});
test('search finds a family and checks duplicate idea names (CAT-3)', () => {
  const catalog = emptyCatalog();
  assert.deepEqual(searchEntries(catalog, 'bodega').map(({ id }) => id), ['pwa-shopping-list', 'polaris/bodega']);
  assert.equal(saveEntry(catalog, { name: 'BÓDEGA', kind: 'idea' }, { id: 'one' }).error, 'duplicate');
  assert.ok(relatedEntries(catalog, { name: 'Shopping list', family: 'Bodega' }).some(({ id }) => id === 'polaris/bodega'));
});
test('idea entries are first-class and survive export normalization (CAT-4)', () => {
  const catalog = emptyCatalog();
  const result = saveEntry(catalog, { name: 'Recurring bill calendar', kind: 'idea', summary: 'Track due dates', family: 'Maney' }, { id: 'one' });
  assert.equal(result.error, undefined);
  const loaded = normalizeCatalog(JSON.parse(JSON.stringify(result.catalog)));
  assert.equal(loaded.entries.at(-1).kind, 'idea');
  assert.equal(loaded.entries.at(-1).id, 'custom/one');
});
test('a malformed catalog is rejected rather than erasing valid entries (CAT-1)', () => {
  const catalog = emptyCatalog();
  assert.equal(normalizeCatalog({ ...catalog, entries: [{ id: 'x', name: '', kind: 'idea' }] }), null);
  assert.equal(normalizeCatalog({ ...catalog, version: 2 }), null);
});
test('Calendar upgrades the original portfolio entry and respects edits and removals', () => {
  const catalog = emptyCatalog();
  const [calendar] = searchEntries(catalog, 'calendar-2.0');
  assert.equal(calendar.name, 'Calendar');
  assert.equal(calendar.repo, 'Gekyzo/calendar');
  assert.equal(calendar.path, 'personal/calendar-2.0');
  Object.assign(calendar, { name: calendar.id, summary: 'Calendar prototype', repo: '' });
  assert.deepEqual(offerSeed(catalog), emptyCatalog());
  Object.assign(calendar, { name: 'Agenda', summary: 'My agenda', repo: 'user/agenda' });
  assert.deepEqual(offerSeed(catalog), catalog);
  assert.deepEqual(searchEntries(offerSeed(removeEntry(catalog, calendar.id)), 'calendar-2.0'), []);
});

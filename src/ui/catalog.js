import { CATALOG_KEY, emptyCatalog, normalizeCatalog, offerSeed, saveEntry, removeEntry, searchEntries, relatedEntries } from '#catalog';
import { loadDoc, saveDoc } from '#storage';
import { pageOf } from '#atlas';
import { $, el, t, render, showToast } from '#ui/context';

const storage = (() => { try { return window.localStorage; } catch { return null; } })();
const fresh = () => emptyCatalog();
let catalog = storage ? loadDoc(storage, { key: CATALOG_KEY, normalize: (data) => {
  const clean = normalizeCatalog(data);
  return clean && offerSeed(clean);
}, empty: fresh }) : fresh();
let editing = null;
let page = 0;

const commit = (next) => {
  catalog = next;
  if (!storage || !saveDoc(storage, CATALOG_KEY, catalog)) showToast(t('catalog.notSaved'));
  render();
};
const option = (value, label) => el('option', { value, textContent: label });
const fields = () => ({
  id: editing,
  name: $('catalog-name').value,
  kind: $('catalog-kind-edit').value,
  summary: $('catalog-summary').value,
  family: $('catalog-family').value,
  path: $('catalog-path').value,
  repo: $('catalog-repo').value,
});
const suggestions = () => {
  const candidate = fields();
  const similar = relatedEntries(catalog, candidate);
  $('catalog-similar').replaceChildren(
    ...similar.map((entry) => el('li', { textContent: `${entry.name} · ${entry.family || t('catalog.noFamily')}` })),
  );
  $('catalog-similar-wrap').hidden = similar.length === 0;
};
const openForm = (entry = null) => {
  editing = entry?.id ?? null;
  $('catalog-form').hidden = false;
  $('catalog-form-title').textContent = t(entry ? 'catalog.edit' : 'catalog.new');
  $('catalog-name').value = entry?.name ?? '';
  $('catalog-kind-edit').value = entry?.kind ?? 'idea';
  $('catalog-summary').value = entry?.summary ?? '';
  $('catalog-family').value = entry?.family ?? '';
  $('catalog-path').value = entry?.path ?? '';
  $('catalog-repo').value = entry?.repo ?? '';
  $('catalog-delete').hidden = !entry;
  suggestions();
  $('catalog-name').focus();
};
const closeForm = () => {
  editing = null;
  $('catalog-form').hidden = true;
};
const row = (entry) => {
  const name = el('button', { type: 'button', className: 'item-row-name', onclick: () => openForm(entry) }, [
    el('span', { textContent: entry.name }),
    el('small', { className: 'item-row-meta', textContent: [t(`catalog.${entry.kind}`), entry.family].filter(Boolean).join(' · ') }),
    ...(entry.summary ? [el('small', { className: 'item-row-meta', textContent: entry.summary })] : []),
  ]);
  const body = el('div', { className: 'item-row-body' }, [name]);
  if (/^[\w.-]+\/[\w.-]+$/.test(entry.repo)) {
    const link = el('a', { className: 'button quiet', href: `https://github.com/${entry.repo}`, target: '_blank', rel: 'noopener noreferrer', textContent: 'GitHub' });
    body.append(link);
  }
  return el('li', { className: 'item-row' }, [body]);
};

export const renderCatalog = () => {
  $('catalog').hidden = $('catalog').dataset.active !== 'true';
  const query = $('catalog-search').value;
  const kind = $('catalog-filter').value;
  const entries = searchEntries(catalog, query, kind).sort((a, b) => a.name.localeCompare(b.name));
  const paged = pageOf(entries, page);
  const { pages } = paged;
  page = paged.page;
  $('catalog-count').textContent = t('catalog.count', { count: entries.length });
  for (const id of ['catalog-filter', 'catalog-kind-edit']) {
    for (const item of $(id).options) item.textContent = t(item.value ? `catalog.${item.value}` : 'catalog.all');
  }
  $('catalog-list').replaceChildren(...paged.entries.map(row));
  $('catalog-pager').hidden = pages <= 1;
  $('catalog-page-count').textContent = t('catalog.page', { page: page + 1, pages });
  $('catalog-prev').disabled = page === 0;
  $('catalog-next').disabled = page >= pages - 1;
  $('catalog-empty').hidden = entries.length > 0;
};
export const setCatalogVisible = (on) => { $('catalog').dataset.active = String(on); };
export const bind = () => {
  $('catalog-filter').replaceChildren(option('', t('catalog.all')), ...['app', 'project', 'idea'].map((kind) => option(kind, t(`catalog.${kind}`))));
  $('catalog-kind-edit').replaceChildren(...['app', 'project', 'idea'].map((kind) => option(kind, t(`catalog.${kind}`))));
  $('catalog-search').addEventListener('input', () => { page = 0; render(); });
  $('catalog-filter').addEventListener('change', () => { page = 0; render(); });
  $('catalog-prev').addEventListener('click', () => { page -= 1; render(); });
  $('catalog-next').addEventListener('click', () => { page += 1; render(); });
  $('catalog-add').addEventListener('click', () => openForm());
  $('catalog-cancel').addEventListener('click', closeForm);
  $('catalog-name').addEventListener('input', suggestions);
  $('catalog-family').addEventListener('input', suggestions);
  $('catalog-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const result = saveEntry(catalog, fields());
    if (result.error) { showToast(t(`catalog.error.${result.error}`)); return; }
    commit(result.catalog);
    closeForm();
  });
  $('catalog-delete').addEventListener('click', () => {
    if (!editing || !window.confirm(t('catalog.confirmDelete'))) return;
    commit(removeEntry(catalog, editing));
    closeForm();
  });
  $('catalog-export').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(catalog, null, 2)], { type: 'application/json' }));
    el('a', { href: url, download: `nexus-catalog-${new Date().toISOString().slice(0, 10)}.json` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  $('catalog-import').addEventListener('click', () => $('catalog-import-file').click());
  $('catalog-import-file').addEventListener('change', async (event) => {
    const [file] = event.target.files;
    event.target.value = '';
    if (!file) return;
    let imported;
    try { imported = normalizeCatalog(JSON.parse(await file.text())); } catch { /* Invalid file. */ }
    if (!imported) { showToast(t('catalog.invalid')); return; }
    if (!window.confirm(t('catalog.confirmImport', { count: imported.entries.length }))) return;
    commit(imported);
    closeForm();
  });
};

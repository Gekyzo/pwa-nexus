const VIEWS = new Set(['projects', 'ideas', 'catalog', 'settings']);
export const pathOf = ({ view, repo, idea }) => {
  const detail = view === 'projects' ? repo : view === 'ideas' ? idea : null;
  return `#/${view}${detail ? `/${encodeURIComponent(detail)}` : ''}`;
};
export const parsePath = (hash) => {
  const match = /^#\/(projects|ideas|catalog|settings)(?:\/(.+))?$/.exec(hash);
  if (!match || !VIEWS.has(match[1])) return null;
  try {
    const detail = match[2] ? decodeURIComponent(match[2]) : null;
    if (detail && (match[1] === 'catalog' || match[1] === 'settings')) return null;
    return { view: match[1], repo: match[1] === 'projects' ? detail : null, idea: match[1] === 'ideas' ? detail : null };
  } catch { return null; }
};

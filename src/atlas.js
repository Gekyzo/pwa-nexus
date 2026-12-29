export const directoryProjects = (projects, query = '', order = 'default') => {
  const words = query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches = projects.filter(({ label, repo }) => words.every((word) => `${label} ${repo}`.toLocaleLowerCase().includes(word)));
  if (order === 'az' || order === 'za') matches.sort((a, b) => (order === 'az' ? 1 : -1) * a.label.localeCompare(b.label));
  return matches;
};

export const pageOf = (entries, requestedPage, size = 12) => {
  const pages = Math.ceil(entries.length / size);
  const page = Math.max(0, Math.min(requestedPage, Math.max(0, pages - 1)));
  return { page, pages, entries: entries.slice(page * size, (page + 1) * size) };
};

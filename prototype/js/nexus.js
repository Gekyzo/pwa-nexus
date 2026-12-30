(() => {
  // src/config.js
  var APP_SLUG = "nexus-atlas-demo";

  // src/roadmap.js
  var MAX_TITLE = 80;
  var MAX_BODY = 500;
  var HEADING = /^(#{1,3})\s+(.*?)\s*$/;
  var BULLET = /^[-*]\s+(.*)$/;
  var CONTINUATION = /^\s+\S/;
  var BOLD = /^\*\*(.+?)\*\*\s*(.*)$/;
  var blank = (line) => line !== void 0 && line.trim() === "";
  var cleanTitle = (text) => text.replace(/\*/g, "").replace(/\s+/g, " ").trim().replace(/\.+$/, "").trim();
  var readItem = (text) => {
    const bold = text.match(BOLD);
    if (!bold) return { title: cleanTitle(text), body: "" };
    return { title: cleanTitle(bold[1]), body: bold[2].replace(/^\.\s*/, "").trim() };
  };
  var lineOf = ({ title, body }) => body ? `- **${title}.** ${body}` : `- **${title}.**`;
  var retitle = (line, title) => {
    const bold = line.match(/^([-*]\s+)\*\*.+?\*\*(.*)$/);
    return bold ? `${bold[1]}**${title}.**${bold[2].replace(/^\./, "")}` : lineOf({ title, body: "" });
  };
  var parse = (md) => {
    const eol = md.includes("\r\n") ? "\r\n" : "\n";
    const lines = md.split(eol);
    const sections = [];
    let parent = null;
    let section = null;
    let item = null;
    lines.forEach((line, index) => {
      const heading = line.match(HEADING);
      if (heading) {
        item = null;
        const level = heading[1].length;
        if (level === 1) {
          section = null;
          parent = null;
          return;
        }
        const title = heading[2].replace(/\s+#+$/, "");
        if (level === 2) parent = title;
        const path = level === 3 && parent ? `${parent} / ${title}` : title;
        section = { path, title, level, start: index, end: index + 1, items: [] };
        sections.push(section);
        return;
      }
      if (!section) return;
      section.end = index + 1;
      const bullet = line.match(BULLET);
      if (bullet) {
        item = { ...readItem(bullet[1]), start: index, end: index + 1 };
        section.items.push(item);
      } else if (item && CONTINUATION.test(line)) {
        item.end = index + 1;
        item.body = [item.body, line.trim()].filter(Boolean).join(" ");
      } else item = null;
    });
    return { eol, lines, sections };
  };
  var sectionsOf = (md) => parse(md).sections.map(({ path, title, level, items }) => ({
    path,
    title,
    level,
    items: items.map(
      ({ title: name, body }, index) => items.slice(0, index).some((other) => other.title === name) ? { title: name, body, duplicate: true } : { title: name, body }
    )
  }));
  var treeOf = (sections) => sections.reduce((tree, section) => {
    const parent = tree.at(-1);
    const nested = section.level === 3 && section.path !== section.title && parent;
    const node = { ...section, total: section.items.length, children: [] };
    if (!nested) return [...tree, node];
    return [...tree.slice(0, -1), { ...parent, total: parent.total + node.total, children: [...parent.children, node] }];
  }, []);
  var outlineOf = (sections) => treeOf(sections).flatMap(({ path, title, children }) => [
    { path, title: path, depth: 0 },
    ...children.map((child) => ({ path: child.path, title: child.title, depth: 1 }))
  ]);
  var fold = (text) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  var filterTree = (tree, query) => {
    const words = fold(query).split(/\s+/).filter(Boolean);
    if (words.length === 0) return tree;
    const matches = ({ title, body }) => {
      const text = fold(`${title} ${body}`);
      return words.every((word) => text.includes(word));
    };
    const keep = (section) => {
      const items = section.items.filter(matches);
      const children = section.children.map(keep).filter(Boolean);
      const total = items.length + children.reduce((sum, child) => sum + child.total, 0);
      return total ? { ...section, items, children, total } : null;
    };
    return tree.map(keep).filter(Boolean);
  };
  var oneLine = (body) => String(body ?? "").replace(/\s*[\r\n]+\s*/g, " ").trim();
  var cleanItem = ({ title, body } = {}) => {
    const name = cleanTitle(String(title ?? ""));
    if (!name) return { error: { key: "error.titleRequired" } };
    if (name.length > MAX_TITLE) return { error: { key: "error.titleTooLong", params: { max: MAX_TITLE } } };
    const text = oneLine(body);
    if (text.length > MAX_BODY) return { error: { key: "error.bodyTooLong", params: { max: MAX_BODY } } };
    return { item: { title: name, body: text } };
  };
  var fail = (md, key) => ({ text: md, error: { key } });
  var sameTitle = (a, b) => a.toLowerCase() === b.toLowerCase();
  var sectionAt = (model2, path) => model2.sections.find((section) => section.path === path) ?? null;
  var itemAt = (section, title) => section.items.find((item) => item.title === title) ?? null;
  var splice = (model2, start, count, inserted) => {
    const lines = [...model2.lines];
    lines.splice(start, count, ...inserted);
    return lines.join(model2.eol);
  };
  var lastText = (model2, section) => {
    let at = section.end - 1;
    while (at > section.start && blank(model2.lines[at])) at -= 1;
    return at;
  };
  var locate = (model2, ref) => {
    const section = sectionAt(model2, ref.path);
    if (!section) return { error: "error.sectionMissing" };
    const item = itemAt(section, ref.title);
    return item ? { section, item } : { error: "error.itemMissing" };
  };
  var itemOf = (md, ref) => {
    const { item } = locate(parse(md), ref);
    return item ? { title: item.title, body: item.body } : null;
  };
  var insert = (md, path, title, lines) => {
    const model2 = parse(md);
    const section = sectionAt(model2, path);
    if (!section) return fail(md, "error.sectionMissing");
    if (section.items.some((other) => sameTitle(other.title, title))) return fail(md, "error.titleTaken");
    const last = section.items.at(-1);
    if (last) return { text: splice(model2, last.end, 0, lines) };
    return { text: splice(model2, lastText(model2, section) + 1, 0, ["", ...lines]) };
  };
  var addItem = (md, path, input) => {
    if (!sectionAt(parse(md), path)) return fail(md, "error.sectionMissing");
    const { item, error } = cleanItem(input);
    if (error) return { text: md, error };
    return insert(md, path, item.title, [lineOf(item)]);
  };
  var editItem = (md, ref, input) => {
    const model2 = parse(md);
    const { section, item: found, error: missing2 } = locate(model2, ref);
    if (missing2) return fail(md, missing2);
    const keepsBody = oneLine(input?.body) === found.body;
    const { item, error } = cleanItem(keepsBody ? { title: input?.title, body: "" } : input);
    if (error) return { text: md, error };
    const keepsTitle = sameTitle(item.title, found.title);
    if (!keepsTitle && section.items.some((other) => other !== found && sameTitle(other.title, item.title))) return fail(md, "error.titleTaken");
    if (keepsBody) {
      if (item.title === found.title) return { text: md };
      return { text: splice(model2, found.start, 1, [retitle(model2.lines[found.start], item.title)]) };
    }
    return { text: splice(model2, found.start, found.end - found.start, [lineOf(item)]) };
  };
  var deleteItem = (md, ref) => {
    const model2 = parse(md);
    const { item, error } = locate(model2, ref);
    if (error) return fail(md, error);
    const lines = [...model2.lines];
    lines.splice(item.start, item.end - item.start);
    const at = item.start;
    if (blank(lines[at - 1]) && (at === lines.length || blank(lines[at]))) lines.splice(at - 1, 1);
    return { text: lines.join(model2.eol) };
  };
  var moveItem = (md, ref, toPath) => {
    const model2 = parse(md);
    const { item, error } = locate(model2, ref);
    if (error) return fail(md, error);
    if (!sectionAt(model2, toPath)) return fail(md, "error.sectionMissing");
    if (toPath === ref.path) return { text: md };
    const added = insert(deleteItem(md, ref).text, toPath, item.title, model2.lines.slice(item.start, item.end));
    return added.error ? { text: md, error: added.error } : added;
  };

  // src/ideas.js
  var IDEAS_REPO = "Gekyzo/pwa-nexus";
  var IDEAS_PATH = "IDEAS.md";
  var PARTS = ["Features", "Specs", "Notes"];
  var MAX_NAME = 80;
  var TOP = /^(#{1,2})\s+(.*?)\s*$/;
  var blank2 = (line) => line.trim() === "";
  var sameName = (a, b) => a.toLowerCase() === b.toLowerCase();
  var cleanName = (name) => {
    const clean = String(name ?? "").replace(/\s+/g, " ").trim().replace(/(^|\s)#+$/, "").trim();
    if (!clean) return { error: { key: "error.nameRequired" } };
    if (clean.length > MAX_NAME) return { error: { key: "error.nameTooLong", params: { max: MAX_NAME } } };
    if (clean.includes("/")) return { error: { key: "error.nameSlash" } };
    return { name: clean };
  };
  var model = (md) => {
    const text = md ?? "";
    const eol = text.includes("\r\n") ? "\r\n" : "\n";
    const lines = text === "" ? [] : text.split(eol);
    const tops = lines.flatMap((line, index) => {
      const match = line.match(TOP);
      return match ? [{ level: match[1].length, name: match[2].replace(/\s+#+$/, ""), start: index }] : [];
    });
    const ideas = tops.map((top, index) => ({ ...top, end: tops[index + 1]?.start ?? lines.length })).filter((top) => top.level === 2);
    return { text, eol, lines, ideas };
  };
  var find = ({ ideas }, name) => ideas.find((idea) => idea.name === name) ?? null;
  var taken = ({ ideas }, name, except = null) => ideas.some((idea) => idea !== except && sameName(idea.name, name));
  var fail2 = (md, key) => ({ text: md, error: { key } });
  var trimmed = ({ text, eol, lines }) => {
    const kept = [...lines];
    while (kept.length && blank2(kept.at(-1))) kept.pop();
    return { kept, final: text === "" || text.endsWith(eol) };
  };
  var append = (m, block) => {
    const { kept, final } = trimmed(m);
    const head = kept.length ? kept : ["# Ideas"];
    return [...head, "", ...block, ...final ? [""] : []].join(m.eol);
  };
  var addIdea = (md, input) => {
    const m = model(md);
    const { name, error } = cleanName(input);
    if (error) return { text: md, error };
    if (taken(m, name)) return fail2(md, "error.ideaTaken");
    return { text: append(m, [`## ${name}`, ...PARTS.flatMap((part) => ["", `### ${part}`])]) };
  };
  var renameIdea = (md, from, input) => {
    const m = model(md);
    const idea = find(m, from);
    if (!idea) return fail2(md, "error.ideaMissing");
    const { name, error } = cleanName(input);
    if (error) return { text: md, error };
    if (name === idea.name) return { text: md };
    if (taken(m, name, idea)) return fail2(md, "error.ideaTaken");
    const lines = [...m.lines];
    lines[idea.start] = `## ${name}`;
    return { text: lines.join(m.eol) };
  };
  var deleteIdea = (md, name) => {
    const m = model(md);
    const idea = find(m, name);
    if (!idea) return fail2(md, "error.ideaMissing");
    const lines = [...m.lines];
    lines.splice(idea.start, idea.end - idea.start);
    if (idea.end < m.lines.length) return { text: lines.join(m.eol) };
    return { text: trimmed({ ...m, lines }).kept.concat(m.text.endsWith(m.eol) ? [""] : []).join(m.eol) };
  };
  var ideaText = (md, name) => {
    const m = model(md);
    const idea = find(m, name);
    if (!idea) return null;
    const lines = m.lines.slice(idea.start, idea.end);
    while (lines.length && blank2(lines.at(-1))) lines.pop();
    return lines.join(m.eol);
  };
  var restoreIdea = (md, name, text) => {
    const m = model(md);
    if (taken(m, name)) return fail2(md, "error.ideaTaken");
    return { text: append(m, String(text).split(/\r?\n/)) };
  };
  var COUNTED = { features: "Features", specs: "Specs", notes: "Notes" };
  var ideasOf = (md) => treeOf(sectionsOf(md ?? "")).filter((node) => node.level === 2).map((node, index, all) => {
    const counts = Object.fromEntries(
      Object.entries(COUNTED).map(([key, title]) => [key, node.children.find((part) => part.title === title)?.items.length ?? 0])
    );
    const idea = { name: node.title, parts: node.children, total: node.total, counts };
    return all.slice(0, index).some((other) => sameName(other.title, node.title)) ? { ...idea, duplicate: true } : idea;
  });

  // src/queue.js
  var ROADMAP_PATH = "ROADMAP.md";
  var OPS = ["add", "edit", "move", "delete", "addIdea", "renameIdea", "deleteIdea", "restoreIdea"];
  var REPO = /^[\w.-]+\/[\w.-]+$/;
  var STOPS = ["auth", "rateLimit", "network"];
  var makeEntry = (repo, op, args, { id = crypto.randomUUID(), now = Date.now(), file = ROADMAP_PATH } = {}) => ({
    id,
    repo,
    ...file === ROADMAP_PATH ? {} : { file },
    op,
    args,
    createdAt: now
  });
  var fileOf = (entry) => entry.file ?? ROADMAP_PATH;
  var isObject = (value) => typeof value === "object" && value !== null;
  var isRef = (ref) => isObject(ref) && typeof ref.path === "string" && typeof ref.title === "string";
  var isItem = (item) => isObject(item) && typeof item.title === "string" && typeof item.body === "string";
  var isBase = (base2) => base2 === void 0 || isItem(base2);
  var isText = (value) => typeof value === "string";
  var isTextBase = (base2) => base2 === void 0 || isText(base2);
  var ARGS = {
    add: ({ path, item }) => typeof path === "string" && isItem(item),
    edit: ({ ref, item, base: base2 }) => isRef(ref) && isItem(item) && isBase(base2),
    move: ({ ref, to }) => isRef(ref) && typeof to === "string",
    delete: ({ ref, base: base2 }) => isRef(ref) && isBase(base2),
    addIdea: ({ name }) => isText(name),
    renameIdea: ({ name, to, base: base2 }) => isText(name) && isText(to) && isTextBase(base2),
    deleteIdea: ({ name, base: base2 }) => isText(name) && isTextBase(base2),
    restoreIdea: ({ name, lines }) => isText(name) && isText(lines)
  };
  var isEntry = (value) => typeof value === "object" && value !== null && typeof value.id === "string" && value.id !== "" && typeof value.repo === "string" && REPO.test(value.repo) && (value.file === void 0 || typeof value.file === "string" && value.file !== "") && OPS.includes(value.op) && isObject(value.args) && ARGS[value.op](value.args) && typeof value.createdAt === "number" && (value.stale === void 0 || typeof value.stale === "boolean") && (value.sent === void 0 || typeof value.sent === "boolean");
  var changed = (md, { ref, base: base2 }) => {
    if (!base2) return false;
    const now = itemOf(md, ref);
    return now !== null && (now.title !== base2.title || now.body !== base2.body);
  };
  var ideaChanged = (md, { name, base: base2 }) => {
    if (base2 === void 0) return false;
    const now = ideaText(md, name);
    return now !== null && now !== base2;
  };
  var run = (md, op, args) => {
    if ((op === "edit" || op === "delete") && changed(md, args)) return { text: md, error: { key: "error.itemChanged" } };
    if ((op === "renameIdea" || op === "deleteIdea") && ideaChanged(md, args)) return { text: md, error: { key: "error.itemChanged" } };
    if (op === "addIdea") return addIdea(md, args.name);
    if (op === "renameIdea") return renameIdea(md, args.name, args.to);
    if (op === "deleteIdea") return deleteIdea(md, args.name);
    if (op === "restoreIdea") return restoreIdea(md, args.name, args.lines);
    if (op === "add") return addItem(md, args.path, args.item);
    if (op === "edit") return editItem(md, args.ref, args.item);
    if (op === "move") return moveItem(md, args.ref, args.to);
    if (op === "delete") return deleteItem(md, args.ref);
    return { text: md, error: { key: "error.unknownAction" } };
  };
  var applyEntry = (md, { op, args }) => {
    try {
      return run(md, op, args);
    } catch {
      return { text: md, error: { key: "error.unknownAction" } };
    }
  };
  var messageOf = (entry) => {
    const { op, args } = entry;
    if (op === "addIdea") return `Add idea: ${args.name}`;
    if (op === "renameIdea") return `Rename idea to ${args.to}: ${args.name}`;
    if (op === "deleteIdea") return `Delete idea: ${args.name}`;
    if (op === "restoreIdea") return `Restore idea: ${args.name}`;
    const noun = fileOf(entry) === ROADMAP_PATH ? "roadmap item" : "idea entry";
    if (op === "add") return `Add ${noun}: ${args.item.title}`;
    if (op === "edit") return `Edit ${noun}: ${args.ref.title}`;
    if (op === "move") return `Move ${noun} to ${args.to}: ${args.ref.title}`;
    return `Delete ${noun}: ${args.ref.title}`;
  };
  var commitMessageOf = (entry, version = null) => `${messageOf(entry)} [pwa-nexus]

Via: ${version ? `pwa-nexus ${version}` : "pwa-nexus"}`;
  var enqueue = (state2, entry) => ({ state: { ...state2, queue: [...state2.queue, entry] } });
  var discardEntry = (state2, id) => ({ state: { ...state2, queue: state2.queue.filter((entry) => entry.id !== id) } });
  var restoreEntry = (state2, entry, index, committed2 = []) => {
    if (committed2.includes(entry.id) || state2.queue.some((one) => one.id === entry.id)) return { state: state2 };
    const queue = [...state2.queue];
    queue.splice(Math.min(index, queue.length), 0, entry);
    return { state: { ...state2, queue } };
  };
  var undoDeleteOf = (state2, { id }, { maybeSent: maybeSent2 }) => {
    const queued = state2.queue.find((entry) => entry.id === id);
    if (!queued) return { discard: false, readd: true };
    const sure = !maybeSent2 && !queued.sent;
    return { discard: true, readd: !sure };
  };
  var withoutEntries = (state2, ids) => ({ ...state2, queue: state2.queue.filter((entry) => !ids.includes(entry.id)) });
  var pendingOf = (state2, repo, file = ROADMAP_PATH) => state2.queue.filter((entry) => entry.repo === repo && fileOf(entry) === file);
  var settleQueue = (state2, { done, stale, sent = [] }) => ({
    ...state2,
    queue: state2.queue.filter((entry) => !done.includes(entry.id)).map((entry) => stale.includes(entry.id) ? { ...entry, stale: true } : entry).map((entry) => sent.includes(entry.id) ? { ...entry, sent: true } : entry)
  });
  var sameItem = (found, item) => found !== null && found.title === item.title && found.body === item.body;
  var isApplied = (md, { op, args }) => {
    if (op === "addIdea" || op === "restoreIdea") return ideaText(md, args.name) !== null;
    if (op === "renameIdea") return ideaText(md, args.to) !== null && ideaText(md, args.name) === null;
    if (op === "deleteIdea") return ideaText(md, args.name) === null;
    if (op === "add") return sameItem(itemOf(md, { path: args.path, title: args.item.title }), args.item);
    if (op === "edit") {
      const renamed2 = args.item.title !== args.ref.title;
      return sameItem(itemOf(md, { path: args.ref.path, title: args.item.title }), args.item) && (!renamed2 || itemOf(md, args.ref) === null);
    }
    if (op === "move") return itemOf(md, { path: args.to, title: args.ref.title }) !== null && itemOf(md, args.ref) === null;
    if (itemOf(md, args.ref) !== null) return false;
    if (!args.base) return true;
    const { title, body } = args.base;
    return !sectionsOf(md).some((section) => section.items.some((one) => one.title === title || body && one.body === body));
  };
  var viewOf = (text, entries) => entries.reduce(
    (view, entry) => {
      if (entry.stale) return view;
      const result = applyEntry(view.text, entry);
      if (result.error && entry.sent && isApplied(view.text, entry)) return view;
      return result.error ? { ...view, failed: [...view.failed, entry.id] } : { ...view, text: result.text };
    },
    { text, failed: [] }
  );
  var roadmapView = (cached, entries) => {
    if (!cached || cached.missing) return { text: null, sections: [], failed: [] };
    const { text, failed } = viewOf(cached.text, entries);
    return { text, sections: sectionsOf(text), failed };
  };
  var hasSection = (sections, path) => sections.some((section) => section.path === path);
  var checkEach = (plans) => {
    const entries = [];
    for (const { repo, text: start, entries: planned } of plans) {
      let text = start ?? "";
      for (const entry of planned) {
        const result = applyEntry(text, entry);
        if (result.error) return { repo, error: result.error };
        if (result.text === text) continue;
        text = result.text;
        entries.push(entry);
      }
    }
    return { entries };
  };
  var stopsSync = (type) => STOPS.includes(type);
  var syncShare = (done, total) => total > 0 ? Math.min(Math.max(done / total, 0), 1) : 0;
  var failure = (error) => ({ type: error?.type ?? "network" });
  var syncRepo = async ({ client, repo, entries, path = ROADMAP_PATH, version = null, create = false, keep = () => true, onSend = () => {
  } }) => {
    const done = [];
    const stale = [];
    const sent = [];
    const result = (file2, error = null) => ({ file: file2, done, stale, sent, error });
    let file;
    try {
      file = await client.getFile(repo, path);
    } catch (error) {
      const waiting = entries.some((one) => !one.stale);
      if (!(create && waiting && error?.type === "notFound")) return result(null, failure(error));
      file = { text: "", sha: null };
    }
    for (const entry of entries.filter((one) => !one.stale)) {
      for (let attempt = 0; ; attempt += 1) {
        if (!keep(entry)) break;
        const applied = applyEntry(file.text, entry);
        if (applied.error) {
          if (entry.sent && isApplied(file.text, entry)) done.push(entry.id);
          else stale.push(entry.id);
          break;
        }
        if (applied.text === file.text) {
          done.push(entry.id);
          break;
        }
        onSend(entry.id);
        let sha = null;
        let sendError = null;
        try {
          sha = await client.putFile(repo, path, { text: applied.text, sha: file.sha, message: commitMessageOf(entry, version) });
        } catch (error) {
          sendError = error;
        } finally {
          onSend(null);
        }
        if (!sendError) {
          file = { text: applied.text, sha };
          done.push(entry.id);
          break;
        }
        if (sendError?.type !== "conflict" || attempt > 0) {
          if (failure(sendError).type === "network") sent.push(entry.id);
          return result(file, failure(sendError));
        }
        try {
          file = await client.getFile(repo, path);
        } catch (again2) {
          return result(file, failure(again2));
        }
      }
    }
    if (file.sha === null) return result(null, { type: "notFound" });
    return result(file);
  };

  // src/projects.js
  var sameRepo = (a, b) => a.toLowerCase() === b.toLowerCase();
  var DOC_KEY = `${APP_SLUG}.doc`;
  var MAX_LABEL = 40;
  var REPO2 = /^[\w.-]+\/[\w.-]+$/;
  var DEFAULT_PROJECTS = [
    { repo: "Gekyzo/pwa-shopping-list", label: "Bodega" },
    { repo: "Gekyzo/pwa-wardrobe", label: "Attire" },
    { repo: "Gekyzo/pwa-financial-calculator", label: "Compound" },
    { repo: "Gekyzo/pwa-shifts", label: "Rota" },
    { repo: "Gekyzo/pwa-nexus", label: "Nexus" },
    { repo: "Gekyzo/pwa-lists", label: "Stash" },
    { repo: "Gekyzo/pwa-landlord", label: "Landlord" },
    { repo: "Gekyzo/pwa-tenant", label: "Tenant" },
    { repo: "Gekyzo/pwa-learning-swe", label: "LearnSWE" },
    { repo: "Gekyzo/pwa-training-routines", label: "Routines" },
    { repo: "Gekyzo/pwa-foodie", label: "Spinach" },
    { repo: "Gekyzo/calendar", label: "Calendar" }
  ];
  var FIRST_DEFAULTS = ["Gekyzo/pwa-shopping-list", "Gekyzo/pwa-wardrobe", "Gekyzo/pwa-financial-calculator"];
  var RENAMED = { "gekyzo/shopping-list": "Gekyzo/pwa-shopping-list" };
  var renamed = (repo) => RENAMED[repo.toLowerCase()] ?? repo;
  var firstOfEach = (items, repoOf) => items.filter((item, index) => items.findIndex((other) => sameRepo(repoOf(other), repoOf(item))) === index);
  var emptyDoc = () => ({
    version: 1,
    projects: DEFAULT_PROJECTS.map((project) => ({ ...project })),
    queue: [],
    defaults: DEFAULT_PROJECTS.map((project) => project.repo)
  });
  var appUrl = (repo) => {
    const [owner, name] = repo.split("/");
    const host = `${owner.toLowerCase()}.github.io`;
    return name.toLowerCase() === host ? `https://${host}/` : `https://${host}/${name}/`;
  };
  var findProject = (state2, repo) => state2.projects.find((project) => project.repo === repo) ?? null;
  var missing = (state2) => ({ state: state2, error: { key: "error.projectMissing" } });
  var checkLabel = (label, repo) => {
    const clean = String(label ?? "").trim() || repo.split("/")[1];
    if (clean.length > MAX_LABEL) return { error: { key: "error.labelTooLong", params: { max: MAX_LABEL } } };
    return { clean };
  };
  var cleanRepo = (repo) => String(repo ?? "").trim().replace(/^https?:\/\/github\.com\//i, "").replace(/\.git$/, "").replace(/\/+$/, "");
  var addProject = (state2, repo, label = "") => {
    const clean = renamed(cleanRepo(repo));
    if (!REPO2.test(clean)) return { state: state2, error: { key: "error.repoInvalid" } };
    if (state2.projects.some((project) => sameRepo(project.repo, clean))) return { state: state2, error: { key: "error.repoTaken" } };
    const { clean: name, error } = checkLabel(label, clean);
    if (error) return { state: state2, error };
    return { state: { ...state2, projects: [...state2.projects, { repo: clean, label: name }] } };
  };
  var renameProject = (state2, repo, label) => {
    if (!findProject(state2, repo)) return missing(state2);
    const { clean, error } = checkLabel(label, repo);
    if (error) return { state: state2, error };
    return { state: { ...state2, projects: state2.projects.map((project) => project.repo === repo ? { ...project, label: clean } : project) } };
  };
  var removeProject = (state2, repo) => {
    if (!findProject(state2, repo)) return missing(state2);
    return {
      state: {
        ...state2,
        projects: state2.projects.filter((project) => project.repo !== repo),
        // The ideas of the repository are no part of its project: they stay (PROJ-2).
        queue: state2.queue.filter((entry) => entry.repo !== repo || fileOf(entry) !== ROADMAP_PATH)
      }
    };
  };
  var restoreProject = (state2, { project, index, entries }, committed2 = []) => {
    if (findProject(state2, project.repo)) return { state: state2 };
    const projects = [...state2.projects];
    projects.splice(Math.min(index, projects.length), 0, project);
    const back = entries.filter((entry) => !committed2.includes(entry.id) && !state2.queue.some((one) => one.id === entry.id));
    return { state: { ...state2, projects, queue: [...state2.queue, ...back] } };
  };
  var offerDefaults = (state2) => {
    const offered = state2.defaults ?? FIRST_DEFAULTS;
    const fresh2 = DEFAULT_PROJECTS.filter(
      ({ repo }) => !offered.some((other) => sameRepo(other, repo)) && !state2.projects.some((project) => sameRepo(project.repo, repo))
    );
    return {
      ...state2,
      projects: [...state2.projects, ...fresh2.map((project) => ({ ...project }))],
      defaults: DEFAULT_PROJECTS.map((project) => project.repo)
    };
  };
  var validProject = (project) => typeof project === "object" && project !== null && typeof project.repo === "string" && REPO2.test(project.repo) && typeof project.label === "string" && project.label.trim() !== "";
  var normalizeDoc = (data) => {
    if (typeof data !== "object" || data === null || data.version !== 1) return null;
    if (!Array.isArray(data.projects) || !Array.isArray(data.queue)) return null;
    if (!data.projects.every(validProject) || !data.queue.every(isEntry)) return null;
    const { defaults } = data;
    if (defaults !== void 0 && !(Array.isArray(defaults) && defaults.every((repo) => typeof repo === "string" && REPO2.test(repo)))) return null;
    if (new Set(data.projects.map((project) => project.repo.toLowerCase())).size !== data.projects.length) return null;
    const projects = firstOfEach(
      data.projects.map(({ repo, label }) => ({ repo: renamed(repo), label: label.trim() })),
      (project) => project.repo
    );
    const queue = data.queue.map(({ id, repo, file, op, args, createdAt, stale, sent }) => ({
      id,
      repo: renamed(repo),
      ...file ? { file } : {},
      op,
      args,
      createdAt,
      ...stale ? { stale } : {},
      ...sent ? { sent } : {}
    }));
    return { version: 1, projects, queue, ...defaults ? { defaults: firstOfEach(defaults.map(renamed), (repo) => repo) } : {} };
  };

  // src/cache.js
  var CACHE_KEY = `${APP_SLUG}.cache`;
  var emptyCache = () => ({});
  var validEntry = (entry) => typeof entry === "object" && entry !== null && typeof entry.fetchedAt === "number" && (entry.missing === true || typeof entry.text === "string" && typeof entry.sha === "string");
  var normalizeCache = (data) => {
    if (typeof data !== "object" || data === null || Array.isArray(data)) return null;
    const entries = Object.entries(data);
    if (!entries.every(([, entry]) => validEntry(entry))) return null;
    return Object.fromEntries(
      entries.map(([repo, entry]) => [
        repo,
        entry.missing ? { missing: true, fetchedAt: entry.fetchedAt } : { text: entry.text, sha: entry.sha, fetchedAt: entry.fetchedAt }
      ])
    );
  };
  var renameEntries = (cache3, renamed2) => Object.fromEntries(
    Object.entries(cache3).map(([key, entry]) => {
      const [repo, ...file] = key.split(":");
      const name = renamed2[repo.toLowerCase()];
      return [name && [name, ...file].join(":"), key, entry];
    }).filter(([name]) => !name || !(name in cache3)).map(([name, repo, entry]) => [name ?? repo, entry])
  );
  var cacheKeyOf = (repo, file = "ROADMAP.md") => file === "ROADMAP.md" ? repo : `${repo}:${file}`;
  var putEntry = (cache3, repo, entry) => ({ ...cache3, [repo]: entry });
  var dropEntry = (cache3, repo) => Object.fromEntries(Object.entries(cache3).filter(([key]) => key !== repo));

  // src/sections.js
  var SECTIONS = ["projects", "catalog", "ideas", "settings"];
  var SLIDE_MIN = 60;
  var slideDirection = (dx, dy) => {
    if (Math.abs(dx) < SLIDE_MIN || Math.abs(dx) < 2 * Math.abs(dy)) return 0;
    return dx < 0 ? 1 : -1;
  };
  var slideTo = (view, dx, dy, sections = SECTIONS) => {
    const way = slideDirection(dx, dy);
    const index = sections.indexOf(view);
    if (!way || index < 0) return null;
    return sections[index + way] ?? null;
  };
  var direction = (from, to, sections = SECTIONS) => {
    const [a, b] = [sections.indexOf(from), sections.indexOf(to)];
    return a < 0 || b < 0 ? 0 : Math.sign(b - a);
  };
  var pressSection = (view, pressed, open) => {
    if (pressed !== view) return "go";
    return open ? "close" : null;
  };

  // src/modules.js
  var MODULES = ["projects", "ideas"];
  var SECTIONS_OF = { projects: ["projects"], ideas: ["ideas"] };
  var visibleSections = (off2) => {
    const hidden = off2.flatMap((id) => SECTIONS_OF[id] ?? []);
    return SECTIONS.filter((view) => !hidden.includes(view));
  };
  var switchModule = (off2, id, on) => MODULES.filter((module) => module === id ? !on : off2.includes(module));

  // src/storage.js
  var keyOf = (name) => `${APP_SLUG}.${name}`;
  var parse2 = (text) => {
    try {
      return { data: JSON.parse(text) };
    } catch {
      return { invalidJson: true };
    }
  };
  var loadDoc = (storage3, { key, normalize, empty }) => {
    try {
      const text = storage3.getItem(key);
      if (text === null) return empty();
      const doc = normalize(parse2(text).data);
      if (doc) return doc;
      storage3.setItem(`${key}.corrupt`, text);
    } catch {
    }
    return empty();
  };
  var saveDoc = (storage3, key, doc) => {
    try {
      storage3.setItem(key, JSON.stringify(doc));
      return true;
    } catch {
      return false;
    }
  };
  var hasStoredDoc = (storage3, key) => {
    try {
      return storage3.getItem(key) !== null;
    } catch {
      return false;
    }
  };
  var resetAll = (storage3) => {
    try {
      const prefix = keyOf("");
      const keys = Array.from({ length: storage3.length }, (_, index) => storage3.key(index));
      keys.filter((key) => key?.startsWith(prefix)).forEach((key) => storage3.removeItem(key));
      return true;
    } catch {
      return false;
    }
  };
  var exportJson = (doc) => JSON.stringify(doc, null, 2);
  var exportFilename = (date) => {
    const pad = (n) => String(n).padStart(2, "0");
    const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    const time = `${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
    return `${APP_SLUG}-${day}-${time}.json`;
  };
  var importJson = (text, normalize) => {
    const { data, invalidJson } = parse2(text);
    if (invalidJson) return { error: { key: "error.invalidJson" } };
    const state2 = normalize(data);
    return state2 ? { state: state2 } : { error: { key: "error.notBackup" } };
  };
  var LANGUAGE_KEY = keyOf("lang");
  var loadLanguage = (storage3, supported) => {
    try {
      const lang3 = storage3.getItem(LANGUAGE_KEY);
      return supported.includes(lang3) ? lang3 : null;
    } catch {
      return null;
    }
  };
  var saveLanguage = (storage3, lang3) => {
    try {
      if (lang3 === null) storage3.removeItem(LANGUAGE_KEY);
      else storage3.setItem(LANGUAGE_KEY, lang3);
      return true;
    } catch {
      return false;
    }
  };
  var HAND_KEY = keyOf("hand");
  var loadHand = (storage3) => {
    try {
      return storage3.getItem(HAND_KEY) === "left" ? "left" : "right";
    } catch {
      return "right";
    }
  };
  var saveHand = (storage3, hand2) => {
    try {
      if (hand2 === "left") storage3.setItem(HAND_KEY, "left");
      else storage3.removeItem(HAND_KEY);
      return true;
    } catch {
      return false;
    }
  };
  var THEME_KEY = keyOf("theme");
  var THEMES = ["light", "dark"];
  var loadTheme = (storage3) => {
    try {
      const theme2 = storage3.getItem(THEME_KEY);
      return THEMES.includes(theme2) ? theme2 : "system";
    } catch {
      return "system";
    }
  };
  var saveTheme = (storage3, theme2) => {
    try {
      if (THEMES.includes(theme2)) storage3.setItem(THEME_KEY, theme2);
      else storage3.removeItem(THEME_KEY);
      return true;
    } catch {
      return false;
    }
  };
  var MODULES_KEY = keyOf("modules");
  var knownModules = (ids) => MODULES.filter((id) => ids.includes(id));
  var loadModules = (storage3) => {
    try {
      const ids = JSON.parse(storage3.getItem(MODULES_KEY));
      return Array.isArray(ids) ? knownModules(ids) : [];
    } catch {
      return [];
    }
  };
  var saveModules = (storage3, off2) => {
    try {
      const ids = knownModules(off2);
      if (ids.length) storage3.setItem(MODULES_KEY, JSON.stringify(ids));
      else storage3.removeItem(MODULES_KEY);
      return true;
    } catch {
      return false;
    }
  };
  var ONBOARDED_KEY = keyOf("onboarded");
  var loadOnboarded = (storage3) => {
    try {
      return storage3.getItem(ONBOARDED_KEY) === "1";
    } catch {
      return true;
    }
  };
  var saveOnboarded = (storage3) => {
    try {
      storage3.setItem(ONBOARDED_KEY, "1");
      return true;
    } catch {
      return false;
    }
  };
  var SEEN_VERSION_KEY = keyOf("seen-version");
  var loadSeen = (storage3) => {
    try {
      return storage3.getItem(SEEN_VERSION_KEY);
    } catch {
      return null;
    }
  };
  var saveSeen = (storage3, version) => {
    try {
      storage3.setItem(SEEN_VERSION_KEY, version);
      return true;
    } catch {
      return false;
    }
  };
  var TOKEN_KEY = keyOf("token");
  var loadToken = (storage3) => {
    try {
      const token2 = storage3.getItem(TOKEN_KEY);
      return typeof token2 === "string" && token2.trim() ? token2.trim() : null;
    } catch {
      return null;
    }
  };
  var saveToken = (storage3, token2) => {
    try {
      if (token2) storage3.setItem(TOKEN_KEY, token2);
      else storage3.removeItem(TOKEN_KEY);
      return true;
    } catch {
      return false;
    }
  };

  // src/locales/en.js
  var en_default = {
    "app.title": "Project roadmaps - Nexus",
    "app.description": "Roadmaps of my projects",
    "nav.label": "Sections",
    "nav.settings": "Settings",
    "nav.projects": "Projects",
    "nav.ideas": "Ideas",
    "projects.empty": "No projects.",
    "projects.add": "Add a project",
    "projects.pick": "Pick a project.",
    "projects.items": { one: "{count} item", other: "{count} items" },
    "projects.pending": { one: "{count} pending", other: "{count} pending" },
    "projects.synced": "Synced {time}",
    "projects.notLoaded": "Not synced yet",
    "projects.noRoadmap": "No ROADMAP.md",
    "projects.count": { one: "{count} project", other: "{count} projects" },
    "ideas.empty": "No ideas yet. Press + to save one.",
    "ideas.notLoaded": "Sync to load IDEAS.md.",
    "ideas.nameOnly": "Just the name",
    "ideas.features": { one: "{count} feature", other: "{count} features" },
    "ideas.specs": { one: "{count} spec", other: "{count} specs" },
    "ideas.notes": { one: "{count} note", other: "{count} notes" },
    "ideas.duplicate": "Same name as an idea above. Edit it on GitHub.",
    "ideas.new": "New idea",
    "ideas.renameTitle": "Rename",
    "ideas.name": "Name",
    "ideas.save": "Save",
    "ideas.close": "Close",
    "ideas.pick": "Pick an idea.",
    "ideas.rename": "Rename",
    "ideas.delete": "Delete",
    "ideas.noParts": "This idea has no parts. Add them on GitHub with ###.",
    "ideas.part.features": "Features",
    "ideas.part.specs": "Specs",
    "ideas.part.notes": "Notes",
    "toast.ideaDeleted": "Idea deleted.",
    "project.open": "Open the app",
    "roadmap.back": "Back",
    "roadmap.notLoaded": "Sync to load this roadmap.",
    "roadmap.missing": "This repository has no ROADMAP.md.",
    "roadmap.noSections": "ROADMAP.md has no ## or ### section.",
    "roadmap.search": "Search items",
    "roadmap.noMatch": "No item matches.",
    "item.add": "Add item",
    "item.new": "New item",
    "item.editTitle": "Edit item",
    "item.section": "Section",
    "item.pickSection": "Pick a section",
    "item.title": "Title",
    "item.body": "Description",
    "item.close": "Close",
    "item.save": "Save",
    "item.delete": "Delete",
    "item.duplicate": "Same title as an item above. Edit it on GitHub.",
    "item.alsoTo": "Also add to",
    "item.noSection": "It has no such section",
    "item.failedIn": "{project}: {message}",
    "sync.run": "Sync",
    "sync.running": "Syncing\u2026",
    "sync.progress": "Sync progress",
    "sync.noToken": "No GitHub token: read only.",
    "sync.offline": "Offline",
    "sync.offlinePending": { one: "Offline \xB7 {count} change waiting", other: "Offline \xB7 {count} changes waiting" },
    "sync.pending": { one: "{count} change waiting", other: "{count} changes waiting" },
    "sync.staleTitle": "Could not apply",
    "sync.discard": "Discard",
    "toast.discarded": "Change discarded.",
    "toast.itemDeleted": "Item deleted.",
    "onboarding.label": "Introduction",
    "onboarding.skip": "Skip",
    "onboarding.next": "Next",
    "onboarding.start": "Start",
    "onboarding.page": "Page {page} of {total}",
    "onboarding.welcome.title": "Your roadmaps, at hand",
    "onboarding.welcome.text": "Pick a project and tap `+` to add an idea.\nTap an item to edit, move or delete it.",
    "onboarding.offline.title": "Works offline",
    "onboarding.offline.text": "Put your GitHub token in `Settings`. What you change offline is saved when the connection comes back.",
    "settings.backup": "Backup",
    "settings.preferences": "Preferences",
    "settings.github": "GitHub",
    "settings.token": "Access token",
    "settings.tokenTest": "Test the token",
    "settings.tokenHelp": "A fine-grained token with Contents: read and write, on these repositories only. It stays on this device.",
    "settings.projects": "Projects",
    "settings.repo": "owner/repository",
    "settings.add": "Add",
    "settings.label": "Name of {repo}",
    "settings.remove": "Remove {repo}",
    "settings.removeQueued": "This project has {count} changes not synced. Remove it and lose them?",
    "toast.projectRemoved": "Project removed.",
    "settings.export": "Export",
    "settings.import": "Import",
    "settings.reset": "Delete all data",
    "reset.confirm": "Delete all data? This deletes the projects, the changes not synced, the GitHub token and the preferences. You must enter the token again. Export a backup first to keep them.",
    "error.resetFailed": "The data could not be deleted.",
    "settings.language": "Language",
    "settings.automatic": "Automatic",
    "settings.hand": "Hand",
    "settings.handRight": "Right",
    "settings.handLeft": "Left",
    "settings.theme": "Theme",
    "settings.themeLight": "Light",
    "settings.themeDark": "Dark",
    "settings.modules": "Modules",
    "settings.app": "App",
    "settings.install": "Install the app",
    "settings.help": "Help",
    "settings.onboarding": "Show the introduction",
    "settings.whatsNew": "What's new",
    "whatsNew.title": "What's new",
    "whatsNew.version": "Version {version} \xB7 {date}",
    "whatsNew.close": "Close",
    "settings.update": "Update",
    "version.running": "Version {version} \xB7 {date}",
    "version.none": "Unknown version",
    "version.checking": "Checking\u2026",
    "version.available": "Version {version} available",
    "version.current": "Up to date",
    "version.unknown": "Offline",
    "toast.undo": "Undo",
    "toast.update": "A new version is ready.",
    "toast.imported": "Backup imported.",
    "import.confirm": "Replace the data with the backup ({projects})?",
    "error.notSaved": "The change was not saved: storage is not available.",
    "error.noStorage": "Storage is not available: changes are not saved.",
    "error.updateFailed": "The update failed.",
    "error.invalidJson": "The file is not JSON.",
    "error.notBackup": "The file is not a backup of this app.",
    "error.titleRequired": "Write a title.",
    "error.titleTooLong": "The title has at most {max} characters.",
    "error.bodyTooLong": "The description has at most {max} characters.",
    "error.titleTaken": "That section already has an item with that title.",
    "error.sectionMissing": "The section no longer exists.",
    "error.itemMissing": "The item no longer exists.",
    "error.nameRequired": "Write a name.",
    "error.nameTooLong": "The name has at most {max} characters.",
    "error.nameSlash": "The name cannot have a /.",
    "error.ideaTaken": "There is already an idea with that name.",
    "error.ideaMissing": "The idea no longer exists.",
    "error.itemChanged": "The item changed on GitHub since you read it.",
    "error.unknownAction": "Unknown action.",
    "error.repoInvalid": "Write the repository as owner/name.",
    "error.repoTaken": "That repository is already in the list.",
    "error.labelTooLong": "The name has at most {max} characters.",
    "error.projectMissing": "The project no longer exists.",
    "error.githubAuth": "GitHub refused the token. Check it in Settings.",
    "error.githubRateLimit": "GitHub limits the requests. Try again later.",
    "error.githubConflict": "The file changed on GitHub. Sync again.",
    "error.githubNotFound": "No repository or ROADMAP.md, or the token cannot reach it.",
    "error.githubForbidden": "The token cannot reach a project. Check its repositories on GitHub.",
    "error.offline": "Offline: the changes wait.",
    "nav.catalog": "Portfolio",
    "catalog.local": "Personal inventory and ideas stay on this device. Export a backup to move them.",
    "catalog.search": "Search apps, projects and ideas",
    "catalog.filter": "Filter by type",
    "catalog.all": "All",
    "catalog.app": "App",
    "catalog.project": "Project",
    "catalog.idea": "Idea",
    "catalog.new": "New entry",
    "catalog.edit": "Edit entry",
    "catalog.kind": "Type",
    "catalog.name": "Name",
    "catalog.summary": "Purpose or idea",
    "catalog.family": "Related family",
    "catalog.path": "Local path",
    "catalog.repo": "GitHub owner/repository",
    "catalog.related": "Possibly related work",
    "catalog.noFamily": "No family",
    "catalog.save": "Save",
    "catalog.cancel": "Cancel",
    "catalog.delete": "Delete",
    "catalog.export": "Export catalog",
    "catalog.import": "Import catalog",
    "catalog.empty": "No matches. Search before adding a new idea.",
    "catalog.notSaved": "Catalog could not be saved on this device.",
    "catalog.invalid": "This is not a Nexus catalog backup.",
    "catalog.confirmDelete": "Delete this entry?",
    "catalog.confirmImport": "Replace this catalog with {count} entries from the file?",
    "catalog.error.name": "Enter a name of at most 80 characters.",
    "catalog.error.missing": "This entry no longer exists.",
    "catalog.error.duplicate": "An entry with this name already exists. Open it or choose a more specific name.",
    "catalog.error.length": "One of the fields is too long.",
    "catalog.count": { one: "{count} entry", other: "{count} entries" },
    "catalog.localStatus": "Saved on this device"
  };

  // src/locales/es.js
  var es_default = {
    "app.title": "Hojas de ruta - Nexus",
    "app.description": "Hojas de ruta de mis proyectos",
    "nav.label": "Secciones",
    "nav.settings": "Ajustes",
    "nav.projects": "Proyectos",
    "nav.ideas": "Ideas",
    "projects.empty": "No hay proyectos.",
    "projects.add": "A\xF1adir proyecto",
    "projects.pick": "Elige un proyecto.",
    "projects.items": { one: "{count} elemento", other: "{count} elementos" },
    "projects.pending": { one: "{count} pendiente", other: "{count} pendientes" },
    "projects.synced": "Sincronizado {time}",
    "projects.notLoaded": "Sin sincronizar",
    "projects.noRoadmap": "Sin ROADMAP.md",
    "projects.count": { one: "{count} proyecto", other: "{count} proyectos" },
    "ideas.empty": "A\xFAn no hay ideas. Pulsa + para guardar una.",
    "ideas.notLoaded": "Sincroniza para cargar IDEAS.md.",
    "ideas.nameOnly": "Solo el nombre",
    "ideas.features": { one: "{count} funci\xF3n", other: "{count} funciones" },
    "ideas.specs": { one: "{count} especificaci\xF3n", other: "{count} especificaciones" },
    "ideas.notes": { one: "{count} nota", other: "{count} notas" },
    "ideas.duplicate": "Mismo nombre que una idea de arriba. Ed\xEDtala en GitHub.",
    "ideas.new": "Idea nueva",
    "ideas.renameTitle": "Cambiar el nombre",
    "ideas.name": "Nombre",
    "ideas.save": "Guardar",
    "ideas.close": "Cerrar",
    "ideas.pick": "Elige una idea.",
    "ideas.rename": "Cambiar nombre",
    "ideas.delete": "Borrar",
    "ideas.noParts": "Esta idea no tiene partes. A\xF1\xE1delas en GitHub con ###.",
    "ideas.part.features": "Funciones",
    "ideas.part.specs": "Especificaciones",
    "ideas.part.notes": "Notas",
    "toast.ideaDeleted": "Idea borrada.",
    "project.open": "Abrir la app",
    "roadmap.back": "Volver",
    "roadmap.notLoaded": "Sincroniza para cargar esta hoja de ruta.",
    "roadmap.missing": "Este repositorio no tiene ROADMAP.md.",
    "roadmap.noSections": "ROADMAP.md no tiene ninguna secci\xF3n ## o ###.",
    "roadmap.search": "Buscar elementos",
    "roadmap.noMatch": "Ning\xFAn elemento coincide.",
    "item.add": "A\xF1adir elemento",
    "item.new": "Nuevo elemento",
    "item.editTitle": "Editar elemento",
    "item.section": "Secci\xF3n",
    "item.pickSection": "Elige una secci\xF3n",
    "item.title": "T\xEDtulo",
    "item.body": "Descripci\xF3n",
    "item.close": "Cerrar",
    "item.save": "Guardar",
    "item.delete": "Borrar",
    "item.duplicate": "Mismo t\xEDtulo que un elemento de arriba. Ed\xEDtalo en GitHub.",
    "item.alsoTo": "A\xF1adir tambi\xE9n a",
    "item.noSection": "No tiene esa secci\xF3n",
    "item.failedIn": "{project}: {message}",
    "sync.run": "Sincronizar",
    "sync.running": "Sincronizando\u2026",
    "sync.progress": "Progreso de la sincronizaci\xF3n",
    "sync.noToken": "Sin token de GitHub: solo lectura.",
    "sync.offline": "Sin conexi\xF3n",
    "sync.offlinePending": { one: "Sin conexi\xF3n \xB7 {count} cambio en espera", other: "Sin conexi\xF3n \xB7 {count} cambios en espera" },
    "sync.pending": { one: "{count} cambio en espera", other: "{count} cambios en espera" },
    "sync.staleTitle": "No se pudo aplicar",
    "sync.discard": "Descartar",
    "toast.discarded": "Cambio descartado.",
    "toast.itemDeleted": "Elemento borrado.",
    "onboarding.label": "Introducci\xF3n",
    "onboarding.skip": "Saltar",
    "onboarding.next": "Siguiente",
    "onboarding.start": "Empezar",
    "onboarding.page": "P\xE1gina {page} de {total}",
    "onboarding.welcome.title": "Tus hojas de ruta, a mano",
    "onboarding.welcome.text": "Elige un proyecto y pulsa `+` para a\xF1adir una idea.\nPulsa un elemento para editarlo, moverlo o borrarlo.",
    "onboarding.offline.title": "Funciona sin conexi\xF3n",
    "onboarding.offline.text": "Pon tu token de GitHub en `Ajustes`. Lo que cambies sin red se guarda al volver la conexi\xF3n.",
    "settings.backup": "Copia de seguridad",
    "settings.preferences": "Preferencias",
    "settings.github": "GitHub",
    "settings.token": "Token de acceso",
    "settings.tokenTest": "Probar el token",
    "settings.tokenHelp": "Un token de grano fino con Contents: lectura y escritura, solo en estos repositorios. Se queda en este dispositivo.",
    "settings.projects": "Proyectos",
    "settings.repo": "propietario/repositorio",
    "settings.add": "A\xF1adir",
    "settings.label": "Nombre de {repo}",
    "settings.remove": "Quitar {repo}",
    "settings.removeQueued": "Este proyecto tiene {count} cambios sin sincronizar. \xBFQuitarlo y perderlos?",
    "toast.projectRemoved": "Proyecto quitado.",
    "settings.export": "Exportar",
    "settings.import": "Importar",
    "settings.reset": "Borrar todos los datos",
    "reset.confirm": "\xBFBorrar todos los datos? Se borran los proyectos, los cambios sin sincronizar, el token de GitHub y las preferencias. Tendr\xE1s que escribir el token otra vez. Exporta una copia antes si quieres conservarlos.",
    "error.resetFailed": "No se pudieron borrar los datos.",
    "settings.language": "Idioma",
    "settings.automatic": "Autom\xE1tico",
    "settings.hand": "Mano",
    "settings.handRight": "Derecha",
    "settings.handLeft": "Izquierda",
    "settings.theme": "Tema",
    "settings.themeLight": "Claro",
    "settings.themeDark": "Oscuro",
    "settings.modules": "M\xF3dulos",
    "settings.app": "Aplicaci\xF3n",
    "settings.install": "Instalar la aplicaci\xF3n",
    "settings.help": "Ayuda",
    "settings.onboarding": "Ver la introducci\xF3n",
    "settings.whatsNew": "Novedades",
    "whatsNew.title": "Novedades",
    "whatsNew.version": "Versi\xF3n {version} \xB7 {date}",
    "whatsNew.close": "Cerrar",
    "settings.update": "Actualizar",
    "version.running": "Versi\xF3n {version} \xB7 {date}",
    "version.none": "Versi\xF3n desconocida",
    "version.checking": "Comprobando\u2026",
    "version.available": "Versi\xF3n {version} disponible",
    "version.current": "Al d\xEDa",
    "version.unknown": "Sin conexi\xF3n",
    "toast.undo": "Deshacer",
    "toast.update": "Hay una versi\xF3n nueva.",
    "toast.imported": "Copia importada.",
    "import.confirm": "\xBFSustituir los datos por la copia ({projects})?",
    "error.notSaved": "El cambio no se ha guardado: el almacenamiento no est\xE1 disponible.",
    "error.noStorage": "El almacenamiento no est\xE1 disponible: los cambios no se guardan.",
    "error.updateFailed": "No se pudo actualizar.",
    "error.invalidJson": "El archivo no es JSON.",
    "error.notBackup": "El archivo no es una copia de esta aplicaci\xF3n.",
    "error.titleRequired": "Escribe un t\xEDtulo.",
    "error.titleTooLong": "El t\xEDtulo tiene como m\xE1ximo {max} caracteres.",
    "error.bodyTooLong": "La descripci\xF3n tiene como m\xE1ximo {max} caracteres.",
    "error.titleTaken": "Esa secci\xF3n ya tiene un elemento con ese t\xEDtulo.",
    "error.sectionMissing": "La secci\xF3n ya no existe.",
    "error.itemMissing": "El elemento ya no existe.",
    "error.nameRequired": "Escribe un nombre.",
    "error.nameTooLong": "El nombre tiene como m\xE1ximo {max} caracteres.",
    "error.nameSlash": "El nombre no puede llevar /.",
    "error.ideaTaken": "Ya hay una idea con ese nombre.",
    "error.ideaMissing": "La idea ya no existe.",
    "error.itemChanged": "El elemento cambi\xF3 en GitHub desde que lo le\xEDste.",
    "error.unknownAction": "Acci\xF3n desconocida.",
    "error.repoInvalid": "Escribe el repositorio como propietario/nombre.",
    "error.repoTaken": "Ese repositorio ya est\xE1 en la lista.",
    "error.labelTooLong": "El nombre tiene como m\xE1ximo {max} caracteres.",
    "error.projectMissing": "El proyecto ya no existe.",
    "error.githubAuth": "GitHub rechaz\xF3 el token. Rev\xEDsalo en Ajustes.",
    "error.githubRateLimit": "GitHub limita las peticiones. Prueba m\xE1s tarde.",
    "error.githubConflict": "El archivo cambi\xF3 en GitHub. Sincroniza de nuevo.",
    "error.githubNotFound": "No hay repositorio o ROADMAP.md, o el token no llega.",
    "error.githubForbidden": "El token no llega a un proyecto. Revisa sus repositorios en GitHub.",
    "error.offline": "Sin conexi\xF3n: los cambios esperan.",
    "nav.catalog": "Cartera",
    "catalog.local": "El inventario personal y las ideas se guardan en este dispositivo. Exporta una copia para trasladarlos.",
    "catalog.search": "Buscar apps, proyectos e ideas",
    "catalog.filter": "Filtrar por tipo",
    "catalog.all": "Todo",
    "catalog.app": "App",
    "catalog.project": "Proyecto",
    "catalog.idea": "Idea",
    "catalog.new": "Nueva entrada",
    "catalog.edit": "Editar entrada",
    "catalog.kind": "Tipo",
    "catalog.name": "Nombre",
    "catalog.summary": "Prop\xF3sito o idea",
    "catalog.family": "Familia relacionada",
    "catalog.path": "Ruta local",
    "catalog.repo": "GitHub propietario/repositorio",
    "catalog.related": "Posibles trabajos relacionados",
    "catalog.noFamily": "Sin familia",
    "catalog.save": "Guardar",
    "catalog.cancel": "Cancelar",
    "catalog.delete": "Borrar",
    "catalog.export": "Exportar cat\xE1logo",
    "catalog.import": "Importar cat\xE1logo",
    "catalog.empty": "Sin coincidencias. Busca antes de a\xF1adir una idea nueva.",
    "catalog.notSaved": "No se pudo guardar el cat\xE1logo en este dispositivo.",
    "catalog.invalid": "No es una copia del cat\xE1logo de Nexus.",
    "catalog.confirmDelete": "\xBFBorrar esta entrada?",
    "catalog.confirmImport": "\xBFSustituir este cat\xE1logo por las {count} entradas del archivo?",
    "catalog.error.name": "Escribe un nombre de 80 caracteres como m\xE1ximo.",
    "catalog.error.missing": "Esta entrada ya no existe.",
    "catalog.error.duplicate": "Ya existe una entrada con ese nombre. \xC1brela o elige uno m\xE1s espec\xEDfico.",
    "catalog.error.length": "Uno de los campos es demasiado largo.",
    "catalog.count": { one: "{count} entrada", other: "{count} entradas" },
    "catalog.localStatus": "Guardado en este dispositivo"
  };

  // src/i18n.js
  var CATALOGS = { en: en_default, es: es_default };
  var LANGUAGES = Object.keys(CATALOGS);
  var FALLBACK = "en";
  var LANGUAGE_NAMES = {
    en: "English",
    es: "Espa\xF1ol"
  };
  var INTL_TAGS = {};
  var intlTag = (lang3) => INTL_TAGS[lang3] ?? lang3;
  var base = (tag) => String(tag ?? "").toLowerCase().split("-")[0];
  var resolveLanguage = (preferred, stored) => {
    if (LANGUAGES.includes(stored)) return stored;
    return [preferred ?? []].flat().map(base).find((lang3) => LANGUAGES.includes(lang3)) ?? FALLBACK;
  };
  var fill = (text, params) => text.replace(/\{(\w+)\}/g, (match, name) => Object.hasOwn(params, name) ? String(params[name]) : match);
  var translator = (lang3, catalogs = CATALOGS) => {
    const rules = new Intl.PluralRules(intlTag(lang3));
    return (key, params = {}) => {
      const entry = catalogs[lang3]?.[key] ?? catalogs[FALLBACK]?.[key];
      if (entry === void 0) return key;
      const text = typeof entry === "string" ? entry : entry[rules.select(Number(params.count))] ?? entry.other;
      return fill(text, params);
    };
  };

  // src/onboarding.js
  var PAGES = ["welcome", "offline"];
  var shouldShow = ({ seen, hasState }) => !seen && !hasState;
  var step = (index, direction2) => Math.min(Math.max(index + direction2, 0), PAGES.length - 1);
  var isLast = (index) => index === PAGES.length - 1;
  var keyPart = (text) => {
    const match = text.match(/^#([a-z][\w-]*)(?: (.*))?$/s);
    return match ? { text: match[2] ?? "", key: true, icon: match[1] } : { text, key: true };
  };
  var boldParts = (parts2) => {
    const markers = parts2.reduce((count, part) => count + (part.key ? 0 : part.text.split("**").length - 1), 0);
    let seen = 0;
    let strong = false;
    return parts2.flatMap((part) => {
      if (part.key) return [{ ...part, strong }];
      const out = [];
      part.text.split("**").forEach((piece, index) => {
        if (index > 0) {
          seen += 1;
          if (seen === markers && markers % 2 === 1) out.at(-1).text += "**";
          else {
            strong = !strong;
            out.push({ text: "", key: false, strong });
          }
        }
        if (index === 0) out.push({ text: piece, key: false, strong });
        else out.at(-1).text += piece;
      });
      return out;
    });
  };
  var textParts = (text) => {
    const pieces = text.split("`");
    const open = pieces.length % 2 === 0 ? pieces.splice(-2).join("`") : null;
    const parts2 = pieces.map((piece, index) => ({ text: piece, key: index % 2 === 1 }));
    if (open !== null) parts2.push({ text: open, key: false });
    return boldParts(parts2).filter((part) => part.text).reduce((joined, part) => {
      const last = joined.at(-1);
      if (last && !last.key && !part.key && Boolean(last.strong) === part.strong) last.text += part.text;
      else {
        const { strong, ...rest } = part;
        joined.push({ ...rest.key ? keyPart(rest.text) : rest, ...strong && { strong: true } });
      }
      return joined;
    }, []);
  };

  // src/ui/context.js
  var UNDO_MS = 5e3;
  var MESSAGE_MS = 3e3;
  var CLICK_GUARD_MS = 350;
  var CHECK_MS = 8e3;
  var $ = (id) => document.getElementById(id);
  var el = (tag, props = {}, children = []) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  };
  var storage = (() => {
    try {
      return AtlasSim.storage;
    } catch {
      return null;
    }
  })();
  var scroller = document.querySelector("main");
  var chosen = storage ? loadLanguage(storage, LANGUAGES) : null;
  var lang2 = resolveLanguage(navigator.languages, chosen);
  var t = translator(lang2);
  var hand = storage ? loadHand(storage) : "right";
  document.documentElement.dataset.hand = hand;
  var theme = storage ? loadTheme(storage) : "system";
  document.documentElement.dataset.theme = theme;
  var off = storage ? loadModules(storage) : [];
  var isOn = (id) => !off.includes(id);
  var navMotion = false;
  var textOf = ({ key, params }) => t(key, params);
  var firstStart = storage ? shouldShow({ seen: loadOnboarded(storage), hasState: hasStoredDoc(storage, DOC_KEY) }) : false;
  var withDefaults = (data) => {
    const doc = normalizeDoc(data);
    return doc && offerDefaults(doc);
  };
  var DOC = { key: DOC_KEY, normalize: withDefaults, empty: emptyDoc };
  var state = storage ? loadDoc(storage, DOC) : emptyDoc();
  var withNewNames = (data) => {
    const clean = normalizeCache(data);
    return clean && renameEntries(clean, RENAMED);
  };
  var CACHE = { key: CACHE_KEY, normalize: withNewNames, empty: emptyCache };
  var cache2 = storage ? loadDoc(storage, CACHE) : emptyCache();
  var token = storage ? loadToken(storage) : null;
  var syncing = false;
  var ui = {
    // The section in view.
    view: "projects",
    // The repository whose roadmap is open, or null.
    repo: null,
    sheetOpen: false,
    // The file that the item sheet changes: { repo, file, paths }, `paths` the sections it may pick.
    sheetTarget: { repo: null, file: "ROADMAP.md", paths: null, label: null },
    // The idea open in Ideas, by its name, or null.
    idea: null,
    // The sheet of the name of an idea, and the idea it renames, or null for a new idea.
    nameOpen: false,
    naming: null,
    // The item that the sheet edits, as { path, title }, or null for a new item.
    editing: null,
    // The folded sections, as `<repo>\n<path>`.
    folded: [],
    // The text of the roadmap search; it is not saved, and a new project starts with none (UI-8).
    query: "",
    // The type of the error of the last sync, or null (SYNC-7).
    syncError: null,
    // The repositories that the running sync has done, of its total (SYNC-9).
    syncProgress: { done: 0, total: 0 },
    // The page of the walkthrough in view, or null while the walkthrough is closed.
    onboarding: firstStart ? 0 : null,
    // `running` is the version of the cached shell; `latest` is the deployed one.
    version: { running: null, latest: null, checking: false },
    // The install offer: `idle`, `available` or `installed` (INS-1).
    install: "idle",
    // True once the update toast showed in this start (VER-18).
    updateOffered: false
  };
  var toastTimer = null;
  var toastAction = null;
  var showToast = (text, { undo = null, action = null, ms = undo || action ? UNDO_MS : MESSAGE_MS } = {}) => {
    clearTimeout(toastTimer);
    toastAction = undo ? { label: t("toast.undo"), run: () => commit(undo(state)) } : action;
    $("toast-text").textContent = text;
    $("toast-action").textContent = toastAction?.label ?? "";
    $("toast-action").hidden = !toastAction;
    $("toast").hidden = false;
    toastTimer = setTimeout(hideToast, ms);
  };
  var hideToast = () => {
    clearTimeout(toastTimer);
    toastAction = null;
    $("toast").hidden = true;
  };
  var renderer = () => {
  };
  var setRender = (fn) => {
    renderer = fn;
  };
  var render = () => renderer();
  var commit = (next) => {
    state = next;
    const saved = storage !== null && saveDoc(storage, DOC_KEY, state);
    render();
    return saved;
  };
  var setCache = (next) => {
    cache2 = next;
    if (storage) saveDoc(storage, CACHE_KEY, cache2);
  };
  var setToken = (value) => {
    token = String(value ?? "").trim() || null;
    if (storage) saveToken(storage, token);
  };
  var setSyncing = (on) => {
    syncing = on;
  };
  var apply = (result, { undoText = null, undo = null } = {}) => {
    if (result.error) {
      showToast(textOf(result.error));
      return false;
    }
    const saved = commit(result.state);
    if (!saved) showToast(t("error.notSaved"));
    else if (undoText && undo) showToast(undoText, { undo });
    else hideToast();
    return true;
  };
  var clickGuardUntil = 0;
  var guardClick = () => {
    clickGuardUntil = Date.now() + CLICK_GUARD_MS;
  };
  var setLanguage = (code) => {
    chosen = code;
    if (storage) saveLanguage(storage, chosen);
    lang2 = resolveLanguage(navigator.languages, chosen);
    t = translator(lang2);
  };
  var setHand = (value) => {
    hand = value === "left" ? "left" : "right";
    if (storage) saveHand(storage, hand);
    document.documentElement.dataset.hand = hand;
  };
  var setTheme = (value) => {
    theme = ["light", "dark"].includes(value) ? value : "system";
    if (storage) saveTheme(storage, theme);
    document.documentElement.dataset.theme = theme;
  };
  var setModules = (next) => {
    off = next;
    if (storage) saveModules(storage, off);
  };
  var setNavMotion = (on) => {
    navMotion = on;
  };

  // src/catalog-seed.js
  var rows = [
    ["ai-utils", "project", "AI tools", "AI"],
    ["android", "project", "Android experiments", "Android"],
    ["android/game-2", "project", "Android game experiment", "Games"],
    ["android/game-3", "project", "Android game experiment", "Games"],
    ["android/last-war", "project", "Android game experiment", "Games"],
    ["android-tasks-dump", "project", "Task capture and Android tooling", "Tasks"],
    ["axionema", "app", "Axionema", "Media"],
    ["calendar-2.0", "app", "Android calendar with project-linked events, reminders and a home screen widget", "Calendar"],
    ["claude-guide", "project", "Claude usage guide", "AI workflow"],
    ["claude-inbox", "project", "Claude capture inbox", "Capture"],
    ["claude-sync", "project", "Claude configuration sync", "AI workflow"],
    ["cron", "project", "Scheduled work", "Automation"],
    ["cronman", "app", "Schedule management", "Automation"],
    ["devdb", "project", "Local development databases", "Infrastructure"],
    ["dot-env-files", "project", "Personal environment configuration", "Infrastructure"],
    ["email-2.0", "app", "Email prototype", "Communication"],
    ["fences", "app", "Fences", "Organization"],
    ["games", "project", "Game experiments", "Games"],
    ["games/economics", "project", "Economic game experiment", "Games"],
    ["gemini-console", "app", "Gemini API console", "AI"],
    ["ia-ext", "app", "Editor extension", "AI workflow"],
    ["keel", "app", "Project workflow", "AI workflow"],
    ["pwa-landlord", "app", "Landlord app", "Housing"],
    ["maney", "app", "Personal finance app, first iteration", "Maney"],
    ["maney-2", "app", "Personal finance app, second iteration", "Maney"],
    ["maney-3", "app", "Personal finance prototype, third iteration", "Maney"],
    ["maney-ai", "app", "Personal finance ledger", "Maney"],
    ["maney-back-kotlin", "project", "Personal finance backend", "Maney"],
    ["maney-docs", "project", "Personal finance document organization", "Maney"],
    ["notepad", "app", "Notepad", "Capture"],
    ["notes", "app", "Notes capture", "Capture"],
    ["overdue-nag", "app", "Overdue reminders", "Automation"],
    ["overlord", "app", "Development workspace control", "AI workflow"],
    ["pills", "app", "Pills", "Health"],
    ["pwa-design-system", "project", "Shared PWA design system", "PWA platform"],
    ["pwa-financial-calculator", "app", "Financial calculators", "Finance"],
    ["pwa-learning-swe", "app", "Software engineering learning feed", "Learning"],
    ["pwa-lists", "app", "Lists", "Lists"],
    ["pwa-nexus", "app", "Project roadmaps and personal portfolio", "Organization"],
    ["pwa-server", "project", "Shared PWA services", "PWA platform"],
    ["pwa-shifts", "app", "Shift planning", "Calendar"],
    ["pwa-shopping-list", "app", "Earlier Bodega shopping list", "Bodega"],
    ["pwa-template", "project", "PWA starter template", "PWA platform"],
    ["pwa-tenant", "app", "Tenant app", "Housing"],
    ["pwa-training-routines", "app", "Training routines", "Health"],
    ["report-redesign", "project", "Report templates", "AI workflow"],
    ["second-brain", "project", "Ideas and notes across projects", "Capture"],
    ["server", "project", "Personal server infrastructure", "Infrastructure"],
    ["tourism-larioja", "app", "La Rioja tourism", "Travel"],
    ["vfsx", "project", "Virtual filesystem tool", "Developer tools"],
    ["vfsx-testdata", "project", "VFSX test data", "Developer tools"],
    ["way-of-work", "project", "Working method", "AI workflow"],
    ["polaris/attire", "app", "Wardrobe and outfits", "Attire"],
    ["polaris/bodega", "app", "Shopping list and home planning", "Bodega"],
    ["polaris/spinach", "app", "Food roulette", "Food"]
  ];
  var repos = {
    "calendar-2.0": "Gekyzo/calendar",
    "ai-utils": "Gekyzo/ai-utils",
    "android-tasks-dump": "Gekyzo/loop",
    "axionema": "Gekyzo/axionema",
    "claude-guide": "Gekyzo/claude-guide",
    "claude-inbox": "Gekyzo/claude-inbox",
    "claude-sync": "Gekyzo/claude-sync",
    "cronman": "Gekyzo/cronman",
    "dot-env-files": "Gekyzo/dot-env-files",
    "keel": "Gekyzo/keel",
    "overlord": "Gekyzo/overlord",
    "pwa-design-system": "Gekyzo/pwa-design-system",
    "pwa-financial-calculator": "Gekyzo/pwa-financial-calculator",
    "pwa-learning-swe": "Gekyzo/pwa-learning-swe",
    "pwa-lists": "Gekyzo/pwa-lists",
    "pwa-nexus": "Gekyzo/pwa-nexus",
    "pwa-server": "Gekyzo/pwa-server",
    "pwa-shifts": "Gekyzo/pwa-shifts",
    "pwa-shopping-list": "polaris-works/shopping-list",
    "pwa-template": "Gekyzo/pwa-template",
    "tourism-larioja": "Gekyzo/tourism-larioja",
    "pwa-landlord": "Gekyzo/pwa-landlord",
    "pwa-tenant": "Gekyzo/pwa-tenant",
    "pwa-training-routines": "Gekyzo/pwa-training-routines",
    "vfsx": "Gekyzo/vfsx",
    "polaris/attire": "polaris-works/wardrobe",
    "polaris/bodega": "polaris-works/bodega",
    "polaris/spinach": "polaris-works/foodie"
  };
  var SEED_ENTRIES = rows.map(([id, kind, summary, family]) => ({
    id,
    name: id === "calendar-2.0" ? "Calendar" : id.split("/").at(-1),
    kind,
    summary,
    family,
    path: ["pwa-landlord", "pwa-tenant", "pwa-training-routines"].includes(id) ? "" : id.startsWith("polaris/") ? id : `personal/${id}`,
    repo: repos[id] ?? ""
  }));

  // src/catalog.js
  var CATALOG_KEY = `${APP_SLUG}.catalog`;
  var KINDS = ["app", "project", "idea"];
  var nameKey = (name) => String(name).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  var copy = (entry) => ({ ...entry });
  var emptyCatalog = () => ({
    version: 1,
    entries: SEED_ENTRIES.map(copy),
    offered: SEED_ENTRIES.map(({ id }) => id)
  });
  var normalizeCatalog = (data) => {
    if (!data || data.version !== 1 || !Array.isArray(data.entries) || !Array.isArray(data.offered)) return null;
    if (!data.offered.every((id) => typeof id === "string")) return null;
    const entries = [];
    for (const raw of data.entries) {
      if (!raw || typeof raw !== "object" || typeof raw.id !== "string" || !/^[\w./-]+$/.test(raw.id) || typeof raw.name !== "string" || !raw.name.trim() || raw.name.length > 80 || !KINDS.includes(raw.kind)) return null;
      const entry = { id: raw.id, name: raw.name.trim(), kind: raw.kind };
      for (const key of ["summary", "family", "path", "repo"]) {
        if (raw[key] !== void 0 && typeof raw[key] !== "string") return null;
        entry[key] = (raw[key] ?? "").trim();
      }
      if (entry.summary.length > 500 || entry.family.length > 60 || entry.path.length > 200 || entry.repo.length > 120) return null;
      entries.push(entry);
    }
    if (new Set(entries.map(({ id }) => id)).size !== entries.length) return null;
    return { version: 1, entries, offered: [...new Set(data.offered)] };
  };
  var offerSeed = (catalog) => {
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
  var findEntry = (catalog2, id) => catalog2.entries.find((entry) => entry.id === id) ?? null;
  var searchEntries = (catalog2, query, kind = "") => {
    const words = nameKey(query).split(" ").filter(Boolean);
    return catalog2.entries.filter((entry) => (!kind || entry.kind === kind) && words.every((word) => nameKey([entry.name, entry.summary, entry.family, entry.path].join(" ")).includes(word)));
  };
  var relatedEntries = (catalog2, candidate, limit = 6) => {
    const words = new Set(nameKey(candidate.name).split(" ").filter((word) => word.length > 2));
    return catalog2.entries.filter((entry) => entry.id !== candidate.id).map((entry) => ({
      entry,
      score: (candidate.family && candidate.family.toLowerCase() === entry.family.toLowerCase() ? 3 : 0) + [...words].filter((word) => nameKey(entry.name + " " + entry.summary).includes(word)).length
    })).filter(({ score }) => score > 0).sort((a, b) => b.score - a.score || a.entry.name.localeCompare(b.entry.name)).slice(0, limit).map(({ entry }) => entry);
  };
  var saveEntry = (catalog2, input, { id: newId = crypto.randomUUID() } = {}) => {
    const name = String(input.name ?? "").trim();
    if (!name || name.length > 80) return { error: "name" };
    const existing = input.id ? findEntry(catalog2, input.id) : null;
    if (input.id && !existing) return { error: "missing" };
    if (catalog2.entries.some((entry2) => entry2.id !== input.id && nameKey(entry2.name) === nameKey(name))) return { error: "duplicate" };
    const id = input.id ?? `custom/${newId}`;
    const entry = { id, name, kind: KINDS.includes(input.kind) ? input.kind : "idea" };
    for (const key of ["summary", "family", "path", "repo"]) entry[key] = String(input[key] ?? "").trim();
    if (entry.summary.length > 500 || entry.family.length > 60 || entry.path.length > 200 || entry.repo.length > 120) return { error: "length" };
    return { catalog: { ...catalog2, entries: existing ? catalog2.entries.map((item) => item.id === id ? entry : item) : [...catalog2.entries, entry] } };
  };
  var removeEntry = (catalog2, id) => ({ ...catalog2, entries: catalog2.entries.filter((entry) => entry.id !== id) });

  // src/ui/catalog.js
  var storage2 = (() => {
    try {
      return AtlasSim.storage;
    } catch {
      return null;
    }
  })();
  var fresh = () => emptyCatalog();
  var catalog = storage2 ? loadDoc(storage2, { key: CATALOG_KEY, normalize: (data) => {
    const clean = normalizeCatalog(data);
    return clean && offerSeed(clean);
  }, empty: fresh }) : fresh();
  var editing = null;
  var commit2 = (next) => {
    catalog = next;
    if (!storage2 || !saveDoc(storage2, CATALOG_KEY, catalog)) showToast(t("catalog.notSaved"));
    render();
  };
  var option = (value, label) => el("option", { value, textContent: label });
  var fields = () => ({
    id: editing,
    name: $("catalog-name").value,
    kind: $("catalog-kind-edit").value,
    summary: $("catalog-summary").value,
    family: $("catalog-family").value,
    path: $("catalog-path").value,
    repo: $("catalog-repo").value
  });
  var suggestions = () => {
    const candidate = fields();
    const similar = relatedEntries(catalog, candidate);
    $("catalog-similar").replaceChildren(
      ...similar.map((entry) => el("li", { textContent: `${entry.name} \xB7 ${entry.family || t("catalog.noFamily")}` }))
    );
    $("catalog-similar-wrap").hidden = similar.length === 0;
  };
  var openForm = (entry = null) => {
    editing = entry?.id ?? null;
    $("catalog-form").hidden = false;
    $("catalog-form-title").textContent = t(entry ? "catalog.edit" : "catalog.new");
    $("catalog-name").value = entry?.name ?? "";
    $("catalog-kind-edit").value = entry?.kind ?? "idea";
    $("catalog-summary").value = entry?.summary ?? "";
    $("catalog-family").value = entry?.family ?? "";
    $("catalog-path").value = entry?.path ?? "";
    $("catalog-repo").value = entry?.repo ?? "";
    $("catalog-delete").hidden = !entry;
    suggestions();
    $("catalog-name").focus();
  };
  var closeForm = () => {
    editing = null;
    $("catalog-form").hidden = true;
  };
  var row = (entry) => {
    const name = el("button", { type: "button", className: "item-row-name", onclick: () => openForm(entry) }, [
      el("span", { textContent: entry.name }),
      el("small", { className: "item-row-meta", textContent: [t(`catalog.${entry.kind}`), entry.family].filter(Boolean).join(" \xB7 ") }),
      ...entry.summary ? [el("small", { className: "item-row-meta", textContent: entry.summary })] : []
    ]);
    const body = el("div", { className: "item-row-body" }, [name]);
    if (/^[\w.-]+\/[\w.-]+$/.test(entry.repo)) {
      const link = el("a", { className: "button quiet", href: `https://github.com/${entry.repo}`, target: "_blank", rel: "noopener noreferrer", textContent: "GitHub" });
      body.append(link);
    }
    return el("li", { className: "item-row" }, [body]);
  };
  var renderCatalog = () => {
    $("catalog").hidden = $("catalog").dataset.active !== "true";
    const query = $("catalog-search").value;
    const kind = $("catalog-filter").value;
    const entries = searchEntries(catalog, query, kind).sort((a, b) => a.name.localeCompare(b.name));
    $("catalog-count").textContent = t("catalog.count", { count: entries.length });
    for (const id of ["catalog-filter", "catalog-kind-edit"]) {
      for (const item of $(id).options) item.textContent = t(item.value ? `catalog.${item.value}` : "catalog.all");
    }
    $("catalog-list").replaceChildren(...entries.map(row));
    $("catalog-empty").hidden = entries.length > 0;
  };
  var setCatalogVisible = (on) => {
    $("catalog").dataset.active = String(on);
  };
  var bind = () => {
    $("catalog-filter").replaceChildren(option("", t("catalog.all")), ...["app", "project", "idea"].map((kind) => option(kind, t(`catalog.${kind}`))));
    $("catalog-kind-edit").replaceChildren(...["app", "project", "idea"].map((kind) => option(kind, t(`catalog.${kind}`))));
    $("catalog-search").addEventListener("input", render);
    $("catalog-filter").addEventListener("change", render);
    $("catalog-add").addEventListener("click", () => openForm());
    $("catalog-cancel").addEventListener("click", closeForm);
    $("catalog-name").addEventListener("input", suggestions);
    $("catalog-family").addEventListener("input", suggestions);
    $("catalog-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const result = saveEntry(catalog, fields());
      if (result.error) {
        showToast(t(`catalog.error.${result.error}`));
        return;
      }
      commit2(result.catalog);
      closeForm();
    });
    $("catalog-delete").addEventListener("click", () => {
      if (!editing || !window.confirm(t("catalog.confirmDelete"))) return;
      commit2(removeEntry(catalog, editing));
      closeForm();
    });
    $("catalog-export").addEventListener("click", () => {
      const url = URL.createObjectURL(new Blob([JSON.stringify(catalog, null, 2)], { type: "application/json" }));
      el("a", { href: url, download: `nexus-catalog-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json` }).click();
      setTimeout(() => URL.revokeObjectURL(url), 1e3);
    });
    $("catalog-import").addEventListener("click", () => $("catalog-import-file").click());
    $("catalog-import-file").addEventListener("change", async (event) => {
      const [file] = event.target.files;
      event.target.value = "";
      if (!file) return;
      let imported;
      try {
        imported = normalizeCatalog(JSON.parse(await file.text()));
      } catch {
      }
      if (!imported) {
        showToast(t("catalog.invalid"));
        return;
      }
      if (!window.confirm(t("catalog.confirmImport", { count: imported.entries.length }))) return;
      commit2(imported);
      closeForm();
    });
  };

  // src/version.js
  var parts = (version) => version.split(".").map(Number);
  var compareVersions = (a, b) => {
    const other = parts(b);
    return parts(a).reduce((order, part, index) => order || part - other[index], 0);
  };
  var versionStatus = (running, latest) => {
    if (!running || !latest) return "unknown";
    return compareVersions(latest.version, running.version) > 0 ? "outdated" : "current";
  };
  var shouldOfferUpdate = (status, offered) => status === "outdated" && !offered;

  // src/ui/update.js
  var VERSION_KEYS = { current: "version.current", unknown: "version.unknown" };
  var renderVersion = () => {
    const { running, latest, checking } = ui.version;
    const status = versionStatus(running, latest);
    const dateForm = { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" };
    const date = running && new Date(running.date).toLocaleString(intlTag(lang2), dateForm);
    $("version").textContent = running ? t("version.running", { version: running.version, date }) : t("version.none");
    const text = checking ? t("version.checking") : status === "outdated" ? t("version.available", { version: latest.version }) : t(VERSION_KEYS[status]);
    $("version-status").dataset.status = checking ? "checking" : status;
    $("version-status").title = text;
    $("version-status-text").textContent = text;
    $("update").hidden = checking || status !== "outdated";
  };
  var readVersion = async (url, options) => {
    await AtlasSim.delay(90);
    return AtlasSim.version(url.includes("latest"));
  };
  var checkVersion = async () => {
    ui.version.checking = true;
    renderVersion();
    const latest = await readVersion(`./version.json?latest=${Date.now()}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(CHECK_MS)
    });
    Object.assign(ui.version, { latest, checking: false });
    renderVersion();
  };
  var refreshShell = async () => AtlasSim.update();
  var runUpdate = async (button = null) => {
    if (button) button.disabled = true;
    if (await refreshShell()) {
      location.reload();
      return;
    }
    if (button) button.disabled = false;
    showToast(t("error.updateFailed"));
  };
  var offerUpdate = async () => {
    await checkVersion();
    const status = versionStatus(ui.version.running, ui.version.latest);
    if (!shouldOfferUpdate(status, ui.updateOffered)) return;
    ui.updateOffered = true;
    showToast(t("toast.update"), { action: { label: t("settings.update"), run: () => runUpdate() } });
  };

  // src/ui/dust.js
  var showNavButton = (button, shown) => {
    button.hidden = !shown;
  };

  // src/ui/nav.js
  var enter = (way) => {
    scroller.classList.remove("enter-next", "enter-previous");
    if (!way) return;
    void scroller.offsetWidth;
    scroller.classList.add(way > 0 ? "enter-next" : "enter-previous");
  };
  var setView = (view) => {
    if (view === ui.view) return;
    const way = direction(ui.view, view, visibleSections(off));
    Object.assign(ui, { view, repo: null, idea: null });
    scroller.scrollTop = 0;
    render();
    enter(way);
    if (view === "settings") checkVersion();
  };
  var renderNav = () => {
    const sections = visibleSections(off);
    if (!sections.includes(ui.view)) ui.view = sections[0];
    document.querySelectorAll(".nav-item").forEach((button) => {
      showNavButton(button, sections.includes(button.dataset.view));
      if (button.dataset.view === ui.view) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
  };
  var bind2 = () => {
    scroller.addEventListener("animationend", (event) => {
      if (event.animationName === "enter") scroller.classList.remove("enter-next", "enter-previous");
    });
    document.querySelectorAll(".nav-item").forEach((button) => {
      button.addEventListener("click", () => {
        const press = pressSection(ui.view, button.dataset.view, ui.repo !== null || ui.idea !== null);
        if (press === "go") setView(button.dataset.view);
        else if (press === "close") {
          Object.assign(ui, { repo: null, idea: null, query: "" });
          render();
        }
      });
    });
    let sectionSlide = null;
    document.addEventListener("pointerdown", (event) => {
      sectionSlide = null;
      if (!event.isPrimary || event.button !== 0 || ui.sheetOpen || ui.onboarding !== null) return;
      if (!event.target.closest(".app-header, main") || event.target.closest(".item-row-swipe, input, textarea, select")) return;
      sectionSlide = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
    });
    document.addEventListener("pointerup", (event) => {
      if (sectionSlide?.pointerId !== event.pointerId) return;
      const view = slideTo(ui.view, event.clientX - sectionSlide.x, event.clientY - sectionSlide.y, visibleSections(off));
      sectionSlide = null;
      if (!view) return;
      guardClick();
      setView(view);
    });
    document.addEventListener("pointercancel", () => {
      sectionSlide = null;
    });
  };

  // src/github.js
  var createClient = ({ token: token2 }) => AtlasSim.client(token2);

  // src/ui/sync.js
  var ERROR_KEYS = {
    auth: "error.githubAuth",
    rateLimit: "error.githubRateLimit",
    conflict: "error.githubConflict",
    notFound: "error.githubNotFound",
    forbidden: "error.githubForbidden",
    network: "error.offline"
  };
  var errorKey = (type) => ERROR_KEYS[type] ?? "error.offline";
  var again = false;
  var maybeSent = /* @__PURE__ */ new Set();
  var isMaybeSent = (id) => maybeSent.has(id);
  var committed = /* @__PURE__ */ new Set();
  var inQueue = ({ id }) => state.queue.some((entry) => entry.id === id);
  var listed = (repo) => state.projects.some((project) => project.repo === repo);
  var syncAll = async () => {
    if (syncing) {
      again = true;
      return;
    }
    if (!token || (!navigator.onLine || AtlasSim.mode() === "offline")) {
      render();
      return;
    }
    setSyncing(true);
    const { projects } = state;
    Object.assign(ui, { syncError: null, syncProgress: { done: 0, total: projects.length + 1 } });
    render();
    const client = createClient({ token, fetch: undefined });
    const sync = (repo, path, create = false) => syncRepo({
      client,
      repo,
      path,
      create,
      entries: pendingOf(state, repo, path),
      version: ui.version.running?.version,
      keep: inQueue,
      onSend: (id) => {
        if (id) maybeSent.add(id);
      }
    });
    const settle = (result) => {
      ui.syncProgress = { ...ui.syncProgress, done: ui.syncProgress.done + 1 };
      result.done.forEach((id) => committed.add(id));
      commit(settleQueue(state, result));
      maybeSent.clear();
      if (result.error && result.error.type !== "notFound") ui.syncError = result.error.type;
      return Boolean(result.error && stopsSync(result.error.type));
    };
    let stopped = false;
    try {
      for (const { repo } of projects) {
        if (!listed(repo)) {
          ui.syncProgress = { ...ui.syncProgress, done: ui.syncProgress.done + 1 };
          continue;
        }
        const result = await sync(repo, ROADMAP_PATH);
        if (listed(repo) && result.file) setCache(putEntry(cache2, repo, { ...result.file, fetchedAt: Date.now() }));
        else if (listed(repo) && result.error?.type === "notFound") setCache(putEntry(cache2, repo, { missing: true, fetchedAt: Date.now() }));
        stopped = settle(result);
        if (stopped) break;
      }
      if (!stopped) {
        const result = await sync(IDEAS_REPO, IDEAS_PATH, true);
        const key = cacheKeyOf(IDEAS_REPO, IDEAS_PATH);
        if (result.file) setCache(putEntry(cache2, key, { ...result.file, fetchedAt: Date.now() }));
        else if (result.error?.type === "notFound") setCache(putEntry(cache2, key, { missing: true, fetchedAt: Date.now() }));
        settle(result);
      }
    } finally {
      maybeSent.clear();
      setSyncing(false);
      render();
    }
    if (ui.syncError && ui.syncError !== "network") showToast(t(errorKey(ui.syncError)));
    if (again) {
      again = false;
      syncAll();
    }
  };
  var renderSync = () => {
    const waiting = state.queue.filter((entry) => !entry.stale).length;
    let text = "";
    if (syncing) text = t("sync.running");
    else if (!token) text = t("sync.noToken");
    else if (!navigator.onLine || AtlasSim.mode() === "offline" || ui.syncError === "network") text = waiting ? t("sync.offlinePending", { count: waiting }) : t("sync.offline");
    else if (waiting) text = t("sync.pending", { count: waiting });
    $("subtitle").textContent = ui.view === "catalog" ? t("catalog.localStatus") : text;
    $("sync").disabled = syncing || !token;
    const share = syncShare(ui.syncProgress.done, ui.syncProgress.total);
    const bar = $("sync-progress");
    bar.hidden = !syncing;
    bar.style.setProperty("--share", share);
    bar.setAttribute("aria-valuenow", Math.round(share * 100));
  };
  var bind3 = () => {
    $("sync").addEventListener("click", syncAll);
    window.addEventListener("online", syncAll);
    window.addEventListener("offline", render);
  };

  // src/ui/projects.js
  var itemHandler = () => {
  };
  var onItem = (fn) => {
    itemHandler = fn;
  };
  var openProject = (repo) => {
    ui.repo = repo;
    ui.query = "";
    render();
  };
  var roadmapOf = (repo) => roadmapView(cache2[repo], pendingOf(state, repo));
  var timeOf = (ms) => new Intl.DateTimeFormat(intlTag(lang2), { dateStyle: "short", timeStyle: "short" }).format(ms);
  var metaOf = (project) => {
    const entry = cache2[project.repo];
    const { sections } = roadmapOf(project.repo);
    const count = sections.reduce((sum, section) => sum + section.items.length, 0);
    const waiting = pendingOf(state, project.repo).length;
    const status = !entry ? t("projects.notLoaded") : entry.missing ? t("projects.noRoadmap") : t("projects.synced", { time: timeOf(entry.fetchedAt) });
    return [entry && !entry.missing ? t("projects.items", { count }) : null, waiting ? t("projects.pending", { count: waiting }) : null, status].filter(Boolean).join(" \xB7 ");
  };
  var projectIcon = (project) => {
    const node = el("span", { className: "project-icon" }, [el("span", { textContent: project.label.charAt(0).toUpperCase() })]);
    node.setAttribute("aria-hidden", "true");
    return node;
  };
  var projectCard = (project) => {
    const button = el("button", { className: "project-card", type: "button", onclick: () => openProject(project.repo) }, [
      projectIcon(project),
      el("span", { className: "project-card-name", textContent: project.label }),
      el("small", { className: "project-card-meta", textContent: metaOf(project) })
    ]);
    button.dataset.repo = project.repo;
    button.prepend(AtlasArt.stamp(project.repo));
    if (ui.repo === project.repo) button.setAttribute("aria-current", "true");
    return el("li", {}, [button]);
  };
  var renderHead = (project) => {
    $("project-head").hidden = !project;
    if (!project) return;
    $("project-head-icon").replaceChildren(projectIcon(project));
    $("project-head-repo").textContent = project.repo;
    $("project-link").href = appUrl(project.repo);
  };
  var keyOf2 = (repo, path) => `${repo}
${path}`;
  var fold2 = (key) => {
    ui.folded = ui.folded.includes(key) ? ui.folded.filter((other) => other !== key) : [...ui.folded, key];
    render();
  };
  var itemRow = (path, item, onItem2) => {
    const onclick = item.duplicate ? null : () => onItem2({ path, title: item.title });
    const name = el("button", { className: "item-row-name", type: "button", disabled: Boolean(item.duplicate), onclick }, [
      el("span", { textContent: item.title }),
      ...item.body ? [el("small", { className: "item-row-meta", textContent: item.body })] : [],
      ...item.duplicate ? [el("small", { className: "item-row-meta", textContent: t("item.duplicate") })] : []
    ]);
    return el("li", { className: "item-row" }, [el("div", { className: "item-row-body" }, [name])]);
  };
  var sectionNodes = (name, section, { onItem: onItem2 = itemHandler, label = null, nested = false } = {}) => {
    const key = keyOf2(name, section.path);
    const searching = ui.query.trim() !== "";
    const open = searching || !ui.folded.includes(key);
    const onclick = searching ? null : () => fold2(key);
    const button = el("button", { className: "section-head-button", type: "button", onclick }, [
      el("span", { textContent: `${label ?? (nested ? section.title : section.path)} \xB7 ${section.total}` }),
      el("span", { className: "chevron", textContent: open ? "\u25BE" : "\u25B8" })
    ]);
    button.setAttribute("aria-expanded", String(open));
    const head = el("li", { className: nested ? "section-head nested" : "section-head" }, [button]);
    if (!open) return [head];
    const rows2 = section.items.map((item) => itemRow(section.path, item, onItem2));
    if (nested) rows2.forEach((row2) => row2.classList.add("nested"));
    return [head, ...rows2, ...section.children.flatMap((child) => sectionNodes(name, child, { onItem: onItem2, nested: true }))];
  };
  var staleBanner = (entry) => el("section", { className: "banner" }, [
    el("strong", { textContent: t("sync.staleTitle") }),
    el("p", { className: "banner-text", textContent: messageOf(entry) }),
    el("button", {
      className: "button outline",
      type: "button",
      textContent: t("sync.discard"),
      onclick: () => {
        const index = state.queue.findIndex((one) => one.id === entry.id);
        apply(discardEntry(state, entry.id), { undoText: t("toast.discarded"), undo: (now) => restoreEntry(now, entry, index, [...committed]).state });
      }
    })
  ]);
  var emptyText = (project, roadmap, tree) => {
    if (!project) return t("projects.pick");
    const entry = cache2[project.repo];
    if (!entry) return t("roadmap.notLoaded");
    if (entry.missing) return t("roadmap.missing");
    if (!roadmap.sections.length) return t("roadmap.noSections");
    return tree.length ? "" : t("roadmap.noMatch");
  };
  var renderProjects = () => {
    const visible = ui.view === "projects";
    $("projects").hidden = !visible;
    if (ui.repo !== null && !findProject(state, ui.repo)) ui.repo = null;
    $("project-list").replaceChildren(...state.projects.map(projectCard));
    $("projects-empty").hidden = state.projects.length > 0;
    const project = ui.repo === null ? null : findProject(state, ui.repo);
    const roadmap = project ? roadmapOf(project.repo) : { sections: [] };
    renderHead(project);
    if (project) $("projects").dataset.detail = "";
    else delete $("projects").dataset.detail;
    const tree = filterTree(treeOf(roadmap.sections), ui.query);
    const search = $("roadmap-search");
    search.hidden = !project || roadmap.sections.length === 0;
    if (search.value !== ui.query) search.value = ui.query;
    const empty = emptyText(project, roadmap, tree);
    $("roadmap-empty").textContent = empty;
    $("roadmap-empty").hidden = !empty;
    const failed = project ? roadmap.failed : [];
    const stale = project ? pendingOf(state, project.repo).filter((entry) => entry.stale || failed.includes(entry.id)) : [];
    $("roadmap-stale").replaceChildren(...stale.map(staleBanner));
    $("roadmap-list").replaceChildren(...tree.flatMap((section) => sectionNodes(project.repo, section)));
    if (ui.view !== "ideas") $("fab").setAttribute("aria-label", t("item.add"));
    if (ui.view !== "ideas") $("fab").hidden = !visible || !project || roadmap.sections.length === 0 || ui.sheetOpen;
  };
  var bind4 = () => {
    $("roadmap-back").addEventListener("click", () => openProject(null));
    $("projects-add").addEventListener("click", () => {
      setView("settings");
      $("project-repo").focus();
    });
    $("roadmap-search").addEventListener("input", (event) => {
      ui.query = event.target.value;
      render();
    });
  };

  // vendor/design-system/sheet.js
  var FAR = 0.3;
  var FAST = 0.5;
  var WINDOW = 100;
  var dismissed = (dy, velocity, height) => dy > 0 && (dy > height * FAR || velocity > FAST);
  var velocityOf = (moves, now) => {
    const last = moves[moves.length - 1];
    if (!last || now - last.t > WINDOW) return 0;
    const from = moves.find((move2) => last.t - move2.t <= WINDOW);
    const span = last.t - from.t;
    return span > 0 ? (last.dy - from.dy) / span : 0;
  };
  var GRIP = ".sheet-grab, .sheet-head";
  var CONTROL = "button, input, a, select";
  var bindSheetDrag = (layer, { close }) => {
    const sheet = layer.querySelector(".sheet");
    const veil = layer.querySelector(".sheet-veil");
    if (!sheet) return () => {
    };
    let drag = null;
    const reset = () => {
      sheet.style.transition = "";
      sheet.style.transform = "";
      if (veil) {
        veil.style.transition = "";
        veil.style.opacity = "";
      }
    };
    const onDown = (event) => {
      if (drag || event.pointerType === "mouse" && event.button !== 0 || !event.target.closest(GRIP) || event.target.closest(CONTROL)) return;
      const grab = sheet.querySelector(".sheet-grab");
      if (grab && globalThis.getComputedStyle?.(grab).display === "none") return;
      drag = { id: event.pointerId, y: event.clientY, height: sheet.offsetHeight || 1, moves: [] };
      sheet.setPointerCapture?.(event.pointerId);
      sheet.style.transition = "none";
      if (veil) veil.style.transition = "none";
    };
    const onMove = (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      const dy = Math.max(0, event.clientY - drag.y);
      drag.moves.push({ dy, t: event.timeStamp });
      sheet.style.transform = `translateY(${dy}px)`;
      if (veil) veil.style.opacity = String(Math.max(0, 1 - dy / drag.height));
    };
    const onEnd = (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      const { moves, height } = drag;
      drag = null;
      const last = moves[moves.length - 1];
      const dy = last ? last.dy : 0;
      const velocity = velocityOf(moves, event.timeStamp);
      const cancelled = event.type !== "pointerup";
      reset();
      if (!cancelled && dismissed(dy, velocity, height)) close();
    };
    layer.addEventListener("pointerdown", onDown);
    layer.addEventListener("pointermove", onMove);
    layer.addEventListener("pointerup", onEnd);
    layer.addEventListener("pointercancel", onEnd);
    layer.addEventListener("lostpointercapture", onEnd);
    return () => {
      layer.removeEventListener("pointerdown", onDown);
      layer.removeEventListener("pointermove", onMove);
      layer.removeEventListener("pointerup", onEnd);
      layer.removeEventListener("pointercancel", onEnd);
      layer.removeEventListener("lostpointercapture", onEnd);
      drag = null;
      reset();
    };
  };

  // src/ui/ideas.js
  var IDEAS_KEY = cacheKeyOf(IDEAS_REPO, IDEAS_PATH);
  var ideasView = () => {
    const cached = cache2[IDEAS_KEY];
    const { text, failed } = viewOf(cached && !cached.missing ? cached.text : "", pendingOf(state, IDEAS_REPO, IDEAS_PATH));
    return { text, ideas: ideasOf(text), failed, loaded: Boolean(cached) };
  };
  var ideaEntry = (op, args) => makeEntry(IDEAS_REPO, op, args, { file: IDEAS_PATH });
  var queueIdea = (op, args, options = {}) => {
    const entry = ideaEntry(op, args);
    const { error } = applyEntry(ideasView().text, entry);
    if (error) {
      showToast(textOf(error));
      return null;
    }
    apply({ state: enqueue(state, entry).state }, options);
    syncAll();
    return entry;
  };
  var countLine = ({ counts }) => {
    const parts2 = ["features", "specs", "notes"].filter((key) => counts[key] > 0).map((key) => t(`ideas.${key}`, { count: counts[key] }));
    return parts2.length ? parts2.join(" \xB7 ") : t("ideas.nameOnly");
  };
  var entryHandler = () => {
  };
  var onEntry = (fn) => {
    entryHandler = fn;
  };
  var openIdea = (name) => {
    ui.idea = name;
    ui.query = "";
    render();
  };
  var ideaRow = (idea) => {
    const onclick = idea.duplicate ? null : () => openIdea(idea.name);
    const meta = idea.duplicate ? t("ideas.duplicate") : countLine(idea);
    const name = el("button", { className: "item-row-name", type: "button", disabled: Boolean(idea.duplicate), onclick }, [
      el("span", { textContent: idea.name }),
      el("small", { className: "item-row-meta", textContent: meta })
    ]);
    if (ui.idea === idea.name) name.setAttribute("aria-current", "true");
    return el("li", { className: "item-row" }, [el("div", { className: "item-row-body" }, [name])]);
  };
  var isIdeaEntry = (entry) => entry.repo === IDEAS_REPO && entry.file === IDEAS_PATH;
  var ofIdea = ({ op, args }, name) => {
    const inside = (path) => typeof path === "string" && path.startsWith(`${name} / `);
    if (op === "renameIdea") return args.name === name || args.to === name;
    if (op === "add") return inside(args.path);
    if (args.ref) return inside(args.ref.path) || inside(args.to);
    return args.name === name;
  };
  var staleOf = (failed) => state.queue.filter((entry) => isIdeaEntry(entry) && (entry.stale || failed.includes(entry.id)));
  var openNameSheet = (name = null) => {
    ui.nameOpen = true;
    ui.naming = name;
    $("name-sheet-title").textContent = t(name === null ? "ideas.new" : "ideas.renameTitle");
    $("name-input").value = name ?? "";
    render();
    $("name-input").focus();
  };
  var closeNameSheet = () => {
    ui.nameOpen = false;
    ui.naming = null;
    render();
  };
  var isNameOpen = () => ui.nameOpen;
  var rename = (from, to) => {
    if (to === from) return true;
    const reopen = ui.idea === from;
    const entry = queueIdea("renameIdea", { name: from, to, base: ideaText(ideasView().text, from) });
    if (entry && reopen) openIdea(to);
    return Boolean(entry);
  };
  var saveName = () => {
    const { name, error } = cleanName($("name-input").value);
    if (error) {
      showToast(textOf(error));
      return;
    }
    const done = ui.naming === null ? queueIdea("addIdea", { name }) : rename(ui.naming, name);
    if (done) closeNameSheet();
  };
  var undoRemove = (entry, name, lines) => {
    const { discard, readd } = undoDeleteOf(state, entry, { maybeSent: isMaybeSent(entry.id) });
    let next = discard ? discardEntry(state, entry.id).state : state;
    if (readd) next = enqueue(next, { ...ideaEntry("restoreIdea", { name, lines }), sent: true }).state;
    apply({ state: next });
    if (readd) syncAll();
  };
  var removeIdea = () => {
    const name = ui.idea;
    const lines = ideaText(ideasView().text, name);
    const entry = queueIdea("deleteIdea", { name, base: lines });
    if (!entry) return;
    Object.assign(ui, { idea: null, query: "" });
    render();
    showToast(t("toast.ideaDeleted"), { action: { label: t("toast.undo"), run: () => undoRemove(entry, name, lines) } });
  };
  var PART_KEYS = { Features: "ideas.part.features", Specs: "ideas.part.specs", Notes: "ideas.part.notes" };
  var partLabel = (title) => PART_KEYS[title] ? t(PART_KEYS[title]) : title;
  var targetOf = (idea) => ({ repo: IDEAS_REPO, file: IDEAS_PATH, paths: idea.parts.map((part) => part.path), label: partLabel });
  var openIdeaOf = (view) => view.ideas.find((idea) => idea.name === ui.idea && !idea.duplicate) ?? null;
  var renderDetail = (view, idea) => {
    if (idea) $("ideas").dataset.detail = "";
    else delete $("ideas").dataset.detail;
    $("idea-head").hidden = !idea;
    const tree = idea ? filterTree(idea.parts, ui.query) : [];
    const search = $("idea-search");
    search.hidden = !idea || idea.parts.length === 0;
    if (search.value !== ui.query) search.value = ui.query;
    let empty = "";
    if (!idea) empty = t("ideas.pick");
    else if (idea.parts.length === 0) empty = t("ideas.noParts");
    else if (tree.length === 0) empty = t("roadmap.noMatch");
    $("idea-empty").textContent = empty;
    $("idea-empty").hidden = !empty;
    const stale = idea ? staleOf(view.failed).filter((entry) => ofIdea(entry, idea.name)) : [];
    $("idea-stale").replaceChildren(...stale.map(staleBanner));
    const onItem2 = (ref) => entryHandler(ref, targetOf(idea));
    $("idea-parts").replaceChildren(...tree.flatMap((part) => sectionNodes(IDEAS_KEY, part, { onItem: onItem2, label: partLabel(part.title) })));
  };
  var renderIdeas = () => {
    const visible = ui.view === "ideas";
    $("ideas").hidden = !visible;
    $("name-sheet").hidden = !ui.nameOpen;
    if (!visible) return;
    const view = ideasView();
    const idea = openIdeaOf(view);
    if (!idea) ui.idea = null;
    $("idea-list").replaceChildren(...view.ideas.map(ideaRow));
    $("ideas-note").textContent = t("ideas.notLoaded");
    $("ideas-note").hidden = view.loaded;
    $("ideas-empty").hidden = !view.loaded || view.ideas.length > 0;
    $("ideas-add").disabled = !token;
    $("ideas-stale").replaceChildren(...staleOf(view.failed).filter((entry) => !idea || !ofIdea(entry, idea.name)).map(staleBanner));
    renderDetail(view, idea);
    $("fab").hidden = !token || ui.sheetOpen || ui.nameOpen || idea !== null && idea.parts.length === 0;
    $("fab").setAttribute("aria-label", t(idea ? "item.add" : "ideas.new"));
  };
  var bind5 = () => {
    $("fab").addEventListener("click", () => {
      if (ui.view !== "ideas") return;
      const idea = openIdeaOf(ideasView());
      if (idea) entryHandler(null, targetOf(idea));
      else openNameSheet();
    });
    $("idea-back").addEventListener("click", () => openIdea(null));
    $("idea-rename").addEventListener("click", () => openNameSheet(ui.idea));
    $("idea-delete").addEventListener("click", removeIdea);
    $("idea-search").addEventListener("input", (event) => {
      ui.query = event.target.value;
      render();
    });
    $("ideas-add").addEventListener("click", () => openNameSheet());
    $("name-veil").addEventListener("click", closeNameSheet);
    $("name-close").addEventListener("click", closeNameSheet);
    bindSheetDrag($("name-sheet"), { close: closeNameSheet });
    $("name-form").addEventListener("submit", (event) => {
      event.preventDefault();
      saveName();
    });
  };

  // src/ui/item.js
  var BRANCH = "\u2514\xA0";
  var roadmapOf2 = (repo) => ({ repo, file: ROADMAP_PATH, paths: null, label: null });
  var viewOf2 = ({ repo, file }) => {
    if (file === ROADMAP_PATH) return roadmapView(cache2[repo], pendingOf(state, repo));
    const { text } = ideasView();
    return { text, sections: sectionsOf(text) };
  };
  var viewText = (repo) => viewOf2(roadmapOf2(repo));
  var findItem = (sections, ref) => sections.find((section) => section.path === ref.path)?.items.find((one) => one.title === ref.title) ?? null;
  var labelOf = (repo) => state.projects.find((project) => project.repo === repo)?.label ?? repo;
  var queueEach = (plans, options = {}) => {
    const checked = checkEach(
      plans.map(({ repo, file = ROADMAP_PATH, actions }) => ({
        repo,
        text: viewOf2({ repo, file }).text,
        entries: actions.map(([op, args]) => makeEntry(repo, op, args, { file }))
      }))
    );
    if (checked.error) {
      const message = textOf(checked.error);
      showToast(plans.length > 1 ? t("item.failedIn", { project: labelOf(checked.repo), message }) : message);
      return null;
    }
    const { entries } = checked;
    if (entries.length === 0) return [];
    apply({ state: entries.reduce((next, entry) => enqueue(next, entry).state, state) }, options);
    syncAll();
    return entries;
  };
  var queueAll = ({ repo, file }, actions, options) => queueEach([{ repo, file, actions }], options);
  var renderAlso = () => {
    const { repo, file } = ui.sheetTarget;
    const others = state.projects.filter((project) => project.repo !== repo);
    $("item-also").hidden = ui.editing !== null || others.length === 0 || file !== ROADMAP_PATH;
    const path = $("item-section").value;
    const pressed = pickedRepos();
    $("item-also-list").replaceChildren(
      ...others.map(({ repo: repo2, label }) => {
        const fits = path !== "" && hasSection(viewText(repo2).sections, path);
        return el("button", {
          type: "button",
          className: "chip",
          value: repo2,
          textContent: label,
          disabled: !fits,
          title: fits ? "" : t("item.noSection"),
          ariaPressed: String(fits && pressed.includes(repo2))
        });
      })
    );
  };
  var pickedRepos = () => [...$("item-also-list").querySelectorAll('[aria-pressed="true"]')].map((chip) => chip.value);
  var openItemSheet = (ref = null, target = roadmapOf2(ui.repo)) => {
    const { sections } = viewOf2(target);
    const item = ref ? findItem(sections, ref) : null;
    if (ref && !item) return;
    ui.sheetTarget = target;
    ui.sheetOpen = true;
    ui.editing = ref;
    $("item-sheet-title").textContent = t(ref ? "item.editTitle" : "item.new");
    $("item-section").replaceChildren(
      el("option", { value: "", textContent: t("item.pickSection"), disabled: true, selected: !ref }),
      ...outlineOf(sections).filter(({ path }) => target.paths === null || target.paths.includes(path)).map(
        ({ path, title, depth }) => el("option", { value: path, textContent: target.label ? target.label(title) : `${depth ? BRANCH : ""}${title}`, selected: path === ref?.path })
      )
    );
    $("item-title").value = item?.title ?? "";
    $("item-body").value = item?.body ?? "";
    $("item-delete").hidden = !ref;
    $("item-also-list").replaceChildren();
    renderAlso();
    render();
    $("item-title").focus();
  };
  var closeItemSheet = () => {
    ui.sheetOpen = false;
    ui.editing = null;
    render();
  };
  var save = () => {
    const path = $("item-section").value;
    if (!path) {
      showToast(t("error.sectionMissing"));
      return;
    }
    const { item, error } = cleanItem({ title: $("item-title").value, body: $("item-body").value });
    if (error) {
      showToast(textOf(error));
      return;
    }
    const ref = ui.editing;
    const target = ui.sheetTarget;
    const base2 = ref ? findItem(viewOf2(target).sections, ref) : null;
    const actions = ref ? [["edit", { ref, base: base2, item }], ...path === ref.path ? [] : [["move", { ref: { path: ref.path, title: item.title }, to: path }]]] : [["add", { path, item }]];
    const others = ref || target.file !== ROADMAP_PATH ? [] : pickedRepos().map((repo) => ({ repo, actions }));
    if (queueEach([{ repo: target.repo, file: target.file, actions }, ...others])) closeItemSheet();
  };
  var undoDelete = ({ repo, file }, entry, item) => {
    const { discard, readd } = undoDeleteOf(state, entry, { maybeSent: isMaybeSent(entry.id) });
    let next = discard ? discardEntry(state, entry.id).state : state;
    if (readd) next = enqueue(next, { ...makeEntry(repo, "add", { path: entry.args.ref.path, item }, { file }), sent: true }).state;
    apply({ state: next });
    if (readd) syncAll();
  };
  var remove = () => {
    const ref = ui.editing;
    const target = ui.sheetTarget;
    const item = findItem(viewOf2(target).sections, ref);
    const entries = queueAll(target, [["delete", { ref, base: item }]]);
    if (!entries) return;
    closeItemSheet();
    const [entry] = entries;
    showToast(t("toast.itemDeleted"), { action: { label: t("toast.undo"), run: () => undoDelete(target, entry, item) } });
  };
  var renderItemSheet = () => {
    $("item-sheet").hidden = !ui.sheetOpen;
  };
  var bind6 = () => {
    onItem(openItemSheet);
    onEntry(openItemSheet);
    $("fab").addEventListener("click", () => {
      if (ui.view === "projects") openItemSheet();
    });
    $("item-veil").addEventListener("click", closeItemSheet);
    $("item-close").addEventListener("click", closeItemSheet);
    bindSheetDrag($("item-sheet"), { close: closeItemSheet });
    $("item-delete").addEventListener("click", remove);
    $("item-section").addEventListener("change", renderAlso);
    $("item-also-list").addEventListener("click", ({ target }) => {
      const chip = target.closest(".chip");
      if (chip && !chip.disabled) chip.ariaPressed = String(chip.ariaPressed !== "true");
    });
    $("item-form").addEventListener("submit", (event) => {
      event.preventDefault();
      save();
    });
  };

  // src/ui/controls.js
  var SVG_NS = "http://www.w3.org/2000/svg";
  var icon = (name, variant = "") => {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", variant ? `icon ${variant}` : "icon");
    svg.setAttribute("aria-hidden", "true");
    const use = document.createElementNS(SVG_NS, "use");
    use.setAttribute("href", `#nx-icon-${name}`);
    svg.append(use);
    return svg;
  };

  // src/ui/onboarding.js
  var keyNode = ({ text, key, icon: name }) => {
    if (!key) return text;
    const node = el("span", { className: "onboarding-key" }, name ? [icon(name, "small"), text] : [text]);
    if (name && !text) {
      node.setAttribute("role", "img");
      node.setAttribute("aria-label", t(`onboarding.icon.${name}`));
    }
    return node;
  };
  var renderOnboarding = () => {
    const open = ui.onboarding !== null;
    $("onboarding").hidden = !open;
    document.querySelectorAll(".app-header, main, .fab, .nav-bar").forEach((node) => {
      node.inert = open;
    });
    if (!open) return;
    const page = PAGES[ui.onboarding];
    document.querySelectorAll("#onboarding svg[data-page]").forEach((drawing) => {
      drawing.toggleAttribute("hidden", drawing.dataset.page !== page);
    });
    $("onboarding-title").textContent = t(`onboarding.${page}.title`);
    const parts2 = textParts(t(`onboarding.${page}.text`));
    $("onboarding-text").replaceChildren(...parts2.map(keyNode));
    $("onboarding-dots").replaceChildren(...PAGES.map((id) => el("span", { className: id === page ? "onboarding-dot on" : "onboarding-dot" })));
    $("onboarding-dots").setAttribute("aria-label", t("onboarding.page", { page: ui.onboarding + 1, total: PAGES.length }));
    $("onboarding-skip").hidden = isLast(ui.onboarding);
    $("onboarding-next").textContent = t(isLast(ui.onboarding) ? "onboarding.start" : "onboarding.next");
  };
  var openOnboarding = () => {
    ui.onboarding = 0;
    renderOnboarding();
    $("onboarding-next").focus();
  };
  var closeOnboarding = () => {
    ui.onboarding = null;
    if (storage) saveOnboarded(storage);
    renderOnboarding();
    if (ui.view === "settings") $("show-onboarding").focus();
  };
  var turnOnboarding = (way) => {
    const index = step(ui.onboarding, way);
    if (index === ui.onboarding) return;
    ui.onboarding = index;
    renderOnboarding();
    $("onboarding-next").focus();
    const page = $("onboarding-page");
    page.classList.remove("enter-next", "enter-previous");
    void page.offsetWidth;
    page.classList.add(way > 0 ? "enter-next" : "enter-previous");
  };
  var bind7 = () => {
    $("onboarding-next").addEventListener("click", () => {
      if (!isLast(ui.onboarding)) {
        turnOnboarding(1);
        return;
      }
      closeOnboarding();
    });
    $("onboarding-skip").addEventListener("click", closeOnboarding);
    $("show-onboarding").addEventListener("click", openOnboarding);
    let onboardingSlide = null;
    $("onboarding").addEventListener("pointerdown", (event) => {
      const primary = event.isPrimary && event.button === 0;
      onboardingSlide = primary ? { pointerId: event.pointerId, x: event.clientX, y: event.clientY } : null;
    });
    $("onboarding").addEventListener("pointerup", (event) => {
      if (onboardingSlide?.pointerId !== event.pointerId) return;
      const way = slideDirection(event.clientX - onboardingSlide.x, event.clientY - onboardingSlide.y);
      onboardingSlide = null;
      if (!way) return;
      guardClick();
      turnOnboarding(way);
    });
    $("onboarding").addEventListener("pointercancel", () => {
      onboardingSlide = null;
    });
  };

  // src/ui/settings.js
  var renderValues = () => {
    for (const id of ["language", "hand", "theme"]) {
      $(`${id}-value`).textContent = $(id).selectedOptions[0]?.textContent ?? "";
    }
  };
  var applyLanguage = () => {
    document.documentElement.lang = lang2;
    document.title = t("app.title");
    const text = { type: "manifest", lang: lang2, name: t("app.title"), description: t("app.description") };
    document.querySelectorAll("[data-i18n]").forEach((node) => {
      node.textContent = t(node.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-attr]").forEach((node) => {
      node.dataset.i18nAttr.split(",").forEach((pair) => {
        const [name, key] = pair.split(":");
        node.setAttribute(name, t(key));
      });
    });
    const option2 = (value, text2) => el("option", { value, textContent: text2, selected: value === (chosen ?? "") });
    $("language").replaceChildren(
      option2("", t("settings.automatic")),
      ...LANGUAGES.map((code) => option2(code, LANGUAGE_NAMES[code]))
    );
    const handOption = (value, key) => el("option", { value, textContent: t(key), selected: value === hand });
    $("hand").replaceChildren(handOption("right", "settings.handRight"), handOption("left", "settings.handLeft"));
    const themeOption = (value, key) => el("option", { value, textContent: t(key), selected: value === theme });
    $("theme").replaceChildren(
      themeOption("system", "settings.automatic"),
      themeOption("light", "settings.themeLight"),
      themeOption("dark", "settings.themeDark")
    );
    document.querySelectorAll("[data-module]").forEach((box) => {
      box.checked = isOn(box.dataset.module);
    });
    renderValues();
    render();
    renderOnboarding();
  };
  var editorRow = (project) => {
    const label = el("input", { className: "input", type: "text", value: project.label, maxLength: 40 });
    label.setAttribute("aria-label", t("settings.label", { repo: project.repo }));
    label.addEventListener("change", () => apply(renameProject(state, project.repo, label.value)));
    const remove2 = el("button", { className: "button icon danger", type: "button", onclick: () => removeRepo(project.repo) }, [icon("trash")]);
    remove2.setAttribute("aria-label", t("settings.remove", { repo: project.repo }));
    return el("li", {}, [el("div", { className: "input-row" }, [label, remove2]), el("small", { className: "list-row-meta", textContent: project.repo })]);
  };
  var removeRepo = (repo) => {
    const waiting = pendingOf(state, repo).length;
    if (waiting && !window.confirm(t("settings.removeQueued", { count: waiting }))) return;
    const index = state.projects.findIndex((project) => project.repo === repo);
    const removed = { project: state.projects[index], index, entries: pendingOf(state, repo) };
    const undo = (now) => restoreProject(now, removed, [...committed]).state;
    if (apply(removeProject(state, repo), { undoText: t("toast.projectRemoved"), undo })) setCache(dropEntry(cache2, repo));
  };
  var renderSettings = () => {
    $("project-editor").replaceChildren(...state.projects.map(editorRow));
  };
  var testToken = async () => {
    if (!token) {
      showToast(t("error.githubAuth"));
      return;
    }
    const client = createClient({ token, fetch: undefined });
    const lines = await Promise.all(
      state.projects.map(async ({ repo, label }) => {
        try {
          await client.getFile(repo, ROADMAP_PATH);
          return `${label} \u2713`;
        } catch (error) {
          return `${label}: ${t(errorKey(error.type))}`;
        }
      })
    );
    try {
      await client.getFile(IDEAS_REPO, IDEAS_PATH);
      lines.push(`${t("nav.ideas")} \u2713`);
    } catch (error) {
      lines.push(error.type === "notFound" ? `${t("nav.ideas")} \u2713` : `${t("nav.ideas")}: ${t(errorKey(error.type))}`);
    }
    showToast(lines.join(" \xB7 "), { ms: 8e3 });
  };
  var download = (filename, text) => {
    const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
    el("a", { href: url, download: filename }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1e3);
  };
  var bind8 = () => {
    $("token").value = token ?? "";
    $("token").addEventListener("change", (event) => {
      setToken(event.target.value.trim() ? "demo" : "");
      event.target.value = token ?? "";
      syncAll();
    });
    $("token-test").addEventListener("click", testToken);
    $("project-add").addEventListener("click", () => {
      if (!apply(addProject(state, $("project-repo").value))) return;
      $("project-repo").value = "";
      syncAll();
    });
    $("export").addEventListener("click", () => {
      download(exportFilename(/* @__PURE__ */ new Date()), exportJson(state));
    });
    $("import").addEventListener("click", () => $("import-file").click());
    $("reset").addEventListener("click", () => {
      if (!window.confirm(t("reset.confirm"))) return;
      if (storage && !resetAll(storage)) {
        showToast(t("error.resetFailed"));
        return;
      }
      AtlasSim.storage.setItem("nexus-atlas-demo.initialized", "fresh");
      location.reload();
    });
    $("language").addEventListener("change", (event) => {
      setLanguage(event.target.value || null);
      applyLanguage();
    });
    $("hand").addEventListener("change", (event) => setHand(event.target.value));
    $("theme").addEventListener("change", (event) => setTheme(event.target.value));
    for (const id of ["hand", "theme"]) $(id).addEventListener("change", renderValues);
    document.querySelectorAll("[data-module]").forEach((box) => {
      box.addEventListener("change", () => {
        setModules(switchModule(off, box.dataset.module, box.checked));
        setNavMotion(true);
        render();
        setNavMotion(false);
      });
    });
    $("update").addEventListener("click", () => runUpdate($("update")));
    $("import-file").addEventListener("change", async (event) => {
      const [file] = event.target.files;
      event.target.value = "";
      if (!file) return;
      const result = importJson(await file.text(), normalizeDoc);
      if (result.error) {
        showToast(textOf(result.error));
        return;
      }
      const projects = t("projects.count", { count: result.state.projects.length });
      if (!window.confirm(t("import.confirm", { projects }))) return;
      const previous = state;
      apply(result, { undoText: t("toast.imported"), undo: () => withoutEntries(previous, [...committed]) });
    });
  };

  // src/install.js
  var NEXT = { prompt: "available", dismissed: "idle", installed: "installed" };
  var installNext = (current, event) => current === "installed" ? current : NEXT[event] ?? current;
  var showInstall = (state2) => state2 === "available";

  // src/ui/install.js
  var deferred = null;
  var renderInstall = () => {
    $("install-group").hidden = !showInstall(ui.install);
  };
  var move = (event) => {
    ui.install = installNext(ui.install, event);
    renderInstall();
  };
  var bind9 = () => {
    ui.install = AtlasSim.storage.getItem("nexus-atlas-demo.installed") ? "installed" : "available";
    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      deferred = event;
      move("prompt");
    });
    window.addEventListener("appinstalled", () => {
      deferred = null;
      move("installed");
    });
    $("install").addEventListener("click", async () => {
      if (!deferred) {
        const accepted = confirm(AtlasSim.spanish() ? "\xBFInstalar Nexus en este dispositivo de prueba?" : "Install Nexus on this demo device?");
        if (accepted) AtlasSim.storage.setItem("nexus-atlas-demo.installed", "1");
        move(accepted ? "installed" : "dismissed");
        return;
      }
      deferred.prompt();
      const { outcome } = await deferred.userChoice;
      deferred = null;
      move(outcome === "accepted" ? "installed" : "dismissed");
    });
    renderInstall();
  };

  // src/whatsnew.js
  var HEADING2 = /^## (\d+\.\d+\.\d+) - (\d{4}-\d{2}-\d{2})$/;
  var parseNotes = (text) => text.split(/^(?=## )/m).map((block) => {
    const [heading, ...lines] = block.split("\n");
    const match = HEADING2.exec(heading.trim());
    if (!match) return null;
    const notes = lines.filter((line) => line.startsWith("- ")).map((line) => line.slice(2).trim());
    return notes.length ? { version: match[1], date: match[2], notes } : null;
  }).filter(Boolean);
  var unseen = (entries, seen) => seen ? entries.filter(({ version }) => compareVersions(version, seen) > 0) : [];
  var nextSeen = ({ entries, seen, running, loaded, blocked }) => {
    if (seen === null) return { show: [], store: running };
    if (!loaded || blocked) return { show: [], store: null };
    const show = unseen(entries, seen).filter(({ version }) => compareVersions(version, running) <= 0);
    return { show, store: show[0]?.version ?? null };
  };

  // src/ui/whatsnew.js
  var loadNotes = async () => {
    return parseNotes(AtlasSim.notes[lang2] || AtlasSim.notes.en);
  };
  var noteNode = (part) => part.strong ? el("strong", {}, [keyNode(part)]) : keyNode(part);
  var noteItem = (note) => el("li", {}, textParts(note).map(noteNode));
  var entryNode = ({ version, date, notes }) => {
    const day = (/* @__PURE__ */ new Date(`${date}T12:00:00`)).toLocaleDateString(intlTag(lang2), { day: "numeric", month: "long", year: "numeric" });
    return el("section", { className: "whatsnew-entry" }, [
      el("h3", { className: "whatsnew-version", textContent: t("whatsNew.version", { version, date: day }) }),
      el("ul", { className: "whatsnew-notes" }, notes.map(noteItem))
    ]);
  };
  var onClose = null;
  var openWhatsNew = (entries, { done = null } = {}) => {
    onClose = done;
    $("whatsnew-body").replaceChildren(...entries.map(entryNode));
    $("whatsnew-sheet").hidden = false;
    $("whatsnew-close").focus();
  };
  var isWhatsNewOpen = () => !$("whatsnew-sheet").hidden;
  var closeWhatsNew = () => {
    $("whatsnew-sheet").hidden = true;
    onClose?.();
    onClose = null;
    if (ui.view === "settings") $("show-whatsnew").focus();
  };
  var startWhatsNew = async (running) => {
    const entries = await loadNotes();
    $("show-whatsnew").hidden = !entries?.length;
    if (!storage || !running) return;
    const blocked = ui.onboarding !== null || document.querySelector(".sheet-layer:not([hidden])") !== null;
    const { show, store } = nextSeen({ entries: entries ?? [], seen: loadSeen(storage), running: running.version, loaded: entries !== null, blocked });
    const save2 = () => store && saveSeen(storage, store);
    if (show.length) openWhatsNew(show, { done: save2 });
    else save2();
  };
  var bind10 = () => {
    $("whatsnew-veil").addEventListener("click", closeWhatsNew);
    $("whatsnew-close").addEventListener("click", closeWhatsNew);
    bindSheetDrag($("whatsnew-sheet"), { close: closeWhatsNew });
    $("show-whatsnew").addEventListener("click", async () => {
      const entries = await loadNotes();
      if (entries?.length) openWhatsNew(entries);
    });
  };

  // src/app.js
  var renderAll = () => {
    renderNav();
    const project = ui.view === "projects" && ui.repo !== null ? findProject(state, ui.repo) : null;
    const idea = ui.view === "ideas" ? ui.idea : null;
    $("title").textContent = project?.label ?? idea ?? t(`nav.${ui.view}`);
    setCatalogVisible(ui.view === "catalog");
    renderCatalog();
    renderProjects();
    renderIdeas();
    renderSync();
    renderItemSheet();
    $("settings").hidden = ui.view !== "settings";
    renderSettings();
    renderVersion();
    renderInstall();
    AtlasUI.paint(ui, state, null, document.documentElement.lang);
  };
  setRender(renderAll);
  new ResizeObserver(([entry]) => {
    document.documentElement.style.setProperty("--header-height", `${Math.round(entry.borderBoxSize[0].blockSize)}px`);
  }).observe(document.querySelector(".app-header"));
  bind2();
  bind4();
  bind();
  bind3();
  bind6();
  bind5();
  bind8();
  bind9();
  bind7();
  bind10();
  document.addEventListener(
    "click",
    (event) => {
      if (Date.now() >= clickGuardUntil) return;
      event.preventDefault();
      event.stopPropagation();
    },
    true
  );
  document.addEventListener("keydown", (event) => {
    if (ui.onboarding !== null) {
      if (event.key === "Escape") closeOnboarding();
      else if (event.key === "ArrowRight") turnOnboarding(1);
      else if (event.key === "ArrowLeft") turnOnboarding(-1);
      return;
    }
    if (event.key !== "Escape") return;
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
  $("toast-action").addEventListener("click", () => {
    const action = toastAction;
    hideToast();
    action?.run();
  });
  AtlasUI.connect({ ui, render, state: () => state, applyLanguage, showToast, syncAll });
  applyLanguage();
  if (ui.onboarding !== null) $("onboarding-next").focus();
  if (!storage) showToast(t("error.noStorage"));
  readVersion("./version.json").then((running) => {
    ui.version.running = running;
    renderVersion();
    startWhatsNew(running);
    syncAll();
    offerUpdate();
  });
})();

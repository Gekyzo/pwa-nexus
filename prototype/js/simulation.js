// Device storage and the repository service are independent, as on a synced phone.
const AtlasSim = (() => {
  const prefix = "nexus-atlas-demo.";
  const memory = new Map();
  let backing;
  try {
    backing = window.localStorage;
    backing.getItem(prefix);
  } catch {
    backing = {
      getItem: (k) => memory.get(k) ?? null,
      setItem: (k, v) => memory.set(k, String(v)),
      removeItem: (k) => memory.delete(k),
      key: (i) => [...memory.keys()][i],
      get length() {
        return memory.size;
      },
    };
  }
  const scenarioKey = "atlas-review-scenario";
  const mode = () => backing.getItem(scenarioKey) || "connected";
  const partition = () =>
    ["empty", "conflict", "first"].includes(mode()) ? mode() : "main";
  const key = (k) => "atlas-sandbox/" + partition() + "/" + k;
  const keys = () =>
    Array.from({ length: backing.length }, (_, i) => backing.key(i))
      .filter((k) => k?.startsWith(key("")))
      .map((k) => k.slice(key("").length));
  const storage = {
    getItem: (k) => backing.getItem(key(k)),
    setItem: (k, v) => backing.setItem(key(k), v),
    removeItem: (k) => backing.removeItem(key(k)),
    key: (i) => keys()[i],
    get length() {
      return keys().length;
    },
  };
  const labels = [
    "Bodega",
    "Attire",
    "Compound",
    "Rota",
    "Nexus",
    "Stash",
    "Landlord",
    "Tenant",
    "LearnSWE",
    "Routines",
    "Spinach",
    "Calendar",
  ];
  const repos = [
    "shopping-list",
    "wardrobe",
    "financial-calculator",
    "shifts",
    "nexus",
    "lists",
    "landlord",
    "tenant",
    "learning-swe",
    "training-routines",
    "foodie",
  ].map((s) => "Gekyzo/pwa-" + s).concat("Gekyzo/calendar");
  const items = [
    ["Pantry inventory", "Shared shopping lists", "Aisle grouping"],
    ["Capsule collections", "Seasonal outfits", "Wardrobe tags"],
    ["Savings forecast", "Interest comparison", "Scenario notes"],
    ["Shift calendar", "Swap requests", "Weekly hours"],
    ["Portfolio search", "Offline edits", "Project registry"],
    ["Saved collections", "Quick capture", "List templates"],
    ["Property index", "Repair requests", "Contact details"],
    ["Lease reminders", "Shared documents", "Maintenance log"],
    ["Practice sessions", "Topic review", "Reading queue"],
    ["Workout plans", "Rest timer", "Session history"],
    ["Weekly menu", "Recipe portions", "Ingredient lists"],
  ];
  const descriptions = [
    "A shared shopping list for groceries and pantry staples.",
    "A personal wardrobe and outfit planner.",
    "A calculator for exploring savings over time.",
    "A working calendar for shifts and availability.",
    "A workspace for projects, ideas and roadmaps.",
    "A collection of lists for everyday use.",
    "A home base for property records.",
    "A private notebook for tenants.",
    "A collection of software engineering exercises.",
    "A training log for everyday routines.",
    "A recipe book and weekly meal planner.",
  ];
  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const filesKey = "repository-service.files";
  const loadFiles = () => JSON.parse(storage.getItem(filesKey) || "{}");
  const saveFiles = (files) => storage.setItem(filesKey, JSON.stringify(files));
  function seed() {
    if (storage.getItem(prefix + "initialized")) return;
    storage.setItem(prefix + "initialized", "1");
    const projectRows = repos.map((repo, i) => ({ repo, label: labels[i] }));
    const files = {};
    repos.forEach((repo, i) => {
      if (repo === "Gekyzo/calendar") return;
      const [a, b, c] = items[i];
      files[repo] = {
        text:
          "# " +
          labels[i] +
          "\n\n## In progress\n- **" +
          a +
          ".** " +
          descriptions[i] +
          "\n\n## Up next\n- **" +
          b +
          ".** Make the next step easier to find.\n- **" +
          c +
          ".** Save preferences on this device.\n\n### Research\n- **Field notes.** Collect feedback from the first trial.\n",
        sha: "rev-1",
      };
    });
    files[repos[4] + ":IDEAS.md"] = {
      text: "# Ideas\n\n## Pocket herbarium\n### Features\n- **Field cards.** Record foliage and habitat on a walk.\n### Specs\n### Notes\n\n## Studio timer\n### Features\n### Specs\n### Notes\n- **Quiet hours.** Test visual cues in the evening.\n",
      sha: "rev-1",
    };
    if (mode() === "empty") {
      for (const k of Object.keys(files)) delete files[k];
    }
    saveFiles(files);
    if (mode() === "first") return;
    const queue = [];
    if (mode() === "conflict")
      queue.push({
        id: "atlas-stale",
        repo: repos[0],
        op: "delete",
        args: {
          ref: { path: "Up next", title: "Retired feature" },
          base: { title: "Retired feature", body: "" },
        },
        createdAt: Date.now(),
        stale: true,
      });
    storage.setItem(
      prefix + "doc",
      JSON.stringify({
        version: 1,
        projects: mode() === "empty" ? [] : projectRows,
        defaults: repos,
        queue,
      }),
    );
    storage.setItem(
      prefix + "cache",
      JSON.stringify(
        Object.fromEntries(
          Object.entries(files).map(([k, v]) => [
            k,
            { ...v, fetchedAt: Date.now() },
          ]),
        ),
      ),
    );
    storage.setItem(prefix + "token", "demo");
    storage.setItem(prefix + "onboarded", "1");
  }
  seed();
  function fail(type) {
    throw Object.assign(new Error(type), { type });
  }
  async function check(token) {
    await delay(mode() === "loading" ? 500 : 35);
    if (!token || mode() === "auth") fail("auth");
    if (["forbidden", "rateLimit"].includes(mode())) fail(mode());
    if (!navigator.onLine || mode() === "offline") fail("network");
  }
  const fileKey = (repo, path) =>
    path === "ROADMAP.md" ? repo : repo + ":" + path;
  const client = (token) => ({
    async getFile(repo, path) {
      await check(token);
      const f = loadFiles()[fileKey(repo, path)];
      if (!f) fail("notFound");
      return { ...f };
    },
    async putFile(repo, path, { text, sha, message }) {
      await check(token);
      const all = loadFiles(),
        k = fileKey(repo, path);
      if ((all[k]?.sha ?? null) !== sha) fail("conflict");
      const next = crypto.randomUUID();
      all[k] = { text, sha: next, message };
      saveFiles(all);
      return next;
    },
  });
  const spanish = () => document.documentElement.lang === "es";
  const version = (latest) =>
    latest && mode() === "offline"
      ? null
      : {
          version:
            storage.getItem(prefix + "upgraded") ||
            (latest && mode() === "update")
              ? "0.1.23"
              : "0.1.22",
          date: "2026-12-29T08:00:00Z",
        };
  return {
    mode,
    storage,
    client,
    delay,
    repos,
    labels,
    descriptions,
    spanish,
    version,
    notes: {},
    async update() {
      await delay(400);
      if (mode() === "offline") return false;
      storage.setItem(prefix + "upgraded", "1");
      return true;
    },
    choose(value) {
      backing.setItem(scenarioKey, value);
      location.reload();
    },
    reset() {
      for (let i = backing.length - 1; i >= 0; i--) {
        const k = backing.key(i);
        if (k.startsWith("atlas-sandbox/")) backing.removeItem(k);
      }
      backing.removeItem(scenarioKey);
      location.hash = "/projects";
      location.reload();
    },
  };
})();
AtlasSim.notes = {
  en: "# Release notes\n\nWhat changes for you in each version of the app. The newest version is first.\n\n## Unreleased\n\n- **Portfolio** brings your personal apps, projects and ideas into one searchable list. Add an idea without a repository, see related work while naming it, and export or import a JSON backup. Portfolio stays on this device.\n- Spinach joins the projects. It shows at the end of your list after the update.\n\n## 0.1.22 - 2026-10-31\n\n- What's new shows the bold words of the notes in bold, not between asterisks.\n\n## 0.1.21 - 2026-10-31\n\n- **Ideas**, a new section, keeps your ideas for new apps: press **+**, write the name, and it is saved, also offline. Each idea has Features, Specs and Notes, in `IDEAS.md` of the Nexus repository.\n\n## 0.1.20 - 2026-10-30\n\n- Bodega shows its icon again, and its link opens the app.\n- **Delete all data** in Settings removes the projects, the GitHub token and the preferences from this device, and the app starts as new.\n- Fittings is no longer one of the starting projects. If your list has it, remove it in Settings.\n- On a tablet or a computer, the menu is always on the left and the app is centred on wide screens. The open roadmap is a card beside the projects.\n- The projects show as cards with the icon of each app. Open a project to see a link to its app.\n- LearnSWE and Routines join the projects. They show at the end of your list after the update.\n\n## 0.1.19 - 2026-10-28\n\n- The app has a new icon: a molecule of colourful spheres.\n\n## 0.1.18 - 2026-10-24\n\n- Fittings, Landlord and Tenant join the projects. They show at the end of your list after the update.\n\n## 0.1.17 - 2026-10-24\n\n- The title of the app is in the language of the app, for example in the window and the list of open apps.\n\n## 0.1.16 - 2026-10-24\n\n- Undo of a delete during a sync no longer adds the item back at the end of its section with two extra commits.\n- A project removed during a sync no longer commits its waiting actions or comes back in the cache.\n- A change that reached GitHub while the connection dropped is no longer shown as a failed change at the next sync.\n- Undo after Discard, Remove or Import no longer brings back changes that a sync sent to GitHub in the meantime.\n- When a section has two items with the same title, the later one is read-only and says to edit it on GitHub, instead of opening and changing the first one.\n\n## 0.1.15 - 2026-10-24\n\n- `Settings` › `Help` › `What's new` lists what changes in each version. After an update, it opens by itself once.\n",
  es: "# Notas de la versión\n\nLo que cambia para ti en cada versión de la app. La versión más nueva va primero.\n\n## Unreleased\n\n- **Portafolio** reúne tus apps, proyectos e ideas personales en una lista con búsqueda. Añade ideas sin repositorio, consulta trabajos relacionados al darles nombre y exporta o importa una copia JSON. El portafolio se guarda en este dispositivo.\n- Spinach se une a los proyectos. Aparece al final de tu lista tras la actualización.\n\n## 0.1.22 - 2026-10-31\n\n- Novedades muestra en negrita las palabras resaltadas de las notas, no entre asteriscos.\n\n## 0.1.21 - 2026-10-31\n\n- **Ideas**, una sección nueva, guarda tus ideas de apps nuevas: pulsa **+**, escribe el nombre y queda guardada, también sin conexión. Cada idea tiene Funciones, Especificaciones y Notas, en `IDEAS.md` del repositorio de Nexus.\n\n## 0.1.20 - 2026-10-30\n\n- Bodega vuelve a mostrar su icono, y su enlace abre la app.\n- **Borrar todos los datos** en Ajustes borra los proyectos, el token de GitHub y las preferencias de este dispositivo, y la app empieza como nueva.\n- Fittings ya no es uno de los proyectos iniciales. Si tu lista lo tiene, quítalo en Ajustes.\n- En una tableta o un ordenador, el menú está siempre a la izquierda y la app queda centrada en pantallas anchas. La hoja de ruta abierta es una tarjeta junto a los proyectos.\n- Los proyectos aparecen como tarjetas con el icono de cada app. Abre un proyecto para ver un enlace a su app.\n- LearnSWE y Routines se unen a los proyectos. Aparecen al final de tu lista tras la actualización.\n\n## 0.1.19 - 2026-10-28\n\n- La app tiene un icono nuevo: una molécula de esferas de colores.\n\n## 0.1.18 - 2026-10-24\n\n- Fittings, Landlord y Tenant se unen a los proyectos. Aparecen al final de tu lista tras la actualización.\n\n## 0.1.17 - 2026-10-24\n\n- El título de la aplicación está en el idioma de la aplicación, por ejemplo en la ventana y en la lista de aplicaciones abiertas.\n\n## 0.1.16 - 2026-10-24\n\n- `Deshacer` tras `Borrar` durante una sincronización ya no vuelve a añadir el elemento al final de su sección con dos commits de más.\n- Un proyecto quitado durante una sincronización ya no envía sus cambios en espera.\n- Un cambio que llegó a GitHub mientras se cortaba la conexión ya no se muestra como fallido en la siguiente sincronización.\n- `Deshacer` tras `Descartar`, quitar un proyecto o importar ya no recupera cambios que una sincronización envió a GitHub entretanto.\n- Si una sección tiene dos elementos con el mismo título, el segundo es de solo lectura y pide editarlo en GitHub, en lugar de abrir y cambiar el primero.\n\n## 0.1.15 - 2026-10-24\n\n- `Ajustes` › `Ayuda` › `Novedades` muestra lo que cambia en cada versión. Tras una actualización, se abre sola una vez.\n",
};

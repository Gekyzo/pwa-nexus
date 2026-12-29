const AtlasUI = (() => {
  const $ = (id) => document.getElementById(id);
  const words = {
    workspace: ["Workspace", "Espacio de trabajo"],
    personal: ["Personal workspace", "Espacio personal"],
    review: ["Review", "Revisión"],
    reviewTitle: ["Prototype review", "Revisión del prototipo"],
    spotlight: ["Project spotlight", "Proyecto destacado"],
    roadmap: ["Open roadmap", "Abrir hoja de ruta"],
    directory: ["Project directory", "Directorio de proyectos"],
    noresults: ["No matching projects.", "Sin resultados."],
    dest: [
      "This demo represents the external destination locally.",
      "Este destino externo se muestra en el prototipo.",
    ],
  };
  const overview = {
    projects: ["Project atlas", "Atlas de proyectos"],
    ideas: ["Idea notebook", "Cuaderno de ideas"],
    catalog: ["Portfolio", "Portafolio"],
    settings: ["Settings", "Ajustes"],
  };
  const subtitles = {
    projects: [
      "Explore your repositories and shape their roadmaps.",
      "Explora tus repositorios y planifica sus próximos pasos.",
    ],
    ideas: [
      "Capture an idea and develop its features, specs and notes.",
      "Guarda ideas y desarrolla sus funciones, especificaciones y notas.",
    ],
    catalog: [
      "Your private inventory of apps, projects and ideas.",
      "Tu inventario privado de aplicaciones, proyectos e ideas.",
    ],
    settings: [
      "Manage your repositories, preferences and device data.",
      "Gestiona tus repositorios, preferencias y datos locales.",
    ],
  };
  let ctx,
    lastPath = "",
    routed = false,
    spot = null;
  const pathOf = (ui) =>
    "/" +
    ui.view +
    ((ui.view === "projects" && ui.repo) || (ui.view === "ideas" && ui.idea)
      ? "/" + encodeURIComponent(ui.view === "projects" ? ui.repo : ui.idea)
      : "");
  function readPath() {
    const m = location.hash.match(
      /^#\/(projects|ideas|catalog|settings)(?:\/(.*))?$/,
    );
    if (!m) return;
    let id = null;
    try {
      id = m[2] ? decodeURIComponent(m[2]) : null;
    } catch {
      return;
    }
    Object.assign(ctx.ui, {
      view: m[1],
      repo: m[1] === "projects" ? id : null,
      idea: m[1] === "ideas" ? id : null,
      query: "",
      nameOpen: false,
      sheetOpen: false,
    });
    lastPath = location.hash.slice(1);
  }
  function filter() {
    const list = $("project-list");
    const rows = [...list.children],
      query = $("find-project").value.toLowerCase().trim(),
      order = $("sort-project").value;
    if (order !== "default")
      rows.sort(
        (a, b) =>
          (order === "az" ? 1 : -1) *
          a
            .querySelector(".project-card-name")
            .textContent.localeCompare(
              b.querySelector(".project-card-name").textContent,
            ),
      );
    let count = 0;
    rows.forEach((row) => {
      row.hidden =
        !row
          .querySelector("button")
          .dataset.repo.toLowerCase()
          .includes(query) &&
        !row
          .querySelector(".project-card-name")
          .textContent.toLowerCase()
          .includes(query);
      if (!row.hidden) count++;
      list.append(row);
    });
    $("no-repo").hidden = count > 0 || rows.length === 0;
    $("dir-count").textContent = count;
  }
  let catalogPage = 0;
  let previousFilter = "";
  function pageCatalog() {
    const rows = [...$("catalog-list").children];
    const criteria = JSON.stringify([$("catalog-search").value, $("catalog-filter").value]);
    if (criteria !== previousFilter) catalogPage = 0;
    previousFilter = criteria;
    const pages = Math.ceil(rows.length / 12);
    catalogPage = Math.max(0, Math.min(catalogPage, pages - 1));
    rows.forEach((row, i) => { row.hidden = Math.floor(i / 12) !== catalogPage; });
    $("catalog-pager").hidden = pages <= 1;
    $("page-count").textContent = (AtlasSim.spanish() ? "Página " : "Page ") + (catalogPage+1) + " / " + pages;
    $("prev-page").textContent = AtlasSim.spanish() ? "Anterior" : "Previous";
    $("next-page").textContent = AtlasSim.spanish() ? "Siguiente" : "Next";
    $("prev-page").disabled = catalogPage === 0;
    $("next-page").disabled = catalogPage >= pages - 1;
  }
  function paint(ui, state, cache, lang) {
    const l = lang === "es" ? 1 : 0;
    document.body.dataset.view = ui.view;
    const project = state.projects.find((p) => p.repo === ui.repo),
      detail =
        ui.view === "projects"
          ? project?.label
          : ui.view === "ideas"
            ? ui.idea
            : null;
    $("crumb").textContent = overview[ui.view][l];
    $("title").textContent = detail || overview[ui.view][l];
    $("intro").textContent = detail ? "" : subtitles[ui.view][l];
    document.title = $("title").textContent + " · Nexus";
    for (const n of document.querySelectorAll("[data-copy]"))
      n.textContent = words[n.dataset.copy][l];
    $("sync").setAttribute(
      "aria-label",
      l ? "Sincronizar" : "Sync repositories",
    );
    $("find-project").placeholder = l ? "Buscar proyecto…" : "Find a project…";
    $("find-project").setAttribute("aria-label", $("find-project").placeholder);
    $("sort-project").options[0].textContent = l
      ? "Orden del índice"
      : "Index order";
    spot =
      state.projects.find((p) => p.repo === AtlasSim.repos[0]) ||
      state.projects[0];
    $("feature").hidden = !spot;
    if (spot) {
      $("spot-name").textContent = spot.label;
      $("spot-desc").textContent =
        spot.repo === AtlasSim.repos[0]
          ? l
            ? "Listas de compra compartidas y una despensa organizada."
            : AtlasSim.descriptions[0]
          : spot.repo;
    }
    for (const b of document.querySelectorAll(".project-card")) {
      const repo = b.dataset.repo,
        meta = b.querySelector("small"),
        i = AtlasSim.repos.indexOf(repo);
      const n = b.querySelector(".project-card-name");
      const sub = document.createElement("span");
      sub.className = "repo";
      sub.textContent = repo.split("/")[1];
      n.after(sub);
      meta.title = meta.textContent;
      if (repo === ui.repo) $("detail-meta").textContent = meta.title;
      const stats = meta.textContent.split(" · ");
      if (stats.length > 1) {
        meta.textContent = stats.slice(0, -1).join(" · ");
        const status = document.createElement("span");
        status.className = "card-status";
        status.textContent = l ? "En caché" : "Cached";
        meta.append(status);
      }
      if (i < 0) b.querySelector(".cover").style.filter = "grayscale(1)";
    }
    filter();
    pageCatalog();
    const help = document.querySelector('[data-i18n="settings.tokenHelp"]');
    help.textContent = l
      ? "Escribe «demo» para conectar. Borra el campo para desconectar."
      : "Enter “demo” to connect this workspace. Clear the field to disconnect.";
    $("token").placeholder = l ? "Credencial de prueba" : "Demo credential";
    if (!$("fab").hidden)
      $("fab").textContent = "＋ " + $("fab").getAttribute("aria-label");
    $("review-theme").value =
      document.documentElement.dataset.theme || "system";
    const path = pathOf(ui);
    if (path !== lastPath) {
      history[routed ? "pushState" : "replaceState"](null, "", "#" + path);
      lastPath = path;
      if (routed) window.scrollTo(0, 0);
    }
    routed = true;
  }
  function showcase() {
    const samples = [
      [
        "Color palette",
        '<div class="swatches"><b></b><b></b><b></b><b></b></div>',
      ],
      [
        "Type scale",
        "<h2>Project atlas</h2><p>Body text · Project description</p><code>owner/repository</code>",
      ],
      [
        "Controls",
        '<button class="primary">Primary action</button> <button disabled>Disabled</button>',
      ],
      [
        "Fields",
        '<label>Project name<input placeholder="Untitled project" required></label>',
      ],
      ["Feedback", '<div class="banner">This change is waiting to sync.</div>'],
      ["Navigation", '<span class="sample-tab">Projects</span>'],
      ["Status", '<span class="statusdot"></span> Cached locally'],
    ];
    samples.push(
      [
        "Form validation",
        '<label>Required title<input required maxlength="80" placeholder="Up to 80 characters"></label>',
      ],
      [
        "Motion and focus",
        "<p>Controls use a three-pixel focus outline. Short transitions respect reduced motion.</p>",
      ],
      [
        "Layout and spacing",
        "<p>8 px spacing unit · 6 px control corners · 16 px grid gaps. The index ranges from two to four columns.</p>",
      ],
      [
        "Loading and progress",
        '<progress aria-label="Repository sync" value="2" max="4"></progress>',
      ],
      ["Empty state", '<div class="empty-state">No matching projects.</div>'],
      [
        "Error and recovery",
        '<div class="banner">This item changed in the repository. Review it before retrying.</div>',
      ],
      [
        "Confirmation",
        '<button class="confirm-sample">Review deletion</button>',
      ],
      [
        "Feedback message",
        '<output role="status">Saved on this device.</output>',
      ],
    );
    const term = $("component-search").value.toLowerCase();
    $("components").replaceChildren();
    for (const [name, html] of samples.filter(([n]) =>
      n.toLowerCase().includes(term),
    )) {
      const el = document.createElement("section");
      el.innerHTML = "<h3>" + name + "</h3>" + html;
      el.querySelector("button.primary")?.addEventListener("click", (e) => {
        e.target.textContent = "Saved ✓";
      });
      const copy = document.createElement("button");
      copy.textContent = "Copy markup";
      copy.onclick = async () => {
        try {
          await navigator.clipboard.writeText(html);
          copy.textContent = "Copied";
        } catch {
          const t = document.createElement("textarea");
          t.value = html;
          el.append(t);
          t.select();
        }
      };
      el.querySelector(".confirm-sample")?.addEventListener("click", (e) => {
        e.target.textContent = confirm("Delete this sample?")
          ? "Deleted"
          : "Kept";
      });
      el.append(copy);
      $("components").append(el);
    }
  }
  function connect(api) {
    for(const [id,delta] of [["prev-page",-1],["next-page",1]]) {
      $(id).onclick=()=>{catalogPage+=delta;pageCatalog();$("catalog-list").scrollIntoView({block:"start"});};
    }
    ctx = api;
    $("nav-slot").append(document.querySelector(".nav-bar"));
    document.querySelector(".directory-tools").append($("sync"));
    AtlasArt.hero();
    readPath();
    window.addEventListener("popstate", () => {
      readPath();
      ctx.render();
    });
    $("find-project").oninput = filter;
    $("sort-project").onchange = ctx.render;
    $("spot-open").onclick = () => {
      if (spot)
        document
          .querySelector(
            '.project-card[data-repo="' + CSS.escape(spot.repo) + '"]',
          )
          .click();
    };
    $("review-open").onclick = () => {
      $("review").showModal();
      $("review-theme").value = document.documentElement.dataset.theme;
    };
    $("review-close").onclick = () => $("review").close();
    $("review-theme").onchange = () => {
      $("theme").value = $("review-theme").value;
      $("theme").dispatchEvent(new Event("change"));
    };
    const scenarios = {
      connected: "Connected workspace",
      offline: "Offline queue",
      loading: "Slow synchronization",
      auth: "Invalid credential",
      forbidden: "Permission denied",
      rateLimit: "Rate limit",
      empty: "Empty project directory",
      first: "First visit",
      conflict: "Stale roadmap action",
      update: "Update available",
    };
    for (const [v, label] of Object.entries(scenarios))
      $("scenario").add(new Option(label, v));
    $("scenario").value = AtlasSim.mode();
    $("scenario").onchange = () => AtlasSim.choose($("scenario").value);
    $("reset-demo").onclick = () => {
      if (
        confirm("Restore all demonstration scenarios to their original data?")
      )
        AtlasSim.reset();
    };
    for (const id of ["catalog-form", "item-form", "name-form"]) {
      const form = $(id),
        note = document.createElement("p");
      note.className = "draft-status";
      note.hidden = true;
      form.append(note);
      form.addEventListener("input", () => {
        note.textContent = AtlasSim.spanish()
          ? "Cambios sin guardar"
          : "Unsaved changes";
        note.hidden = false;
      });
      const layer = form.closest(".sheet-layer") || form;
      new MutationObserver(() => {
        if (layer.hidden) note.hidden = true;
      }).observe(layer, { attributes: true, attributeFilter: ["hidden"] });
    }
    showcase();
    $("component-search").oninput = showcase;
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="https:"]');
      if (!a) return;
      e.preventDefault();
      $("dest-title").textContent = a.textContent;
      $("dest-url").textContent = a.href;
      $("destination").showModal();
    });
    document.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Escape" && document.querySelector("dialog[open]"))
          e.stopImmediatePropagation();
      },
      true,
    );
    for (const id of ["item-form", "name-form"]) {
      const f = $(id);
      f.addEventListener("keydown", (e) => {
        if (e.key !== "Tab") return;
        const nodes = [
          ...f.querySelectorAll("button:not(:disabled),input,textarea,select"),
        ].filter((n) => n.getClientRects().length);
        if (e.shiftKey && document.activeElement === nodes[0]) {
          e.preventDefault();
          nodes.at(-1).focus();
        } else if (!e.shiftKey && document.activeElement === nodes.at(-1)) {
          e.preventDefault();
          nodes[0].focus();
        }
      });
    }
  }
  return { connect, paint };
})();

if (location.protocol !== "file:" && "serviceWorker" in navigator) {
  navigator.serviceWorker.register("./offline.js").catch(() => {});
}

"use strict";

// Le site applique l'idée du studio : il se souvient des univers visités.
// Tout reste dans le navigateur du visiteur (localStorage), rien n'est envoyé.
(() => {
  const KEY = "ventryx-memory";
  const names = {
    survivor: "Survivor Club",
    alamut: "L'Ordre d'Alamut",
    vampire: "Vampire's Decree",
    lawbreaker: "Lawbreaker",
    museum: "Extraction Museum",
    varya: "Dunes of Varya",
    afrika: "Afrika",
    cendre: "Frontières de Cendre"
  };

  const read = () => {
    const clean = {};
    try {
      const data = JSON.parse(localStorage.getItem(KEY)) || {};
      Object.keys(names).forEach((id) => {
        if (Number.isInteger(data[id]) && data[id] > 0) clean[id] = data[id];
      });
    } catch { /* mémoire absente ou illisible */ }
    return clean;
  };

  const times = (n) => (n === 1 ? "1 passage" : `${n} passages`);

  // Page d'un jeu : on note le passage, et on le fait remarquer dès le deuxième.
  const game = document.body.dataset.game;
  if (names[game]) {
    const memory = read();
    memory[game] = (memory[game] || 0) + 1;
    try { localStorage.setItem(KEY, JSON.stringify(memory)); } catch { /* stockage bloqué */ }
    const line = document.querySelector("#remember");
    if (line && memory[game] > 1) {
      line.textContent = `Tu es déjà venu ici. C'est ton passage n° ${memory[game]}.`;
      line.hidden = false;
    }
  }

  // Accueil : ce que le site a retenu.
  const panel = document.querySelector("#memory");
  const render = () => {
    const memory = read();
    const ids = Object.keys(names).filter((id) => memory[id]);

    document.querySelectorAll("[data-world]").forEach((card) => {
      card.querySelector(".seen")?.remove();
      if (!memory[card.dataset.world]) return;
      const seen = document.createElement("span");
      seen.className = "seen";
      seen.textContent = "Tu es déjà passé par ici.";
      card.querySelector(".text").append(seen);
    });

    if (!panel) return;
    panel.querySelector("#memory-text").textContent = ids.length
      ? "Voici les univers où tu es passé. Ils ne l'ont pas oublié."
      : "Pour l'instant, on ne se connaît pas. Visite un univers, puis reviens ici.";
    panel.querySelector("#memory-list").replaceChildren(...ids.map((id) => {
      const item = document.createElement("li");
      const name = document.createElement("span");
      const count = document.createElement("span");
      name.textContent = names[id];
      count.textContent = times(memory[id]);
      item.append(name, count);
      return item;
    }));
    panel.querySelector("#forget").hidden = !ids.length;
  };

  panel?.querySelector("#forget").addEventListener("click", () => {
    try { localStorage.removeItem(KEY); } catch { /* stockage bloqué */ }
    render();
  });
  render();
  // Le bouton « retour » du navigateur peut réafficher une page déjà chargée.
  window.addEventListener("pageshow", (event) => { if (event.persisted) render(); });

  // Survivor Club : horloge et changement de caméra de la vidéosurveillance.
  const feed = document.querySelector(".cctv");
  if (feed) {
    const cams = ["CAM 03 · Couloir B", "CAM 04 · Sortie", "CAM 05 · Porte rouge"];
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const start = Date.now();
    const two = (n) => String(n).padStart(2, "0");
    let cam = 0;

    setInterval(() => {
      const s = 3 * 3600 + 45 * 60 + 24 + Math.floor((Date.now() - start) / 1000);
      feed.querySelector(".clock").textContent =
        `${two(Math.floor(s / 3600) % 24)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`;
    }, 1000);

    setInterval(() => {
      if (calm.matches || document.hidden) return;
      cam = (cam + 1) % cams.length;
      feed.classList.add("cut");
      feed.dataset.cam = cam + 1;
      feed.querySelector(".cam").textContent = cams[cam];
      setTimeout(() => feed.classList.remove("cut"), 220);
    }, 9000);
  }

  // Roadmap : l'année en cours se met en avant toute seule.
  const now = document.querySelector(`[data-year="${new Date().getFullYear()}"]`);
  if (now) {
    now.classList.add("now");
    now.setAttribute("aria-current", "date");
  }
})();

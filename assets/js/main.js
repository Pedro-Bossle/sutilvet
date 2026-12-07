// WhatsApp da clínica (mesmo número do perfil no Google e do Instagram)
const WHATSAPP = "5554981058100";
const MSG = "Olá! Vim pelo site e gostaria de agendar um atendimento na Sutilvet.";

document.documentElement.classList.add("js");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

const waLink = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(MSG)}`;
document.querySelectorAll("[data-wa]").forEach((a) => {
  a.href = waLink;
  a.target = "_blank";
  a.rel = "noopener";
});

// menu mobile
const toggle = document.querySelector(".nav__toggle");
const menu = document.getElementById("menu");
const setMenu = (open) => {
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  menu.hidden = !open;
};
toggle.addEventListener("click", () => setMenu(menu.hidden));
menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));

// título do hero palavra por palavra
document.querySelectorAll(".split").forEach((el) => {
  if (reduce) return;
  const words = el.textContent.trim().split(/\s+/);
  el.setAttribute("aria-label", el.textContent.trim());
  el.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true" style="--i:${i}">${w}</span>`).join(" ");
});

// entradas ao rolar
document.querySelectorAll(".stagger").forEach((ul) =>
  [...ul.children].forEach((li, i) => li.style.setProperty("--i", i))
);
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }),
  { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
);
document.querySelectorAll(".rv, .stagger").forEach((el) => io.observe(el));

// avaliações em loop: duplica a lista para a rolagem contínua
const track = document.querySelector(".marquee__track");
if (track && !reduce) {
  [...track.children].forEach((li) => {
    const c = li.cloneNode(true);
    c.setAttribute("aria-hidden", "true");
    track.appendChild(c);
  });
}

// vídeo do hero: só baixa depois da página carregar e pausa fora da tela
(() => {
  const v = document.querySelector(".hero__video");
  const btn = document.querySelector(".hero__pause");
  if (!v) return;
  const save = navigator.connection && navigator.connection.saveData;
  if (reduce || save) return; // fica só o poster
  let userPaused = false;
  const start = () => {
    v.src = v.dataset.src;
    v.play().catch(() => {});
    btn.hidden = false;
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !userPaused) v.play().catch(() => {});
      else v.pause();
    }).observe(v);
  };
  if (document.readyState === "complete") setTimeout(start, 200);
  else addEventListener("load", () => setTimeout(start, 200));
  btn.addEventListener("click", () => {
    userPaused = !v.paused;
    if (userPaused) v.pause(); else v.play();
    btn.classList.toggle("paused", userPaused);
    btn.setAttribute("aria-label", userPaused ? "Reproduzir vídeo" : "Pausar vídeo");
  });
})();

// mascote do hero com leve parallax
const mascot = document.querySelector(".hero__mascot");
if (mascot && !reduce) {
  let ticking = false;
  addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = scrollY;
      if (y < innerHeight * 1.2) mascot.style.translate = `0 ${y * 0.18}px`;
      ticking = false;
    });
  }, { passive: true });
}

// aberto agora (horário de Brasília)
const agora = (() => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false,
  }).formatToParts(new Date());
  const get = (t) => parts.find((p) => p.type === t).value;
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  const min = (+get("hour") % 24) * 60 + +get("minute");
  const close = day >= 1 && day <= 5 ? 18 * 60 + 30 : day === 6 ? 17 * 60 : 0;
  const open = !!close && min >= 9 * 60 && min < close;
  let next = "";
  if (!open) {
    if (close && min < 9 * 60) next = "abre hoje às 9h";
    else if (day === 6 || day === 0) next = "abre segunda às 9h";
    else next = day === 5 ? "abre sábado às 9h" : "abre amanhã às 9h";
  }
  return { day, open, fecha: day === 6 ? "17h" : "18h30", next };
})();
(() => {
  const el = document.getElementById("status");
  const txt = agora.open ? `Aberto agora · fecha às ${agora.fecha}` : `Fechado agora · ${agora.next}`;
  if (el) {
    el.textContent = agora.open ? txt : `${txt}. Internação segue 24h.`;
    el.classList.toggle("aberto", agora.open);
    el.hidden = false;
  }
  document.querySelectorAll("[data-status]").forEach((h) => {
    h.textContent = agora.open ? `Aberto agora, até as ${agora.fecha}` : `Fechado agora, ${agora.next}`;
    h.classList.toggle("aberto", agora.open);
    h.hidden = false;
  });
  const mini = document.querySelector("[data-status-mini]");
  if (mini) mini.textContent = agora.open ? "online · responde em horário comercial" : `fechado · ${agora.next}`;
  document.querySelectorAll(".horas tr[data-d]").forEach((tr) => {
    if (tr.dataset.d.split(" ").includes(String(agora.day))) tr.classList.add("hoje");
  });
})();

// sinais + montador de mensagem → WhatsApp
(() => {
  const form = document.getElementById("msgForm");
  const bubble = document.getElementById("bubble");
  const send = document.getElementById("sendWa");
  if (!form || !bubble) return;
  const checks = [...document.querySelectorAll('input[name="sinal"]')];
  const hora = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" }).format(new Date());
  bubble.dataset.time = hora;

  const listar = (arr) => arr.length < 2 ? arr.join("") : arr.slice(0, -1).join(", ") + " e " + arr.at(-1);
  const montar = () => {
    const pet = form.pet.value.trim().replace(/\s+/g, " ");
    const tipo = (form.querySelector('input[name="tipo"]:checked') || {}).value;
    const servico = (form.querySelector('input[name="servico"]:checked') || {}).value || "um atendimento";
    const sinais = checks.filter((c) => c.checked).map((c) => c.value);
    let quem = "meu pet";
    if (pet && tipo) quem = `${tipo === "gato" ? "meu gato" : "meu cão"}, ${pet}`;
    else if (pet) quem = pet;
    else if (tipo) quem = tipo === "gato" ? "meu gato" : "meu cão";
    let msg = `Olá, Sutilvet! Gostaria de agendar ${servico} para ${quem}.`;
    if (sinais.length) msg += `\n\nPercebi em casa que ${pet || "ele"} ${listar(sinais)}.`;
    msg += "\n\nQuais horários vocês têm disponíveis?";
    return msg;
  };
  const render = () => {
    const msg = montar();
    bubble.textContent = msg;
    bubble.classList.remove("bump"); void bubble.offsetWidth; bubble.classList.add("bump");
    send.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
  };
  form.addEventListener("input", render);
  form.addEventListener("submit", (e) => e.preventDefault());
  checks.forEach((c) => c.addEventListener("change", render));
  render();
})();

// patinhas até o mapa
const trail = document.querySelector(".trail");
if (trail) {
  new IntersectionObserver(([e], o) => {
    if (e.isIntersecting) { trail.classList.add("in"); o.disconnect(); }
  }, { threshold: 0.6 }).observe(trail.parentElement);
}

// mascote reage ao mouse
(() => {
  const hero = document.querySelector(".hero");
  const m = document.querySelector(".hero__mascot");
  if (!hero || !m || reduce || !matchMedia("(pointer:fine)").matches) return;
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    m.style.transform = `translate(${x * -26}px, ${y * -18}px) rotate(${x * -2}deg)`;
  });
  hero.addEventListener("pointerleave", () => (m.style.transform = ""));
})();

document.getElementById("ano").textContent = new Date().getFullYear();

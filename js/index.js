gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

/* ===== ZONAS (en % de la foto): [centroX, centroY, radioX, radioY] ===== */
const GRUPOS = [
  { t: 1.5, from: { y: -90, scale: 1.08 }, zonas: [[11,77,16,9],[50,92,13,6],[75,92,19,9],[20,56,17,6]] },
  { t: 3.0, from: { scale: 0.9 },          zonas: [[32,90,14,6],[7,67,9,4]] },
  { t: 4.0, from: { x: -60, y: 20 },       zonas: [[14,85,18,5],[6,70,9,3],[58,92,5,8],[91,92,6,9]] },
  { t: 5.3, from: { y: -50, scale: 1.05 }, zonas: [[31,60,9,22],[42,70,8,12],[31,83,7,9],[39,81,4,7],[77,70,10,25],[83,75,6,14],[86,60,8,20],[87,88,7,10]] },
  { t: 6.5, from: { y: -40 },              zonas: [[49,60,11,24],[66,63,8,14]] },
  { t: 7.5, from: { scale: 1.06 },          zonas: [[73,18,22,20],[40,20,18,18]] },
];
const FOTO = "img/mesa.jpg";
/* ======================================================================= */

const scene = document.getElementById("scene");
const mask = (z) => z
  .map(([x,y,rx,ry]) => `radial-gradient(ellipse ${rx}% ${ry}% at ${x}% ${y}%, #000 55%, transparent 100%)`)
  .join(",");

const tl = gsap.timeline({
  defaults: { ease: "power3.out" },
  scrollTrigger: { trigger: ".stage", start: "top top", end: "+=300%",
    pin: true, scrub: 0.5, anticipatePin: 1 },
});

// Inicio: solo se ve el texto de MAJ (sin botones ni nav), todo oscuro
tl.fromTo(".overlay", { opacity: 1 }, { opacity: 0, duration: 8.5, ease: "none" }, 0)
  .from(".base", { scale: 1.12, filter: "brightness(0.08) saturate(0.4)", duration: 9, ease: "none" }, 0)
  .to(".hero", { autoAlpha: 0, y: -40, filter: "blur(10px)", duration: 1 }, 0.2)
  
// La mesa se arma
GRUPOS.forEach((g) => {
  const el = document.createElement("img");
  el.src = FOTO; el.alt = "";
  el.style.maskImage = el.style.webkitMaskImage = mask(g.zonas);
  scene.appendChild(el);
  tl.from(el, { autoAlpha: 0, duration: 0.9, ...g.from }, g.t);
});

const full = document.createElement("img");
full.src = FOTO; full.alt = ""; scene.appendChild(full);
tl.from(full, { autoAlpha: 0, duration: 1.2, ease: "none" }, 8.2);

// Final: página completa con la mesa armada, nav y botones
tl.to(".overlay", { opacity: 0.82, duration: 1.2, ease: "none" }, 9.3)
  .fromTo(".nav", { autoAlpha: 0, y: -50 }, { autoAlpha: 1, y: 0, duration: 1 }, 9.6)
  .to(".hero", { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 1.2 }, 9.6)
  .fromTo(".hero-btns", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1 }, 10.2)
  .to({}, { duration: 1 });

// Los botones del hero arrancan ocultos
gsap.set(".hero-btns", { autoAlpha: 0 });

/* ===== FLECHA "Conócenos" ===== */
const flecha = document.getElementById("flecha");

// La flecha solo se ve arriba de todo
function actualizarFlecha() {
  flecha.classList.toggle("oculta", window.scrollY >= 20);
}

flecha.addEventListener("click", () => {
  // Frena justo donde termina la animación (mesa armada + hero)
  const finHero = tl.scrollTrigger.end;
  gsap.to(window, {
    scrollTo: { y: finHero, autoKill: true },
    duration: 8,
    ease: "none"
  });
});

window.addEventListener("scroll", actualizarFlecha);
window.addEventListener("load", () => { ScrollTrigger.refresh(); actualizarFlecha(); });

/* ===== MENÚ CELULAR ===== */
const burger = document.getElementById("burger");
const menu = document.getElementById("menu");
burger.addEventListener("click", () => menu.classList.toggle("abierto"));
menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => menu.classList.remove("abierto"))); 



/* ===== SECCIÓN NOSOTROS ===== */
gsap.utils.toArray(".container-sobre-nosotros").forEach((bloque, i) => {
  const article = bloque.querySelector("article");
  const titulo  = article.querySelector("h2");
  const parrafos = article.querySelectorAll("p");
  const figure  = bloque.querySelector("figure");
  const img     = bloque.querySelector(".img-nosotros");

  // El primer bloque trae el texto de la izquierda; el segundo, de la derecha
  const dir = i % 2 === 0 ? -1 : 1;

  const tl2 = gsap.timeline({
    defaults: { ease: "power3.out" },
    scrollTrigger: {
      trigger: bloque,
      start: "top 75%",
      toggleActions: "play none none reverse",
    },
  });

  tl2
    // Foto: se descubre de abajo hacia arriba y se asienta
    .fromTo(figure,
      { clipPath: "inset(100% 0% 0% 0%)", autoAlpha: 0 },
      { clipPath: "inset(0% 0% 0% 0%)", autoAlpha: 1, duration: 1.4, ease: "power4.inOut",
        clearProps: "clipPath" }, 0)
    .fromTo(img,
      { scale: 1.35 },
      { scale: 1, duration: 1.8 }, 0)

    // Título: entra desde el costado, con la rayita dorada que se dibuja
    .fromTo(titulo,
      { x: 80 * dir, autoAlpha: 0, filter: "blur(10px)" },
      { x: 0, autoAlpha: 1, filter: "blur(0px)", duration: 1.1 }, 0.2)
    .fromTo(titulo,
      { "--l": 0 },
      { "--l": 1, duration: 1, ease: "power2.out" }, 0.8)

    // Párrafos: uno detrás del otro
    .fromTo(parrafos,
      { y: 40, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, stagger: 0.2, duration: 1 }, 0.5);

  // Parallax: la foto se mueve un poco más lento que el scroll
  gsap.fromTo(img,
    { yPercent: -8 },
    { yPercent: 8, ease: "none",
      scrollTrigger: { trigger: bloque, start: "top bottom", end: "bottom top", scrub: true } });
});


/* ===== SECCIÓN SERVICIOS ===== */

// Encabezado
gsap.from(".servicios-head > *", {
  y: 50, autoAlpha: 0, filter: "blur(12px)", stagger: 0.18, duration: 1.1, ease: "power3.out",
  scrollTrigger: { trigger: ".servicios-head", start: "top 80%", toggleActions: "play none none reverse" },
});

// Cards: aparecen en grupos según cuántas entran en pantalla a la vez
ScrollTrigger.batch(".contenedor-servicios", {
  start: "top 88%",
  onEnter: (cards) => {
    cards.forEach((card, i) => {
      const num  = card.querySelector(".num");
      const h3   = card.querySelector("h3");
      const p    = card.querySelector("p");

      gsap.timeline({ delay: i * 0.15, defaults: { ease: "power3.out" } })
        .fromTo(card,
          { autoAlpha: 0, y: 90, scale: 0.94, clipPath: "inset(14% 8% 14% 8% round 24px)" },
          { autoAlpha: 1, y: 0, scale: 1, clipPath: "inset(0% 0% 0% 0% round 24px)", duration: 1.3,
            clearProps: "clipPath,scale" }, 0)
        .fromTo(card.querySelector("figure"),
          { scale: 1.25 }, { scale: 1, duration: 1.8, clearProps: "transform" }, 0)
        .from(num, { x: -20, autoAlpha: 0, duration: 0.8 }, 0.5)
        .from(h3,  { y: 30, autoAlpha: 0, duration: 0.9 }, 0.55)
        .from(p,   { y: 30, autoAlpha: 0, duration: 0.9 }, 0.7);
    });
  },
});
// Estado inicial: ocultas hasta que les toca (evita parpadeo)
gsap.set(".contenedor-servicios", { autoAlpha: 0 });

// Parallax suave de la foto dentro de cada card
gsap.utils.toArray(".contenedor-servicios").forEach((card) => {
  gsap.fromTo(card.querySelector(".img-servicios"),
    { yPercent: -5 },
    { yPercent: 5, ease: "none",
      scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true } });
});

// Luz blanca que sigue al mouse (solo dispositivos con mouse)
if (window.matchMedia("(hover:hover)").matches) {
  document.querySelectorAll(".contenedor-servicios").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - r.left + "px");
      card.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });
}


//CLIENTES  

/* ===== SECCIÓN CLIENTES ===== */

// 1) Título: palabra por palabra con máscara
const tituloCl = document.querySelector(".titulo-clientes");
tituloCl.innerHTML = tituloCl.textContent
  .trim().split(" ")
  .map((w) => `<span class="w"><span>${w}</span></span>`)
  .join(" ");

gsap.timeline({
  scrollTrigger: { trigger: ".clientes-head", start: "top 80%", toggleActions: "play none none reverse" },
  defaults: { ease: "power3.out" },
})
  .from(".clientes-kicker", { y: 30, autoAlpha: 0, filter: "blur(10px)", duration: 0.9 })
  .from(".titulo-clientes .w > span", { yPercent: 115, rotate: 4, stagger: 0.14, duration: 1.1 }, 0.15)
  .from(".clientes-sub", { y: 30, autoAlpha: 0, filter: "blur(10px)", duration: 1 }, 0.6);

// 2) Fotos: cortina + escalonado
gsap.set(".cl", { autoAlpha: 0 });

ScrollTrigger.batch(".cl", {
  start: "top 90%",
  onEnter: (cards) => {
    cards.forEach((card, i) => {
      gsap.timeline({ delay: i * 0.14, defaults: { ease: "power3.out" } })
        .fromTo(card,
          { autoAlpha: 0, y: 80, clipPath: "inset(100% 0% 0% 0% round 22px)" },
          { autoAlpha: 1, y: 0, clipPath: "inset(0% 0% 0% 0% round 22px)", duration: 1.3,
            ease: "power4.inOut", clearProps: "clipPath" }, 0)
        .from(card.querySelector(".cl-tag"),  { x: -20, autoAlpha: 0, duration: 0.8 }, 0.7)
        .from(card.querySelector(".cl-name"), { y: 24,  autoAlpha: 0, duration: 0.9 }, 0.8);
    });
  },
});

// 3) Parallax de cada foto
gsap.utils.toArray(".cl").forEach((card) => {
  gsap.fromTo(card.querySelector("img"),
    { yPercent: -6 },
    { yPercent: 6, ease: "none",
      scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true } });
});

// 4) Cinta infinita que reacciona a la velocidad del scroll
const track = document.querySelector(".marquee-track");
track.innerHTML += track.innerHTML;                 // duplicamos para el loop sin cortes
const loop = gsap.to(track, { xPercent: -50, ease: "none", duration: 40, repeat: -1 });

let frenoTimer;
ScrollTrigger.create({
  trigger: ".marquee", start: "top bottom", end: "bottom top",
  onUpdate: (self) => {
    const impulso = 1 + Math.min(Math.abs(self.getVelocity()) / 250, 6);
    gsap.killTweensOf(loop);
    loop.timeScale(impulso);
    clearTimeout(frenoTimer);
    frenoTimer = setTimeout(() => gsap.to(loop, { timeScale: 1, duration: 1.2 }), 150);
  },
});

const marquee = document.querySelector(".marquee");
marquee.addEventListener("mouseenter", () => gsap.to(loop, { timeScale: 0.15, duration: 0.6 }));
marquee.addEventListener("mouseleave", () => gsap.to(loop, { timeScale: 1, duration: 0.6 }));

gsap.from(".marquee", {
  autoAlpha: 0, y: 40, duration: 1.1, ease: "power3.out",
  scrollTrigger: { trigger: ".marquee", start: "top 90%", toggleActions: "play none none reverse" },
});

// 5) Cierre
gsap.from(".clientes-cta > *", {
  y: 50, autoAlpha: 0, filter: "blur(12px)", stagger: 0.18, duration: 1.1, ease: "power3.out",
  scrollTrigger: { trigger: ".clientes-cta", start: "top 85%", toggleActions: "play none none reverse" },
});
// Menú en celular
const botonMenu = document.querySelector(".abrir-menu");
const menu = document.getElementById("menu");
const botonLista = menu.querySelector(".abrir-lista");
const verLista = (abierta) => botonLista.setAttribute("aria-expanded", String(abierta));
const listaAbierta = () => botonLista.getAttribute("aria-expanded") === "true";
const cerrarMenu = () => { verLista(false); menu.classList.remove("abierto"); botonMenu.setAttribute("aria-expanded", "false"); };
botonMenu.addEventListener("click", () => {
  const abierto = menu.classList.toggle("abierto");
  botonMenu.setAttribute("aria-expanded", String(abierto));
  verLista(abierto); // en celular los servicios se ven desde que se abre el menú
});
botonLista.addEventListener("click", () => verLista(!listaAbierta()));
document.addEventListener("click", (e) => { if (!menu.classList.contains("abierto") && !e.target.closest(".con-lista")) verLista(false); });
botonLista.parentElement.addEventListener("focusout", (e) => {
  if (!menu.classList.contains("abierto") && e.relatedTarget && !e.relatedTarget.closest(".con-lista")) verLista(false);
});
menu.addEventListener("click", (e) => { if (e.target.closest("a")) cerrarMenu(); });
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (menu.classList.contains("abierto")) { cerrarMenu(); botonMenu.focus(); }
  else if (listaAbierta()) { verLista(false); botonLista.focus(); }
});

// Los videos se cargan solo al tocarlos, para que la página abra rápido
document.querySelectorAll("[data-video]").forEach((enlace) => {
  enlace.addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const titulo = enlace.querySelector(".titulo").lastChild.textContent;
    const caja = document.createElement("div");
    caja.className = "video";
    const marco = document.createElement("iframe");
    marco.className = "cuadro";
    marco.src = `https://www.youtube-nocookie.com/embed/${enlace.dataset.video}?autoplay=1&rel=0`;
    marco.title = titulo;
    marco.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    marco.referrerPolicy = "strict-origin-when-cross-origin";
    marco.allowFullscreen = true;
    const pie = document.createElement("span");
    pie.className = "titulo";
    pie.textContent = titulo;
    caja.append(marco, pie);
    enlace.replaceWith(caja);
    marco.focus();
  });
});

// Fotos reales de la galería (se configuran en datos.js)
document.querySelectorAll("[data-foto]").forEach((figura) => {
  const archivo = FOTOS[figura.dataset.foto];
  if (!archivo) return;
  const foto = new Image();
  foto.loading = "lazy";
  foto.alt = `${figura.querySelector("figcaption").textContent}, imagen de un video de Fotografía y Video GP`;
  foto.src = `img/galeria/${archivo}`;
  figura.querySelector(".hueco").replaceChildren(foto);
});

// Reseñas de Google (se configuran en datos.js)
if (ENLACE_RESENAS) {
  document.getElementById("enlace-resenas").href = ENLACE_RESENAS;
  document.getElementById("opiniones").hidden = false;
}

// Copiar el enlace de WhatsApp
async function copiarTexto(texto) {
  try { return await navigator.clipboard.writeText(texto); } catch { /* usa el método de respaldo */ }
  const campo = document.createElement("textarea");
  campo.value = texto;
  campo.style.cssText = "position:fixed;opacity:0";
  document.body.append(campo);
  campo.select();
  const listo = document.execCommand("copy");
  campo.remove();
  document.getElementById("copiar").focus();
  if (!listo) throw new Error("copiar");
}
document.getElementById("copiar").addEventListener("click", async () => {
  const aviso = document.getElementById("copiado");
  try {
    await copiarTexto("https://wa.me/525566802046");
    aviso.textContent = "Enlace copiado";
  } catch {
    aviso.textContent = "No se pudo copiar. Mantén presionado el enlace para copiarlo.";
  }
  setTimeout(() => { aviso.textContent = ""; }, 4000);
});

// Cinta de calificaciones: se mueve sola, con botón para pausarla
const cinta = document.getElementById("cinta");
const pausa = document.getElementById("pausa");
if (cinta && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const lista = cinta.querySelector("ul");
  [...lista.children].forEach((cuadro) => {
    const copia = cuadro.cloneNode(true);
    copia.querySelector("img").alt = "";
    copia.setAttribute("aria-hidden", "true");
    lista.append(copia);
  });
  cinta.classList.add("moviendo");
  pausa.hidden = false;
  pausa.addEventListener("click", () => {
    pausa.textContent = cinta.classList.toggle("quieta") ? "Reanudar" : "Pausar";
  });
}

// Los enlaces que llevan a una pregunta también la abren
const abrirPregunta = () => {
  const destino = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
  if (destino && destino.matches("details")) destino.open = true;
};
document.querySelectorAll('a[href="#pregunta-sesion"]').forEach((a) => a.addEventListener("click", () => { document.getElementById("pregunta-sesion").open = true; }));
addEventListener("hashchange", abrirPregunta);
abrirPregunta();

// Invitaciones: mensajes de ejemplo. Nada se envía. La lista vive en lista-ejemplo/lista.js
const chat = document.getElementById("chat");
function ponerMensaje(texto, nuevo = false) {
  const globo = document.createElement("p");
  globo.textContent = texto;
  if (nuevo) { chat.querySelector(".nuevo")?.classList.remove("nuevo"); globo.className = "nuevo"; }
  chat.append(globo);
}
[["Familia Ramírez", 4], ["Laura Méndez", 2], ["Familia Ortega", 5], ["Don Ernesto", 1], ["Paty Solís", 0]].forEach(([nombre, n]) => {
  const saludo = nombre.startsWith("Familia") ? `Hola, somos la ${nombre.toLowerCase().replace(/ (.)/, (l) => l.toUpperCase())}. Confirmamos que vamos` : `Hola, soy ${nombre}. ${n ? "Confirmo que voy" : "No puedo ir"}`;
  ponerMensaje(`${saludo} a los XV años de Valeria.${n > 1 ? ` Vamos ${n} personas.` : n ? " Voy solo yo." : ""}`);
});
document.querySelectorAll("[data-panel]").forEach((boton) => boton.addEventListener("click", () => {
  document.querySelectorAll("[data-panel]").forEach((b) => {
    b.setAttribute("aria-pressed", String(b === boton));
    document.getElementById(b.dataset.panel).hidden = b !== boton;
  });
  document.getElementById("abrir-lista").hidden = boton.dataset.panel !== "panel-lista";
}));
addEventListener("message", (e) => {
  if (e.origin !== location.origin || e.source !== document.querySelector(".telefono iframe").contentWindow || e.data?.tipo !== "confirmacion") return;
  Lista.confirmar(e.data.nombre, e.data.cuantos);
  ponerMensaje(e.data.mensaje, true);
});

// Lista de invitados de prueba. Los datos se quedan en el navegador de quien la usa; no se envían a ningún lado.
const Lista = (() => {
  const CLAVE = "gp-lista-ejemplo";
  const INICIO = [["Familia Ramírez", 4, true], ["Laura Méndez", 2, true], ["Familia Ortega", 5], ["Don Ernesto", 1], ["Paty Solís", 0]];
  const nuevaLista = () => INICIO.map(([nombre, personas, llego = false], i) => ({ id: `inicio-${i}`, nombre, personas, llego, papelera: false }));
  const nuevoId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  let invitados = leer(), resaltado = "";
  const cajas = [];

  function leer() {
    try { const datos = JSON.parse(localStorage.getItem(CLAVE)); if (Array.isArray(datos)) return datos; } catch { /* sin memoria: usa la lista inicial */ }
    return nuevaLista();
  }
  function guardar() {
    try { localStorage.setItem(CLAVE, JSON.stringify(invitados)); } catch { /* sigue funcionando, solo que no se recuerda */ }
    cajas.forEach((pintar) => pintar());
  }
  addEventListener("storage", (e) => { if (e.key === CLAVE || e.key === null) { invitados = leer(); cajas.forEach((pintar) => pintar()); } });

  const igual = (texto) => texto.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ");
  // Si la persona ya había contestado, se cambia su respuesta en vez de repetirla
  function confirmar(nombre, personas) {
    let invitado = invitados.find((i) => igual(i.nombre) === igual(nombre));
    if (invitado) {
      Object.assign(invitado, { personas, papelera: false, llego: personas ? invitado.llego : false });
      invitados = [invitado, ...invitados.filter((i) => i !== invitado)];
    } else {
      invitado = { id: nuevoId(), nombre: nombre.trim(), personas, llego: false, papelera: false };
      invitados.unshift(invitado);
    }
    resaltado = invitado.id;
    guardar();
  }

  function crear(etiqueta, atributos = {}, ...hijos) {
    const el = document.createElement(etiqueta);
    Object.entries(atributos).forEach(([k, v]) => {
      if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (k in el && k !== "list") el[k] = v;
      else el.setAttribute(k, v);
    });
    el.append(...hijos);
    return el;
  }
  const boton = (texto, onclick, className = "", aria = "") => crear("button", { type: "button", className, onclick, ...(aria && { "aria-label": aria }) }, texto);
  const cuantas = (n) => n ? `${n} ${n === 1 ? "persona" : "personas"}` : "No puede ir";

  function montar(caja) {
    let vista = "lista", editando = "", borrando = "", aviso = null, ficha = null;
    const enfocar = (selector) => caja.querySelector(selector)?.focus({ preventScroll: true });
    const cambiar = (estado) => { ({ vista = vista, editando = "", borrando = "", aviso = null } = estado); ficha = null; };
    // Si llega una confirmación mientras alguien escribe, se conserva lo escrito
    const fichaAbierta = (invitado) => ficha ||= formulario(invitado);

    function formulario(invitado) {
      const esNuevo = !invitado, id = `f-${invitado?.id || "nuevo"}`;
      const nombre = crear("input", { type: "text", name: "nombre", value: invitado?.nombre || "", maxLength: 40, required: true, autocomplete: "off" });
      const numero = crear("input", { type: "number", name: "personas", value: invitado?.personas || 1, min: 1, max: 30, required: true, inputMode: "numeric" });
      const mas = (n) => () => { numero.value = Math.min(30, Math.max(1, (Number(numero.value) || 1) + n)); };
      const personas = crear("div", { className: "personas", hidden: !!invitado && !invitado.personas },
        crear("label", { htmlFor: `${id}-n` }, "Personas"),
        crear("div", { className: "contador" }, boton("−", mas(-1), "", "Una persona menos"), numero, boton("+", mas(1), "", "Una persona más")));
      numero.id = `${id}-n`;
      const opcion = (valor, texto, checked) => crear("label", {}, crear("input", { type: "radio", name: "va", value: valor, checked, onchange: () => { personas.hidden = valor === "no"; numero.disabled = valor === "no"; } }), texto);
      const va = esNuevo || invitado.personas > 0;
      numero.disabled = !va;
      const cerrar = () => { cambiar({}); pintar(); enfocar(esNuevo ? ".agregar" : `[data-id="${invitado.id}"] .editar`); };
      return crear("form", { className: "ficha", onkeydown: (e) => { if (e.key === "Escape") cerrar(); }, onsubmit: (e) => {
        e.preventDefault();
        const limpio = nombre.value.trim();
        if (!limpio) { nombre.value = ""; nombre.reportValidity(); return; }
        const cuantos = e.target.va.value === "no" ? 0 : Number(numero.value);
        const destino = (invitado && invitados.find((i) => i.id === invitado.id)) || { id: nuevoId(), llego: false, papelera: false };
        Object.assign(destino, { nombre: limpio, personas: cuantos, llego: cuantos ? destino.llego : false });
        if (!invitados.includes(destino)) invitados.unshift(destino);
        resaltado = destino.id;
        cambiar({ aviso: { texto: esNuevo ? `Agregaste a ${limpio}.` : `Guardaste los cambios de ${limpio}.` } });
        guardar();
        enfocar(esNuevo ? ".agregar" : `[data-id="${destino.id}"] .editar`);
      } },
        crear("label", { className: "nombre" }, "Nombre", nombre),
        crear("fieldset", {}, crear("legend", {}, "¿Va a ir?"), opcion("si", "Sí va", va), opcion("no", "No puede", !va)),
        personas,
        crear("div", { className: "acciones" }, crear("button", { type: "submit", className: "fuerte" }, esNuevo ? "Agregar" : "Guardar"), boton("Cancelar", cerrar)));
    }

    function fila(i) {
      const li = crear("li", { className: i.id === resaltado ? "nuevo" : "", "data-id": i.id });
      if (editando === i.id) { li.append(fichaAbierta(i)); return li; }
      li.append(crear("div", { className: "quien" }, crear("strong", {}, i.nombre), crear("span", {}, cuantas(i.personas))));
      if (vista === "papelera") {
        if (borrando === i.id) {
          li.append(crear("div", { className: "acciones" }, crear("span", {}, "¿Eliminar para siempre?"),
            boton("Sí, eliminar", () => { invitados = invitados.filter((x) => x !== i); cambiar({ aviso: { texto: `Eliminaste a ${i.nombre} para siempre.` } }); guardar(); enfocar(".ver-papelera"); }, "fuerte si"),
            boton("No", () => { cambiar({}); pintar(); enfocar(`[data-id="${i.id}"] .borrar`); })));
        } else {
          li.append(crear("div", { className: "acciones" },
            boton("Restablecer", () => { i.papelera = false; resaltado = i.id; cambiar({ aviso: { texto: `${i.nombre} está otra vez en la lista.` } }); guardar(); enfocar(".ver-papelera"); }, "", `Restablecer a ${i.nombre}`),
            boton("Eliminar para siempre", () => { cambiar({ borrando: i.id }); pintar(); enfocar(".si"); }, "borrar", `Eliminar para siempre a ${i.nombre}`)));
        }
        return li;
      }
      if (i.personas) li.append(crear("label", { className: "llego" }, crear("input", { type: "checkbox", checked: i.llego, "aria-label": `Ya llegó ${i.nombre}`, onchange: (e) => { i.llego = e.target.checked; guardar(); enfocar(`[data-id="${i.id}"] .llego input`); } }), "Ya llegó"));
      li.append(crear("div", { className: "acciones" },
        boton("Editar", () => { cambiar({ editando: i.id }); pintar(); enfocar(".ficha input"); }, "editar", `Editar a ${i.nombre}`),
        boton("Eliminar", () => {
          i.papelera = true;
          cambiar({ aviso: { texto: `${i.nombre} está en la papelera.`, deshacer: () => { i.papelera = false; cambiar({}); guardar(); enfocar(`[data-id="${i.id}"] .editar`); } } });
          guardar();
          enfocar(".deshacer");
        }, "", `Eliminar a ${i.nombre}`)));
      return li;
    }

    const cuerpo = crear("div"), estado = crear("p", { className: "aviso-lista", role: "status" });
    caja.classList.add("lista");
    caja.replaceChildren(crear("div", { className: "lista-titulo" }, crear("strong", {}, "XV años de Valeria"), crear("span", {}, "Activa hasta el 21 de marzo")), cuerpo);
    function pintar() {
      const escribiendo = ficha?.contains(document.activeElement) ? document.activeElement : null;
      const activos = invitados.filter((i) => !i.papelera), tirados = invitados.filter((i) => i.papelera);
      const suma = (l) => l.reduce((t, i) => t + i.personas, 0);
      const dato = (titulo, n) => crear("div", {}, crear("dt", {}, titulo), crear("dd", {}, String(n)));
      const pestana = (cual, texto, clase) => boton(texto, () => { cambiar({ vista: cual }); pintar(); enfocar(`.${clase}`); }, clase);
      const pestanas = crear("div", { className: "pestanas" }, pestana("lista", `Invitados (${activos.length})`, "ver-lista"), pestana("papelera", `Papelera (${tirados.length})`, "ver-papelera"));
      pestanas.children[0].setAttribute("aria-pressed", String(vista === "lista"));
      pestanas.children[1].setAttribute("aria-pressed", String(vista === "papelera"));
      const barra = crear("div", { className: "barra-lista" }, pestanas);
      if (vista === "lista" && editando !== "nuevo") barra.append(boton("Agregar invitado", () => { cambiar({ editando: "nuevo" }); pintar(); enfocar(".ficha input"); }, "fuerte agregar"));
      estado.replaceChildren(...(aviso ? [aviso.texto, ...(aviso.deshacer ? [boton("Deshacer", aviso.deshacer, "deshacer")] : [])] : []));
      const filas = (vista === "lista" ? activos : tirados).map(fila);
      cuerpo.replaceChildren(
        crear("dl", {}, dato("Van a ir", suma(activos)), dato("Ya llegaron", suma(activos.filter((i) => i.llego))), dato("No pueden", activos.filter((i) => !i.personas).length)),
        barra, estado,
        ...(editando === "nuevo" ? [fichaAbierta()] : []),
        filas.length ? crear("ul", {}, ...filas) : crear("p", { className: "vacia" }, vista === "lista" ? "Todavía no hay invitados. Agrega el primero." : "La papelera está vacía. Si eliminas a alguien por error, aquí lo recuperas."));
      escribiendo?.focus({ preventScroll: true });
    }
    cajas.push(pintar);
    pintar();
  }
  document.querySelectorAll("[data-lista]").forEach(montar);
  return { confirmar, reiniciar() { invitados = nuevaLista(); resaltado = ""; guardar(); } };
})();

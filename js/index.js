const grilla = document.getElementById("grilla-productos");
const estadoProductos = document.getElementById("estado-productos");
const pistaOfertas = document.getElementById("pista-ofertas");
const estadoOfertas = document.getElementById("estado-ofertas");
const filtros = document.getElementById("filtros");

function crearTarjeta(producto) {
  const tarjeta = document.getElementById("plantilla-producto").content.cloneNode(true);
  tarjeta.querySelector(".foto-producto").append(crearImagenProducto(producto));
  tarjeta.querySelector(".categoria").textContent = producto.categoria + " · " + producto.marca;
  tarjeta.querySelector("h3").textContent = producto.nombre;
  tarjeta.querySelector(".descripcion").textContent = producto.descripcion;
  mostrarPrecio(tarjeta.querySelector(".precios"), producto);

  if (producto.cuotas) {
    const cuotas = tarjeta.querySelector(".cuotas-producto");
    cuotas.textContent = producto.cuotas + " cuotas sin interés";
    cuotas.hidden = false;
  }

  const boton = tarjeta.querySelector("button");
  let aviso;
  boton.addEventListener("click", () => {
    agregarProducto(producto.id);
    boton.querySelector("span").textContent = "Agregado al carrito";
    document.getElementById("aviso-carrito").textContent = producto.nombre + " se agregó al carrito.";
    clearTimeout(aviso);
    aviso = setTimeout(() => {
      boton.querySelector("span").textContent = "Agregar al carrito";
    }, 1800);
  });
  return tarjeta;
}

function mostrarProductos(lista) {
  grilla.replaceChildren(...lista.map(crearTarjeta));
  estadoProductos.hidden = lista.length > 0;
  estadoProductos.textContent = "No hay productos que coincidan con los filtros.";
}

function configurarFiltros(lista) {
  const categoria = document.getElementById("categoria-filtro");
  const marca = document.getElementById("marca-filtro");
  const minimo = document.getElementById("precio-min");
  const maximo = document.getElementById("precio-max");

  for (const select of [categoria, marca]) {
    const campo = select === categoria ? "categoria" : "marca";
    const valores = [...new Set(lista.map(producto => producto[campo]))].sort((a, b) => a.localeCompare(b, "es"));
    for (const valor of valores) select.add(new Option(valor, valor));
  }

  function aplicarFiltros() {
    const desde = minimo.value === "" ? 0 : minimo.valueAsNumber;
    const hasta = maximo.value === "" ? 600000 : maximo.valueAsNumber;
    if (!minimo.validity.valid || !maximo.validity.valid || desde > hasta) {
      grilla.replaceChildren();
      estadoProductos.hidden = false;
      estadoProductos.textContent = "Ingresá un rango válido entre $0 y $600.000.";
      return;
    }

    mostrarProductos(lista.filter(producto =>
      producto.precio >= desde && producto.precio <= hasta &&
      (!categoria.value || producto.categoria === categoria.value) &&
      (!marca.value || producto.marca === marca.value)
    ));
  }

  filtros.addEventListener("input", aplicarFiltros);
  filtros.addEventListener("submit", evento => evento.preventDefault());
  filtros.addEventListener("reset", () => requestAnimationFrame(aplicarFiltros));
  window.addEventListener("pageshow", aplicarFiltros);
  aplicarFiltros();
}

function iniciarCarrusel(carrusel) {
  const tarjetas = [...carrusel.querySelector("[data-pista]").children];
  const anterior = carrusel.querySelector("[data-anterior]");
  const siguiente = carrusel.querySelector("[data-siguiente]");
  const pausa = carrusel.querySelector("[data-pausa]");
  let actual = 0;
  let pausado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let bajoPuntero = false;
  let temporizador;

  function mostrar(indice) {
    actual = (indice + tarjetas.length) % tarjetas.length;
    tarjetas.forEach((tarjeta, posicion) => { tarjeta.hidden = posicion !== actual; });
  }

  function programar() {
    clearTimeout(temporizador);
    if (pausa && !pausado && !bajoPuntero && !document.hidden && !carrusel.contains(document.activeElement)) {
      temporizador = setTimeout(() => {
        mostrar(actual + 1);
        programar();
      }, carrusel.closest("#ofertas") ? 6500 : 8000);
    }
  }

  function actualizarPausa() {
    pausa.textContent = pausado ? "Reanudar" : "Pausar";
    pausa.setAttribute("aria-label", pausa.textContent + " reproducción automática");
  }

  if (tarjetas.length < 2) {
    carrusel.querySelector(".controles").hidden = true;
    if (tarjetas.length) mostrar(0);
    return;
  }

  anterior.addEventListener("click", () => mostrar(actual - 1));
  siguiente.addEventListener("click", () => mostrar(actual + 1));
  mostrar(0);

  if (pausa) {
    pausa.addEventListener("click", () => {
      pausado = !pausado;
      actualizarPausa();
      programar();
    });
    carrusel.addEventListener("mouseenter", () => { bajoPuntero = true; programar(); });
    carrusel.addEventListener("mouseleave", () => { bajoPuntero = false; programar(); });
    carrusel.addEventListener("focusin", programar);
    carrusel.addEventListener("focusout", () => requestAnimationFrame(programar));
    document.addEventListener("visibilitychange", programar);
    actualizarPausa();
    programar();
  }
}

document.querySelectorAll("[data-carrusel]").forEach(carrusel => {
  if (!carrusel.contains(pistaOfertas)) iniciarCarrusel(carrusel);
});

cargarProductos().then(lista => {
  if (filtros) {
    configurarFiltros(lista);
    return;
  }

  const ofertas = lista.filter(producto => producto.precioAnterior > producto.precio);
  pistaOfertas.replaceChildren(...ofertas.map(crearTarjeta));
  estadoOfertas.hidden = ofertas.length > 0;
  estadoOfertas.textContent = "Por el momento no hay ofertas.";
  iniciarCarrusel(pistaOfertas.closest("[data-carrusel]"));
  mostrarProductos(lista.filter(producto => !ofertas.includes(producto)).slice(0, 6));
}).catch(error => {
  console.error(error);
  estadoProductos.hidden = false;
  estadoProductos.textContent = "No pudimos cargar los productos. Volvé a intentar recargando la página.";
  if (estadoOfertas) {
    estadoOfertas.hidden = false;
    estadoOfertas.textContent = "No pudimos cargar las ofertas.";
    iniciarCarrusel(pistaOfertas.closest("[data-carrusel]"));
  }
});

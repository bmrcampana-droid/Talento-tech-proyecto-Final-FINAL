const listaCarrito = document.getElementById("lista-carrito");
const totalCarrito = document.getElementById("total-carrito");
const formulario = document.getElementById("formulario-compra");
const pagar = document.getElementById("pagar");
const nombre = document.getElementById("nombre");
const tarjeta = document.getElementById("tarjeta");
const cuotas = document.getElementById("cuotas");
const marcaTarjeta = document.getElementById("marca-tarjeta");
const estadoCompra = document.getElementById("estado-compra");
const modal = document.getElementById("confirmacion");
const marcas = { visa: "Visa", mastercard: "Mastercard", amex: "American Express" };
const tarjetasDePrueba = {
  visa: "4242424242424242",
  mastercard: "5555555555554444",
  amex: "378282246310005"
};
const ayudaTarjeta = "Visa, Mastercard o American Express";
let tipoTarjeta = "";
let accionConfirmada;

const cleave = typeof Cleave === "function" ? new Cleave(tarjeta, {
  creditCard: true,
  onCreditCardTypeChanged(tipo) {
    tipoTarjeta = tipo;
    marcaTarjeta.textContent = marcas[tipo] || ayudaTarjeta;
  }
}) : null;

if (!cleave) {
  marcaTarjeta.textContent = "No se pudo cargar Cleave.js. Recargá la página con conexión a Internet.";
}

function confirmar(titulo, texto, etiqueta, accion) {
  document.getElementById("titulo-confirmacion").textContent = titulo;
  document.getElementById("texto-confirmacion").textContent = texto;
  document.getElementById("aceptar-confirmacion").textContent = etiqueta;
  accionConfirmada = accion;
  modal.returnValue = "cancelar";
  modal.showModal();
}

modal.addEventListener("close", () => {
  if (modal.returnValue === "aceptar") accionConfirmada();
});

function mostrarCarrito() {
  const carrito = obtenerCarrito();
  listaCarrito.replaceChildren();
  for (const item of carrito) {
    const fila = document.getElementById("plantilla-carrito").content.cloneNode(true);
    fila.querySelector(".item-foto").append(crearImagenProducto(item));
    fila.querySelector(".item-nombre").textContent = item.nombre;
    fila.querySelector(".item-cantidad").textContent = "Cantidad: " + item.cantidad;
    mostrarPrecio(fila.querySelector(".precios"), item, item.cantidad);
    const quitar = fila.querySelector("button");
    quitar.setAttribute("aria-label", "Eliminar " + item.nombre);
    quitar.addEventListener("click", () => {
      confirmar("¿Eliminar producto?", item.nombre + " se quitará del carrito.", "Eliminar", () => {
        eliminarProducto(item.id);
        mostrarCarrito();
        (listaCarrito.querySelector("button, a") || pagar).focus();
      });
    });
    listaCarrito.append(fila);
  }

  if (!carrito.length) {
    listaCarrito.append(document.getElementById("plantilla-vacio").content.cloneNode(true));
  }

  totalCarrito.textContent = formatearPrecio(calcularTotal(carrito));
  pagar.disabled = !carrito.length || !cleave;
}

tarjeta.addEventListener("input", () => tarjeta.setCustomValidity(""));
nombre.addEventListener("input", () => nombre.setCustomValidity(""));

formulario.addEventListener("submit", evento => {
  evento.preventDefault();
  const carrito = obtenerCarrito();
  if (!carrito.length || !cleave) return;

  if (!nombre.value.trim()) {
    nombre.setCustomValidity("Ingresá tu nombre.");
    nombre.reportValidity();
    return;
  }

  if (cleave.getRawValue() !== tarjetasDePrueba[tipoTarjeta]) {
    tarjeta.setCustomValidity("Ingresá un número de prueba de Visa, Mastercard o American Express.");
    tarjeta.reportValidity();
    return;
  }

  const modalidad = cuotas.value === "0" ? "Sin cuotas" : cuotas.value + " cuotas sin interés";
  confirmar("¿Confirmar compra?", formatearPrecio(calcularTotal(carrito)) + " · " + modalidad, "Confirmar compra", () => {
    if (JSON.stringify(carrito) !== JSON.stringify(obtenerCarrito())) {
      estadoCompra.textContent = "El carrito cambió. Revisá los productos y volvé a confirmar.";
      mostrarCarrito();
      return;
    }

    vaciarCarrito();
    formulario.reset();
    cleave.setRawValue("");
    marcaTarjeta.textContent = ayudaTarjeta;
    mostrarCarrito();
    estadoCompra.textContent = "Compra simulada confirmada. Gracias por tu pedido.";
    listaCarrito.querySelector("a").focus();
  });
});

window.addEventListener("pageshow", mostrarCarrito);
window.addEventListener("storage", mostrarCarrito);
mostrarCarrito();

const CLAVE_CARRITO = "agricultura-precision-carrito";

function obtenerCarrito() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_CARRITO));
    return Array.isArray(guardado) ? guardado : [];
  } catch {
    return [];
  }
}

function guardarCarrito(carrito) {
  localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
  actualizarContador();
}

function agregarProducto(id) {
  const producto = productos.find(item => item.id === id);
  if (!producto) return;

  const carrito = obtenerCarrito();
  const item = carrito.find(item => item.id === id);
  if (item) {
    item.cantidad += 1;
  } else {
    const { nombre, precio, precioAnterior, imagen } = producto;
    carrito.push({ id, nombre, precio, precioAnterior, imagen, cantidad: 1 });
  }
  guardarCarrito(carrito);
}

function eliminarProducto(id) {
  guardarCarrito(obtenerCarrito().filter(item => item.id !== id));
}

function vaciarCarrito() {
  guardarCarrito([]);
}

function calcularTotal(carrito = obtenerCarrito()) {
  return carrito.reduce((total, item) => total + item.precio * item.cantidad, 0);
}

function actualizarContador() {
  const cantidad = obtenerCarrito().reduce((total, item) => total + item.cantidad, 0);
  document.getElementById("contador-carrito").textContent = cantidad;
}

function formatearPrecio(numero) {
  return "$" + numero.toLocaleString("es-AR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function crearImagenProducto(producto) {
  const imagen = document.createElement("img");
  imagen.src = producto.imagen;
  imagen.alt = "";
  imagen.loading = "lazy";
  return imagen;
}

function mostrarPrecio(contenedor, producto, cantidad = 1) {
  if (producto.precioAnterior > producto.precio) {
    const anterior = document.createElement("del");
    anterior.textContent = formatearPrecio(producto.precioAnterior * cantidad);
    anterior.setAttribute("aria-label", "Precio anterior: " + anterior.textContent);
    contenedor.append(anterior);
  }

  const precio = document.createElement("strong");
  precio.className = "precio";
  precio.textContent = formatearPrecio(producto.precio * cantidad);
  contenedor.append(precio);
}

window.addEventListener("pageshow", actualizarContador);
window.addEventListener("storage", actualizarContador);
actualizarContador();

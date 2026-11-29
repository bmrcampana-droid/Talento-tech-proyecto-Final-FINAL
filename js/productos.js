const URL_API = "/api/productos";
const URL_CATALOGO = "./catalogo.json";
let productos = [];

async function cargarProductos() {
  const servidorLocal = ["localhost", "127.0.0.1"].includes(window.location.hostname);
  let respuesta = await fetch(servidorLocal ? URL_API : URL_CATALOGO);
  if (servidorLocal && respuesta.status === 404) {
    respuesta = await fetch(URL_CATALOGO);
  }
  if (!respuesta.ok) {
    throw new Error("Error al consultar el catálogo: " + respuesta.status);
  }
  productos = await respuesta.json();
  return productos;
}

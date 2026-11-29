const URL_API = "/api/productos";
let productos = [];

async function cargarProductos() {
  let respuesta = await fetch(URL_API);
  // GitHub Pages sirve el catálogo como archivo estático.
  if (respuesta.status === 404) {
    respuesta = await fetch("./catalogo.json");
  }
  if (!respuesta.ok) {
    throw new Error("Error al consultar el catálogo: " + respuesta.status);
  }
  productos = await respuesta.json();
  return productos;
}

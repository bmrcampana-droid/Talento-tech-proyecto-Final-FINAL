const URL_API = "/api/productos";
let productos = [];

async function cargarProductos() {
  const respuesta = await fetch(URL_API);
  if (!respuesta.ok) {
    throw new Error("Error al consultar el catálogo: " + respuesta.status);
  }
  productos = await respuesta.json();
  return productos;
}

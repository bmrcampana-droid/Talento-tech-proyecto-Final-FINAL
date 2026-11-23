const http = require("node:http");
const { readFile } = require("node:fs/promises");
const path = require("node:path");

const tipos = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp"
};

const puerto = Number(process.env.PORT || 3000);

http.createServer(async (solicitud, respuesta) => {
  if (!["GET", "HEAD"].includes(solicitud.method)) {
    respuesta.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }

  const ruta = solicitud.url.split("?", 1)[0];
  const esCatalogo = ruta === "/api/productos";
  const archivo = ruta === "/" ? "/index.html" : ruta;
  const esPagina = ["/index.html", "/productos.html", "/finalizar.html"].includes(archivo);
  const esRecurso = /^\/(?:css|js|img)\/[a-z0-9_.-]+$/i.test(archivo);
  const tipo = esCatalogo ? "application/json; charset=utf-8" : tipos[path.extname(archivo)];

  if (!(esCatalogo || ((esPagina || esRecurso) && tipo))) {
    respuesta.writeHead(404).end();
    return;
  }

  try {
    const contenido = await readFile(path.join(__dirname, esCatalogo ? "catalogo.json" : archivo.slice(1)));
    respuesta.writeHead(200, { "Content-Type": tipo, "Content-Length": contenido.length });
    respuesta.end(solicitud.method === "HEAD" ? undefined : contenido);
  } catch (error) {
    respuesta.writeHead(error.code === "ENOENT" ? 404 : 500).end();
  }
}).listen(puerto, "127.0.0.1", () => {
  console.log("Agricultura de Precisión en http://127.0.0.1:" + puerto);
});

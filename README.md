# Agricultura de Precisión

Proyecto final de Front End hecho con HTML, CSS y JavaScript.

## Abrir el proyecto

Con Node.js instalado, ejecutá `npm start` o `node server.cjs` en la carpeta del proyecto. Abrí `http://127.0.0.1:3000`. No hace falta instalar paquetes.

El servidor entrega las páginas y la API propia en `GET /api/productos`. El catálogo de ejemplo se edita en `catalogo.json`. El inicio y el catálogo consultan ese endpoint mediante `fetch`. El carrito se guarda en el navegador mediante `localStorage`.

## Publicar en GitHub Pages

Publicá la carpeta que contiene `index.html` y `catalogo.json`. GitHub Pages sirve archivos estáticos. En GitHub Pages, la tienda carga `catalogo.json` desde la misma carpeta que la página. En desarrollo, la tienda consulta la API cuando se abre desde `localhost` o `127.0.0.1`. Si para la entrega el sitio publicado debe consumir una API activa, alojá el servidor Node.js en un servicio que lo ejecute.

## Probar la compra

Usá un nombre de ejemplo, un correo con formato válido y uno de estos números ficticios:

| Tarjeta | Número de prueba |
| --- | --- |
| Visa | 4242 4242 4242 4242 |
| Mastercard | 5555 5555 5555 4444 |
| American Express | 3782 822463 10005 |

Cleave.js reconoce y formatea la tarjeta. La compra se simula en el navegador y los datos del formulario no se envían a ningún servidor.

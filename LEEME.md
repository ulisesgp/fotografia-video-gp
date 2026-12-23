# Página de Fotografía y Video GP

Página gratuita en GitHub Pages: https://ulisesgp.github.io/fotografia-video-gp/

Todo cambio que se suba aquí se ve en la página en unos minutos. Los códigos QR no cambian.

## Cómo cambiar las fotos

1. Abre la carpeta `img/galeria` y sube tu foto con **Add file > Upload files**. Usa nombres sencillos, como `boda.jpg`.
2. Abre `js/datos.js`, toca el lápiz y escribe el nombre entre las comillas: `boda: "boda.jpg",`
3. Presiona **Commit changes**. En unos minutos se ve en la página.

Para quitar una foto, deja las comillas vacías en `js/datos.js` y borra el archivo de `img/galeria`.

Conviene que las fotos pesen menos de 500 KB y tener permiso de la familia.

## Reseñas de Google

Pega tu enlace en `ENLACE_RESENAS`, dentro de `js/datos.js`. La sección de opiniones aparece sola.

## Invitación y lista de ejemplo

`invitacion-ejemplo` y `lista-ejemplo` son muestras. No envían nada, y la lista solo se guarda en el navegador de quien la usa.

## Códigos QR para imprimir

- `img/qr-pagina.png` y `.svg`: abren esta página.
- `img/qr-whatsapp.png` y `.svg`: abren el chat de WhatsApp.

El `.png` sirve para tarjetas y volantes. El `.svg` es para lonas, porque no pierde calidad al agrandarlo. Deja siempre el borde blanco alrededor del código.

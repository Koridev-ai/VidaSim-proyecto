# VidaSim

Simulador de vida sin anuncios. Juego web empaquetado como APK con Capacitor.

## Generar el APK

1. Sube todo el contenido de esta carpeta a un repositorio de GitHub (rama main).
2. Abre la pestaña Actions y espera a que termine "Build APK" (unos 5 a 8 minutos).
3. Entra a la ejecución terminada y descarga `VidaSim-apk` en la sección Artifacts.
4. Descomprime y instala `app-debug.apk` en tu Android.

Puedes volver a lanzarlo cuando quieras desde Actions > Build APK > Run workflow.

## Probar en el navegador

Abre `www/index.html` directamente o sirve la carpeta `www` con cualquier servidor local.

## Estructura

- `www/js/avatar.js` dibuja a todos los personajes (tú, familia, amigos, pareja) como SVG, sin imágenes.
- `www/js/data.js` nombres, trabajos, actividades y eventos de la vida.
- `www/js/game.js` lógica del juego, pantallas y guardado.
- `www/style.css` diseño.

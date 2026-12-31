# Pepe Grillo

App web instalable que agrupa pendientes del trabajo y de la casa, y proyectos especiales con su propia lista para chequear. No tiene pasos de compilación: son archivos estáticos.

- `index.html`: la app completa.
- `libro.js`: guarda los pendientes en el equipo, con `localStorage`, mientras no haya cuenta conectada.
- `config.js`: datos públicos del proyecto de Firebase. Con `null`, la app funciona solo en el equipo.
- `src/nube.js`: lista compartida entre equipos con Firebase. Se compila a `nube.js`:
  `npm i firebase@13.5.1 esbuild && npx esbuild src/nube.js --bundle --minify --format=iife --target=es2020 --define:EMULADOR=false --outfile=nube.js`
- `firestore.rules`: reglas de acceso; se pegan en la consola de Firebase.
- `sw.js`: permite abrirla sin internet. Sube el número de `CACHE` en cada cambio.

Para publicarla: Settings > Pages > Deploy from a branch > `main`, carpeta `/ (root)`.

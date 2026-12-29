# Pepe Grillo

App web instalable que agrupa pendientes del trabajo y de la casa. No tiene pasos de compilación: son archivos estáticos.

- `index.html`: la app completa.
- `libro.js`: guarda los pendientes en el equipo, con `localStorage`. No se sincronizan entre equipos.
- `sw.js`: permite abrirla sin internet. Sube el número de `CACHE` en cada cambio.

Para publicarla: Settings > Pages > Deploy from a branch > `main`, carpeta `/ (root)`.

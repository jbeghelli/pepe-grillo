// Guarda los pendientes en este equipo (localStorage). No salen de aquí.
// Expone la misma forma que Firestore: collection().doc().set/update/delete y onSnapshot.
window.abrirLibro = () => {
  const CLAVE = 'pepe-pendientes';
  const leer = () => JSON.parse(localStorage.getItem(CLAVE) || '{}');
  let datos = leer();
  const oyentes = new Set();
  const avisar = () => {
    const docs = Object.entries(datos).map(([id, d]) => ({ id, data: () => d }));
    oyentes.forEach(f => f({ docs, empty: !docs.length, metadata: { fromCache: false } }));
  };
  const cambiar = async f => {
    const copia = leer(); // otra pestaña pudo escribir
    f(copia);
    localStorage.setItem(CLAVE, JSON.stringify(copia)); // si falla, lanza y no se pierde nada
    datos = copia;
    avisar();
  };
  addEventListener('storage', e => { if (e.key === CLAVE) { datos = leer(); avisar(); } });
  navigator.storage?.persist?.().catch(() => {});
  return {
    collection: () => ({
      doc: (id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8)) => ({
        id,
        set: d => cambiar(c => { c[id] = d; }),
        update: d => cambiar(c => { if (!c[id]) throw new Error('no existe'); c[id] = { ...c[id], ...d }; }),
        delete: () => cambiar(c => { delete c[id]; }),
      }),
      onSnapshot: f => { oyentes.add(f); avisar(); return () => oyentes.delete(f); },
    }),
  };
};

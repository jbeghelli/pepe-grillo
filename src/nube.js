// Lista compartida entre equipos: Firebase Auth (Google) + Firestore.
// Se compila a ../nube.js: ver README.
import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInWithPopup, signOut, GoogleAuthProvider, connectAuthEmulator, signInWithCredential } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, collection, doc, setDoc, updateDoc, deleteDoc, onSnapshot, writeBatch, terminate, clearIndexedDbPersistence, connectFirestoreEmulator } from 'firebase/firestore';

window.abrirNube = (config, { alCambiarUsuario, alFallar }) => {
  const app = initializeApp(config), auth = getAuth(app);
  const fs = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
  if (EMULADOR) { connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); connectFirestoreEmulator(fs, '127.0.0.1', 8080); }
  const ruta = u => collection(fs, 'usuarios', u.uid, 'pendientes');
  // Sin internet, Firestore confirma recién al volver la conexión. No se espera:
  // el cambio ya está guardado en el equipo y se ve al tiro.
  const suelta = p => { p.catch(alFallar); return Promise.resolve(); };
  onAuthStateChanged(auth, alCambiarUsuario);
  return {
    entrar: () => EMULADOR
      ? signInWithCredential(auth, GoogleAuthProvider.credential(JSON.stringify(window.CUENTA_PRUEBA)))
      : signInWithPopup(auth, new GoogleAuthProvider()),
    salir: async () => { await signOut(auth); await terminate(fs); await clearIndexedDbPersistence(fs).catch(() => {}); },
    // Sube los pendientes de este equipo, con su mismo id. Termina cuando el servidor los recibió.
    subir: async (u, datos) => {
      const xs = Object.entries(datos);
      for (let i = 0; i < xs.length; i += 400) {
        const lote = writeBatch(fs);
        xs.slice(i, i + 400).forEach(([id, d]) => lote.set(doc(ruta(u), id), d));
        await lote.commit();
      }
    },
    libro: u => ({
      collection: () => ({
        doc: id => {
          const r = id ? doc(ruta(u), id) : doc(ruta(u));
          return { id: r.id, set: d => suelta(setDoc(r, d)), update: d => suelta(updateDoc(r, d)), delete: () => suelta(deleteDoc(r)) };
        },
        onSnapshot: (f, e) => onSnapshot(ruta(u), { includeMetadataChanges: true }, f, e),
      }),
    }),
  };
};

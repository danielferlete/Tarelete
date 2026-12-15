// Camada de sincronização do pomodoro.
// Dois backends com a mesma interface, que guardam documentos pelo nome:
//  - "<sala>": a sala (assentos, relógio, chat)          → app/pomodoro-<sala>
//  - "u-<uid>": a conta de cada pessoa (personagem, moedas, inventário) → app/pomodoro-u-<uid>
// Firebase: mesmo projeto e login do Tarelete. Local: localStorage + BroadcastChannel
// (teste sem login, só neste navegador; cada aba vale por uma pessoa).

const CONFIG = {
  apiKey: "AIzaSyA5pg9CvkfT56ljwSJ67Ti5C5LVevaGGdo",
  authDomain: "ferelenda.firebaseapp.com",
  projectId: "ferelenda",
  storageBucket: "ferelenda.firebasestorage.app",
  messagingSenderId: "138543993856",
  appId: "1:138543993856:web:d6201b55e9e92e900df4e5"
};
const VERSAO = "10.12.0";
const modulo = n => `https://www.gstatic.com/firebasejs/${VERSAO}/firebase-${n}.js`;

export async function criarBackendFirebase() {
  const [appMod, fs, au] = await Promise.all([
    import(modulo("app")), import(modulo("firestore")), import(modulo("auth"))
  ]);
  const app = appMod.initializeApp(CONFIG);
  const db = fs.getFirestore(app);
  const auth = au.getAuth(app);
  const ref = id => fs.doc(db, "app", "pomodoro-" + id);
  let desvio = 0; // relógio do servidor - relógio local (ms)

  return {
    tipo: "firebase",
    agora: () => Date.now() + desvio,
    aoMudarUsuario(cb) {
      return au.onAuthStateChanged(auth, u =>
        cb(u ? { uid: u.uid, nome: u.displayName || "" } : null));
    },
    entrar: () => au.signInWithPopup(auth, new au.GoogleAuthProvider()),
    sair: () => au.signOut(auth),

    // Acerta o relógio com o servidor, carimbando a conta da pessoa.
    async acertarRelogio(uid) {
      const t0 = Date.now();
      await fs.setDoc(ref("u-" + uid), { ts: fs.serverTimestamp() }, { merge: true });
      const t1 = Date.now();
      const snap = await fs.getDoc(ref("u-" + uid));
      const ts = snap.exists() ? snap.data().ts : null;
      if (ts && ts.toMillis) desvio = ts.toMillis() - (t0 + t1) / 2;
    },

    assinar(id, cb, aoErro) {
      return fs.onSnapshot(ref(id), s => cb(s.exists() ? s.data() : null), aoErro);
    },
    // fn(estadoAtual|null) -> novo estado, ou undefined para não gravar nada.
    transacao(id, fn) {
      return fs.runTransaction(db, async tx => {
        const s = await tx.get(ref(id));
        const novo = fn(s.exists() ? s.data() : null);
        // Ida e volta por JSON: o Firestore recusa campos undefined.
        if (novo !== undefined) tx.set(ref(id), JSON.parse(JSON.stringify(novo)));
        return novo;
      });
    }
  };
}

export function criarBackendLocal() {
  const PREFIXO = "pomo-doc-";
  const ouvintes = new Map();
  const canal = "BroadcastChannel" in self ? new BroadcastChannel("pomodoro-local") : null;
  const ler = id => {
    try { return JSON.parse(localStorage.getItem(PREFIXO + id)); } catch { return null; }
  };
  const emitir = id => {
    const grupo = ouvintes.get(id);
    if (!grupo) return;
    const dados = ler(id);
    grupo.forEach(cb => cb(dados));
  };
  if (canal) canal.onmessage = e => emitir(e.data);
  addEventListener("storage", e => {
    if (e.key && e.key.startsWith(PREFIXO)) emitir(e.key.slice(PREFIXO.length));
  });

  // Uma identidade por aba, para duas abas se comportarem como duas pessoas.
  let uid = sessionStorage.getItem("pomo-uid");
  if (!uid) {
    uid = "local-" + Math.random().toString(36).slice(2, 10);
    sessionStorage.setItem("pomo-uid", uid);
  }

  return {
    tipo: "local",
    agora: () => Date.now(),
    aoMudarUsuario(cb) { queueMicrotask(() => cb({ uid, nome: "" })); return () => {}; },
    async entrar() {},
    async sair() {},
    async acertarRelogio() {},
    assinar(id, cb) {
      if (!ouvintes.has(id)) ouvintes.set(id, new Set());
      ouvintes.get(id).add(cb);
      queueMicrotask(() => cb(ler(id)));
      return () => { const g = ouvintes.get(id); if (g) g.delete(cb); };
    },
    async transacao(id, fn) {
      const novo = fn(ler(id));
      if (novo !== undefined) {
        localStorage.setItem(PREFIXO + id, JSON.stringify(novo));
        emitir(id);
        if (canal) canal.postMessage(id);
      }
      return novo;
    }
  };
}

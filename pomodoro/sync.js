// Camada de sincronização do pomodoro.
// Dois backends com a mesma interface, que guardam documentos pelo nome:
//  - "<sala>": a sala (assentos, relógio, chat)          → app/pomodoro-<sala>
//  - "u-<uid>": a conta de cada pessoa (personagem, moedas, inventário) → app/pomodoro-u-<uid>
// Firebase: mesmo projeto do Tarelete, mas com sessão própria (nome de usuário e senha).
// Local: localStorage + BroadcastChannel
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

// Entrada por nome de usuário e senha. O Firebase Auth só conhece e-mails, então o nome vira o
// e-mail "<nome>@DOMINIO". Com isso é a própria nuvem que garante o nome único: criar uma conta
// com um nome que já existe é recusado pelo servidor. O domínio é reservado (example.com não
// recebe e-mail de ninguém), para que não exista "redefinir senha por e-mail" capaz de tomar a conta.
const DOMINIO = "pomotopia.example.com";
const emailDe = usuario => usuario + "@" + DOMINIO;
const usuarioDe = u => (u.email && u.email.endsWith("@" + DOMINIO) ? u.email.slice(0, -DOMINIO.length - 1) : "");
const modulo = n => `https://www.gstatic.com/firebasejs/${VERSAO}/firebase-${n}.js`;

export async function criarBackendFirebase() {
  const [appMod, fs, au] = await Promise.all([
    import(modulo("app")), import(modulo("firestore")), import(modulo("auth"))
  ]);
  // App com nome próprio: a sessão da Pomotopia não se mistura com o login Google do Tarelete
  // (sem isso, quem estivesse logado lá entraria aqui direto, e sair daqui sairia de lá).
  const app = appMod.initializeApp(CONFIG, "pomotopia");
  const db = fs.getFirestore(app);
  const auth = au.getAuth(app);
  const ref = id => fs.doc(db, "app", "pomodoro-" + id);
  let desvio = 0; // relógio do servidor - relógio local (ms)

  return {
    tipo: "firebase",
    agora: () => Date.now() + desvio,
    aoMudarUsuario(cb) {
      return au.onAuthStateChanged(auth, u =>
        cb(u ? { uid: u.uid, nome: u.displayName || usuarioDe(u), usuario: usuarioDe(u) } : null));
    },
    // usuario já vem validado e em minúsculas (ver app.js).
    entrarComSenha: (usuario, senha) => au.signInWithEmailAndPassword(auth, emailDe(usuario), senha),
    criarConta: (usuario, senha) => au.createUserWithEmailAndPassword(auth, emailDe(usuario), senha),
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

  // "?local=form": em vez de entrar direto, mostra o formulário de usuário e senha, com as contas
  // guardadas só neste navegador (para testar o formulário sem tocar no Firebase).
  const comLogin = new URLSearchParams(location.search).get("local") === "form";
  const CONTAS = "pomo-contas";
  const contas = () => { try { return JSON.parse(localStorage.getItem(CONTAS)) || {}; } catch { return {}; } };
  const falha = codigo => Object.assign(new Error(codigo), { code: codigo });
  const resumo = async (usuario, senha) => {
    const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(usuario + ":" + senha));
    return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, "0")).join("");
  };
  let logado = comLogin ? sessionStorage.getItem("pomo-login") : "";
  let avisar = () => {};
  const usuarioAtual = () => {
    if (!comLogin) return { uid, nome: "", usuario: "" };
    const c = logado && contas()[logado];
    return c ? { uid: c.uid, nome: logado, usuario: logado } : null;
  };
  const definirLogado = usuario => {
    logado = usuario;
    if (usuario) sessionStorage.setItem("pomo-login", usuario); else sessionStorage.removeItem("pomo-login");
    avisar(usuarioAtual());
  };

  return {
    tipo: "local",
    agora: () => Date.now(),
    comLogin,
    aoMudarUsuario(cb) { avisar = cb; queueMicrotask(() => cb(usuarioAtual())); return () => {}; },
    async entrarComSenha(usuario, senha) {
      const c = contas()[usuario];
      if (!c || c.h !== await resumo(usuario, senha)) throw falha("auth/invalid-credential");
      definirLogado(usuario);
    },
    async criarConta(usuario, senha) {
      const todas = contas();
      if (todas[usuario]) throw falha("auth/email-already-in-use");
      if (senha.length < 6) throw falha("auth/weak-password");
      todas[usuario] = { uid: "local-" + Math.random().toString(36).slice(2, 10), h: await resumo(usuario, senha) };
      localStorage.setItem(CONTAS, JSON.stringify(todas));
      definirLogado(usuario);
    },
    async sair() { if (comLogin) definirLogado(""); },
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

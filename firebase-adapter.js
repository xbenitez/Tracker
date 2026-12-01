// Conecta el tablero con Firebase (Firestore, Storage y login con Google).
// Expone la misma interfaz window.claude.use(...) que usa index.html.
(function () {
  "use strict";
  var cfg = window.KLAUNCH_FIREBASE_CONFIG;
  if (!cfg || !cfg.apiKey) {
    document.addEventListener("DOMContentLoaded", function () {
      showGate("Falta configurar Firebase", "Completa el archivo firebase-config.js con los datos de tu proyecto. Mientras tanto el tablero funciona en modo local (solo en este navegador).", null);
      setTimeout(hideGate, 4000);
    });
    return;
  }
  if (typeof firebase === "undefined") {
    showGate("No se pudo cargar Firebase", "Revisa tu conexión a internet y recarga la página.", null);
    return;
  }
  firebase.initializeApp(cfg);
  var auth = firebase.auth();
  var fs = firebase.firestore();
  var st = firebase.storage();
  var MAX = 20 * 1024 * 1024;

  var resolveReady;
  var ready = new Promise(function (r) { resolveReady = r; });

  auth.onAuthStateChanged(function (u) {
    if (u) {
      hideGate();
      fs.collection("users").doc(u.uid).set({ name: u.displayName || u.email || "", email: u.email || "" }, { merge: true })
        .then(function () { resolveReady(u); })
        .catch(function () { showGate("Sin acceso", "Tu cuenta (" + (u.email || "") + ") no tiene permiso para este tablero. Pide al administrador que la agregue.", "Usar otra cuenta", true); });
    } else {
      showGate("Klaunch · Seguimiento", "Inicia sesión con tu cuenta de Google para ver y editar el tablero.", "Entrar con Google");
    }
  });

  function signIn() {
    var p = new firebase.auth.GoogleAuthProvider();
    p.setCustomParameters({ prompt: "select_account" });
    auth.signInWithPopup(p).catch(function (e) {
      if (e && e.code === "auth/popup-blocked") return auth.signInWithRedirect(p);
      setMsg("No se pudo iniciar sesión: " + (e && e.message ? e.message : "inténtalo otra vez."));
    });
  }

  var gate;
  function showGate(title, text, btnText, signOutFirst) {
    if (!document.body) { document.addEventListener("DOMContentLoaded", function () { showGate(title, text, btnText, signOutFirst); }); return; }
    if (!gate) {
      gate = document.createElement("div");
      gate.className = "fb-gate";
      gate.innerHTML = '<div class="fb-card"><h2></h2><p class="fb-text"></p><button class="btn fb-btn"></button><p class="fb-msg"></p></div>';
      document.body.appendChild(gate);
      gate.querySelector(".fb-btn").addEventListener("click", function () {
        if (gate.dataset.signout === "1") auth.signOut().then(signIn); else signIn();
      });
    }
    gate.hidden = false;
    gate.dataset.signout = signOutFirst ? "1" : "";
    gate.querySelector("h2").textContent = title;
    gate.querySelector(".fb-text").textContent = text;
    var b = gate.querySelector(".fb-btn"); b.hidden = !btnText; b.textContent = btnText || "";
    setMsg("");
  }
  function hideGate() { if (gate) gate.hidden = true; }
  function setMsg(t) { if (gate) gate.querySelector(".fb-msg").textContent = t; }

  var cache = {};
  var userNs = {
    id: function () { return ready.then(function (u) { return u.uid; }); },
    me: function () { return ready.then(function (u) { return { id: u.uid, name: u.displayName || u.email || "" }; }); },
    profiles: function (ids) {
      var out = {};
      return Promise.all(ids.map(function (id) {
        if (cache[id]) { out[id] = cache[id]; return null; }
        return fs.collection("users").doc(id).get().then(function (d) {
          out[id] = cache[id] = { id: id, name: (d.exists && d.data().name) || "" };
        }).catch(function () { out[id] = { id: id, name: "" }; });
      })).then(function () { return out; });
    },
    signOut: function () { return auth.signOut().then(function () { location.reload(); }); }
  };

  function rid() {
    var a = new Uint8Array(16); crypto.getRandomValues(a);
    return Array.prototype.map.call(a, function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
  }
  var assets = {
    upload: function (blob, opt) {
      if (blob.size > MAX) return Promise.reject({ code: "too_large", message: "Archivo mayor a 20 MB" });
      var id = rid();
      var type = (opt && opt.type) || blob.type || "application/octet-stream";
      var ref = st.ref("evidencias/" + id);
      return ref.put(blob, { contentType: type }).then(function () { return ref.getDownloadURL(); })
        .then(function (url) { return { id: id, url: url, sizeBytes: blob.size, contentType: type }; })
        .catch(function (e) { throw { code: e && e.code === "storage/unauthorized" ? "unsupported_type" : "upstream_error", message: String(e && e.message) }; });
    },
    delete: function (id) { return st.ref("evidencias/" + id).delete().then(function () { return { deleted: true }; }, function () { return { deleted: false }; }); },
    list: function () { return Promise.resolve({ assets: [], usage: {} }); }
  };

  var downloads = {
    save: function (req) {
      var b = req.data instanceof Blob ? req.data : new Blob([req.data]);
      var a = document.createElement("a");
      a.href = URL.createObjectURL(b); a.download = req.filename;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
      return Promise.resolve({ status: "saved" });
    }
  };

  var ns = { db: fs, user: userNs, assets: assets, downloads: downloads };
  window.claude = { use: function (name) { return ready.then(function () { return ns[name] || null; }); } };
})();

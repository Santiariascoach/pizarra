// Pizarra de tareas: escena 3D, gestos, dibujo, guardado y exportación.
(async () => {
  const $ = (id) => document.getElementById(id), T = THREE, { PI, hypot, sin, cos, atan2, min, max, abs, round } = Math;
  const { CAMPOS } = Cesped, { COLORES, MATERIAL, BALON } = Modelos, G = PI / 180;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const ico = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const I = {
    jug: ico('<circle cx="12" cy="5" r="2.6"/><path d="M7 21v-5l-1-5c0-2 2-3 6-3s6 1 6 3l-1 5v5M12 15v6"/>'), mat: ico('<path d="M10.5 4h3l4 14h-11zM3.5 20.5h17M9 10h6M7.8 14.5h8.4"/>'), bal: ico('<circle cx="12" cy="12" r="9"/><path d="m12 8 3.8 2.8-1.4 4.4H9.6l-1.4-4.4zM12 8V3.2M15.8 10.8l4.6-1.4M14.4 15.2l2.8 4M9.6 15.2l-2.8 4M8.2 10.8 3.6 9.4"/>'),
    fig: ico('<rect x="3" y="3" width="10" height="10" rx="1"/><circle cx="15.5" cy="15.5" r="5.5" stroke-dasharray="3 2.6"/>'), campo: ico('<rect x="2.5" y="5" width="19" height="14" rx="1"/><path d="M12 5v14M2.5 9h3.5v6H2.5M21.5 9H18v6h3.5"/><circle cx="12" cy="12" r="2.6"/>'),
    des: ico('<path d="M8 5 3.5 9.5 8 14M4 9.5h10a6 6 0 0 1 0 12h-3"/>'), reh: ico('<path d="m16 5 4.500 4.500L16 14M20 9.500H10a6 6 0 0 0 0 12h3"/>'), dup: ico('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'), bor: ico('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>'), mas: ico('<path d="M12 5v14M5 12h14"/>'), men: ico('<path d="M5 12h14"/>'),
    c: ico('<path d="M3 12h18"/>'), d: ico('<path d="M3 12h4M10 12h4M17 12h4"/>'), o: ico('<path d="M2 12c2-5 4-5 5 0s3 5 5 0 3-5 5 0 3 5 5 0"/>'), giro: ico('<path d="M20 12a8 8 0 1 1-2.500-5.800M20 3v5h-5"/>'), sel: ico('<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4" /><path d="M11 4h2M11 20h2M4 11v2M20 11v2"/>'),
    flecha: ico('<path d="M4 20 19 5M10 5h9v9"/>'), linea: ico('<path d="M4 20 20 4"/>'), libre: ico('<path d="M3 17c3-9 6-11 8-8s-3 8 0 9 4-9 10-11"/>'), circ: ico('<circle cx="12" cy="12" r="8.500"/>'), rect: ico('<rect x="2.500" y="6.500" width="19" height="11"/>'), cuad: ico('<rect x="4.500" y="4.500" width="15" height="15"/>'), tri: ico('<path d="M12 4 21 19.500H3z"/>'), txt: ico('<path d="M5 6V4.500h14V6M12 4.500v15M9 19.500h6"/>'),
  };
  const POSES = { parado: "De pie", carrera: "Corriendo", conducir: "Conducción", pase: "Pase", disparo: "Disparo", defensa: "Defensa", portero: "Portero", entrenador: "Entrenador", carpeta: "Entrenador con carpeta" };
  const FIGS = { circ: "Círculo", rect: "Rectángulo", cuad: "Cuadrado", tri: "Triángulo" }, LINS = { flecha: "Flecha", linea: "Línea", libre: "Dibujo libre", txt: "Texto" };
  const CATS = ["Técnica", "Rondos", "1 contra 1", "2 contra 1", "Posesión", "Juego de posición", "Transiciones", "Finalización", "Finalización en espacio reducido", "Partido reducido", "Secuencias de pases", "Coordinación", "Duelos", "Físico", "Porteros", "Activación"];
  const nid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);

  // ---------- documento ----------
  const nuevo = (campo = "medio") => ({ v: 1, id: nid(), titulo: "", campo, corte: 1, luz: "dia", vista: { az: 0, el: 52, z: 1, x: 0, y: 0 }, items: [], pasos: [], paso: 0, vel: 2, ficha: {}, ts: 0 });
  function ejemplo() {
    const d = nuevo("medio"), j = (pose, col, x, z, r, ap, txt = "") => d.items.push({ id: nid(), t: "jug", pose, col, x, z, r, ap, txt, s: 1 }), m = (k, x, z, r = 0, col) => d.items.push({ id: nid(), t: "mat", m: k, x, z, r, col: col || MATERIAL[k].col, s: 1 });
    d.titulo = "Ejemplo: 3 contra 2 con finalización"; d.ejemplo = 1;
    j("parado", "rojo", 0, 15, PI, 0); j("parado", "rojo", -19, 6, PI, 1); j("parado", "rojo", 20, 6, PI, 2); j("defensa", "azul", -4, -5, 0.1, 3); j("defensa", "azul", 8, -7, -0.2, 0); j("portero", "fluor", 0, -23.6, 0, 1); j("entrenador", "negro", -28, 14, 1.9, 0);
    d.items.push({ id: nid(), t: "bal", m: "blanco", x: -0.6, z: 13, r: 0, s: 1 }); const [a, b, c, e, f, g, , q] = d.items.map((x) => x.id);
    for (const x of [-12, -6, 6, 12]) m("cono", x, 20); m("conoalto", -24, 12); m("conoalto", 24, 12);
    const l = (ls, col, p, c = null) => d.items.push({ id: nid(), t: "lin", f: "flecha", ls, col, g: 2, p, c });
    l("o", "blanco", [-0.6, 11.4, -0.6, 4.4]); l("d", "blanco", [1.6, 1.6, 16, -10.4]); l("c", "amarillo", [20, 4, 18, -9], [22.5, -3]); l("c", "amarillo", [-19, 4, -7, -15], [-17, -8]);
    const p0 = Object.fromEntries(d.items.filter((x) => x.t !== "lin").map((x) => [x.id, [x.x, x.z, x.r]]));
    const p1 = { ...p0, [a]: [0, 4, PI], [q]: [-0.6, 2, 0], [e]: [-2, -7, 0.1] }, p2 = { ...p1, [c]: [18.5, -9.4, -2.2], [b]: [-7, -15, 1.9], [q]: [16.6, -11, 0], [f]: [11, -10, 0.9], [e]: [-3, -12, 0.2], [g]: [2, -23.4, 0.5] }, p3 = { ...p2, [q]: [-1.8, -27, 0], [a]: [2, -6, PI], [g]: [0.6, -23.6, 0.4] };
    d.pasos = [p0, p1, p2, p3];
    return d;
  }
  let doc = ejemplo(), sel = [], arma = null, hist = [], fut = [], ultimoR = null, cuenta = 0;
  const op = { col: "rojo", matCol: null, dib: { ls: "c", col: "blanco", g: 2, fill: false }, numerar: false, forma: "jug", tab: "jug" };

  // ---------- escena ----------
  const canvas = $("lienzo"), ren = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: false });
  ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; ren.shadowMap.autoUpdate = false; ren.toneMapping = T.ACESFilmicToneMapping;
  const DPR = min(window.devicePixelRatio || 1, 2); ren.setPixelRatio(DPR);
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(24, 105 / 68, 1, 900), sol = new T.DirectionalLight("#fff3dc", 3.4), cielo = new T.HemisphereLight("#cfe3ff", "#4d6a2c", 1.15);
  sol.castShadow = true; sol.shadow.mapSize.set(4096, 4096); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.03; sol.shadow.radius = 2.2; sc.add(sol, sol.target, cielo);
  { // cielo sencillo para los reflejos
    const e = new T.Scene(), c = Cesped.lienzo(64, 128), g = c.getContext("2d"), gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, "#8fb6e8"); gr.addColorStop(0.48, "#f2f5f7"); gr.addColorStop(0.52, "#5b7438"); gr.addColorStop(1, "#37491f"); g.fillStyle = gr; g.fillRect(0, 0, 64, 128); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    e.add(new T.Mesh(new T.SphereGeometry(50, 32, 16), new T.MeshBasicMaterial({ map: t, side: T.BackSide }))); const s = new T.Mesh(new T.SphereGeometry(5, 16, 8), new T.MeshBasicMaterial({ color: new T.Color(14, 13, 11) })); s.position.set(-18, 34, 16); e.add(s);
    const p = new T.PMREMGenerator(ren); sc.environment = p.fromScene(e, 0.03).texture; p.dispose();
  }
  const cesped = Cesped.crear(ren); sc.add(cesped.malla); const capaF = new T.Group(), capaO = new T.Group(), capaP = new T.Group(), anillos = new T.Group(); sc.add(capaF, capaP, capaO, anillos);
  const LUCES = { dia: ["#fff3dc", 3.4, [-0.5, 1, 0.55], 1.15, 1], tarde: ["#ffc98a", 3.5, [-1, 0.62, 0.35], 0.95, 0.98], nublado: ["#eef3fa", 1.5, [-0.3, 1, 0.3], 2.3, 1] };
  const campo = () => CAMPOS[doc.campo], ESC = () => campo().esc, escPor = () => 1 + (ESC() - 1) * 0.45;
  const manchaT = (() => { const c = Cesped.lienzo(64, 64), g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, "rgba(0,0,0,.62)"); r.addColorStop(0.5, "rgba(0,0,0,.26)"); r.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  const manchaM = new T.MeshBasicMaterial({ map: manchaT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }), manchaG = new T.PlaneGeometry(1, 1).rotateX(-PI / 2);

  let W = 10, H = 10, F = { x: 0, y: 0, w: 10, h: 10 }, pend = false, dist0 = 60; const tgt0 = new T.Vector3();
  const pinta = () => { if (!pend) { pend = true; requestAnimationFrame(() => { pend = false; dibuja(); }); } };
  const sombras = () => { ren.shadowMap.needsUpdate = true; pinta(); };
  function tam() {
    const r = $("escena").getBoundingClientRect(); if (r.width < 2 || r.height < 2) return; W = r.width; H = r.height; ren.setSize(W, H, false);
    const m = 10, aw = W - m * 2, ah = H - m * 2, w = min(aw, (ah * 105) / 68), h = (w * 68) / 105; F = { x: (W - w) / 2, y: (H - h) / 2, w, h }; Object.assign($("marco").style, { left: F.x + "px", top: F.y + "px", width: w + "px", height: h + "px" });
    cam.setViewOffset(F.w, F.h, -F.x, -F.y, W, H); encaja(); pinta();
  }
  const dirCam = (v) => { const e = min(v.el, 89.500) * G, a = v.az * G; return new T.Vector3(sin(a) * cos(e), sin(e), cos(a) * cos(e)); };
  function encaja() { // distancia y centro para que la zona llene el marco
    const c = campo(), v = doc.vista, d = dirCam(v), hw = c.w / 2 + c.m, hh = c.h / 2 + c.m, t = new T.Vector3(); let D = 80; const off = cam.view.enabled; cam.view.enabled = false; cam.updateProjectionMatrix();
    for (let i = 0; i < 14; i++) {
      cam.position.copy(t).addScaledVector(d, D); cam.up.set(0, 1, 0); cam.lookAt(t); cam.updateMatrixWorld(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const p = new T.Vector3(sx * hw, 0, sz * hh).project(cam); x0 = min(x0, p.x); x1 = max(x1, p.x); y0 = min(y0, p.y); y1 = max(y1, p.y); }
      const k = max((x1 - x0) / 2, (y1 - y0) / 2), a = v.az * G, r = new T.Vector3(cos(a), 0, -sin(a)), f = new T.Vector3(-sin(a), 0, -cos(a)), al = D * Math.tan(cam.fov * G / 2);
      t.addScaledVector(r, ((x0 + x1) / 2) * al * cam.aspect * 0.9).addScaledVector(f, ((y0 + y1) / 2) * al * 0.9 / max(0.4, sin(v.el * G))); D *= 1 + (k - 1) * 0.9;
    }
    tgt0.copy(t); dist0 = D; cam.view.enabled = off; camara();
  }
  function camara() { const v = doc.vista, t = new T.Vector3(tgt0.x + v.x, 0, tgt0.z + v.y), D = dist0 / v.z; cam.near = max(0.5, D * 0.05); cam.far = D * 6 + 300; cam.position.copy(t).addScaledVector(dirCam(v), D); cam.up.set(0, 1, 0); cam.lookAt(t); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); pinta(); }
  function ponCampo() {
    const c = campo(); cesped.pon(doc.campo, doc.corte); capaP.clear();
    for (const [x, z, g, t] of c.porterias || []) { const p = t === "f11" ? Modelos.porteria(7.32, 2.44, 1, 2, 0.06, "#f6f6f3", 0.12, "#f4f4f0") : Modelos.porteria(6, 2, 0.8, 1.6, 0.05, "#f6f6f3", 0.12, "#f4f4f0"); p.position.set(x, 0, z); p.rotation.y = g * G; p.scale.setScalar(escPor()); capaP.add(p); }
    const [cs, i, d, h, ex] = LUCES[doc.luz], R = hypot(c.w, c.h) / 2 + 8, s = sol.shadow.camera; sol.color.set(cs); sol.intensity = i; cielo.intensity = h; ren.toneMappingExposure = ex; sol.position.set(...d).normalize().multiplyScalar(140); s.left = s.bottom = -R; s.right = s.top = R; s.near = 10; s.far = 300; s.updateProjectionMatrix(); sol.shadow.radius = doc.luz === "nublado" ? 6 : 2.2;
    encaja(); sombras();
  }
  function dibuja() { ren.render(sc, cam); colocaAsas(); }

  // ---------- de datos a 3D ----------
  const nodos = new Map(), escala = (it) => (it.s || 1) * (it.t === "mat" && /^porteria/.test(it.m) ? escPor() : it.m === "escalera" ? 1 + (ESC() - 1) * 0.5 : ESC() * (it.t === "bal" ? 1 + (ESC() - 1) * 0.18 : /^(cono|plato|aro|valla)$/.test(it.m) ? 1.25 + (ESC() - 1) * 0.25 : 1));
  const grosor = (it) => [0, 0.085, 0.14, 0.23][it.g || 2] * (0.45 + ESC() * 0.55);
  function etiqueta(txt, col, grande) {
    const c = document.createElement("canvas"), g = c.getContext("2d"), f = '800 64px Outfit, Manrope, sans-serif'; g.font = f; const w = Math.ceil(g.measureText(txt).width) + (grande ? 24 : 44), h = 88; c.width = w; c.height = h; g.font = f; g.textAlign = "center"; g.textBaseline = "middle";
    if (grande) { g.lineWidth = 10; g.lineJoin = "round"; g.strokeStyle = col === "negro" ? "#ffffffcc" : "#101408cc"; g.strokeText(txt, w / 2, h / 2 + 3); g.fillStyle = COLORES[col] || "#fff"; } else { g.fillStyle = "#14130fe0"; g.beginPath(); g.roundRect(2, 4, w - 4, h - 8, 26); g.fill(); g.fillStyle = "#fff"; }
    g.fillText(txt, w / 2, h / 2 + 4); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false })); s.renderOrder = 20; s.scale.set(w / h, 1, 1); return s;
  }
  function camino(it) { // puntos [x,z] de una figura o línea
    if (it.t === "fig") {
      const P = [], c = cos(it.r || 0), s = sin(it.r || 0), a = it.w / 2, b = it.h / 2, q = (x, z) => P.push([it.x + x * c + z * s, it.z - x * s + z * c]);
      if (it.f === "circ") for (let i = 0; i < 96; i++) q(cos((i / 96) * PI * 2) * a, sin((i / 96) * PI * 2) * b); else if (it.f === "tri") { q(0, -b); q(a, b); q(-a, b); } else { q(-a, -b); q(a, -b); q(a, b); q(-a, b); } return P;
    }
    if (it.f === "libre") { const P = []; for (let i = 0; i < it.p.length; i += 2) P.push([it.p[i], it.p[i + 1]]); return suave(P); }
    const [x, z, X, Z] = it.p; if (!it.c) return [[x, z], [X, Z]]; const P = [], [cx, cz] = it.c, kx = 2 * cx - (x + X) / 2, kz = 2 * cz - (z + Z) / 2; for (let i = 0; i <= 40; i++) { const t = i / 40, u = 1 - t; P.push([u * u * x + 2 * u * t * kx + t * t * X, u * u * z + 2 * u * t * kz + t * t * Z]); } return P;
  }
  const suave = (P) => { for (let k = 0; k < 2 && P.length > 2; k++) { const Q = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; Q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } Q.push(P[P.length - 1]); P = Q; } return P; };
  const largo = (P) => { let l = 0; for (let i = 1; i < P.length; i++) l += hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return l; };
  function trozo(P, a, b) { const R = []; let l = 0; for (let i = 1; i < P.length; i++) { const p = P[i - 1], q = P[i], d = hypot(q[0] - p[0], q[1] - p[1]) || 1e-6, f = (t) => [p[0] + ((q[0] - p[0]) * (t - l)) / d, p[1] + ((q[1] - p[1]) * (t - l)) / d]; if (l + d >= a && l <= b) { if (!R.length) R.push(f(max(a, l))); if (b <= l + d) { R.push(f(b)); return R; } R.push(q); } l += d; } return R; }
  function cinta(P, w, cerrada, pos) {
    P = P.filter((p, i) => !i || hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) > 1e-4); const n = P.length; if (n < 2) return; const L = [];
    for (let i = 0; i < n; i++) { const a = cerrada ? P[(i - 1 + n) % n] : P[max(0, i - 1)], b = P[i], c = cerrada ? P[(i + 1) % n] : P[min(n - 1, i + 1)]; let d1 = [b[0] - a[0], b[1] - a[1]], d2 = [c[0] - b[0], c[1] - b[1]], l1 = hypot(...d1), l2 = hypot(...d2); if (l1 < 1e-6) { d1 = d2; l1 = l2; } if (l2 < 1e-6) { d2 = d1; l2 = l1; } const m1 = [-d1[1] / l1, d1[0] / l1], m2 = [-d2[1] / l2, d2[0] / l2]; let mx = m1[0] + m2[0], mz = m1[1] + m2[1]; const ml = hypot(mx, mz) || 1; mx /= ml; mz /= ml; const k = w / 2 / max(0.5, mx * m1[0] + mz * m1[1]); L.push([b[0] + mx * k, b[1] + mz * k, b[0] - mx * k, b[1] - mz * k]); }
    for (let i = 0; i < (cerrada ? n : n - 1); i++) { const a = L[i], b = L[(i + 1) % n]; pos.push(a[0], 0, a[1], b[0], 0, b[1], a[2], 0, a[3], a[2], 0, a[3], b[0], 0, b[1], b[2], 0, b[3]); }
  }
  function trazo(it) {
    let P = camino(it); const cer = it.t === "fig", w = grosor(it), pos = [], g = new T.Group(), col = new T.Color(COLORES[it.col] || it.col);
    if (!cer && it.f === "flecha" && largo(P) > 0.05) { const L = largo(P), h = min(w * 5.500, L * 0.7), fin = P[P.length - 1], b = trozo(P, 0, L - h), e = b[b.length - 1] || P[0], dx = fin[0] - e[0], dz = fin[1] - e[1], d = hypot(dx, dz) || 1, nx = (-dz / d) * h * 0.46, nz = (dx / d) * h * 0.46; pos.push(fin[0], 0, fin[1], e[0] + nx, 0, e[1] + nz, e[0] - nx, 0, e[1] - nz); P = trozo(P, 0, L - h * 0.96); }
    if (it.ls === "o" && !cer) { const L = largo(P), A = w * 2.1, paso = w * 9, Q = [], n = max(8, round((L / paso) * 14)), m = max(1, round(L / paso)); for (let i = 0; i <= n; i++) { const s = (i / n) * L, a = trozo(P, max(0, s - 0.05), min(L, s + 0.05)); if (a.length < 2) continue; const p = a[0], q = a[a.length - 1], d = hypot(q[0] - p[0], q[1] - p[1]) || 1, o = sin((i / n) * m * PI * 2) * A * min(1, i / 5, (n - i) / 5), mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2; Q.push([mx - ((q[1] - p[1]) / d) * o, mz + ((q[0] - p[0]) / d) * o]); } cinta(Q, w, false, pos); }
    else if (it.ls === "d") { const Q = cer ? [...P, P[0]] : P, L = largo(Q), n = max(2, round(L / (w * 8.500))), u = L / (cer ? n : n - 0.38); for (let i = 0; i < n; i++) cinta(trozo(Q, i * u, min(L, i * u + u * 0.62)), w, false, pos); } else cinta(P, w, cer, pos);
    const mk = (p, o, y, ro) => { for (let i = 0; i < p.length; i += 9) if ((p[i + 5] - p[i + 2]) * (p[i + 6] - p[i]) - (p[i + 3] - p[i]) * (p[i + 8] - p[i + 2]) < 0) for (const k of [0, 2]) [p[i + 3 + k], p[i + 6 + k]] = [p[i + 6 + k], p[i + 3 + k]]; const ge = new T.BufferGeometry(); ge.setAttribute("position", new T.Float32BufferAttribute(p, 3)); const nn = new Float32Array(p.length); for (let i = 1; i < nn.length; i += 3) nn[i] = 1; ge.setAttribute("normal", new T.BufferAttribute(nn, 3)); const m = new T.Mesh(ge, new T.MeshLambertMaterial({ color: col, emissive: col, emissiveIntensity: 0.2, transparent: true, opacity: o, side: T.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.position.y = y; m.renderOrder = ro; m.receiveShadow = true; return m; };
    if (cer && it.fill) { const t = T.ShapeUtils.triangulateShape(P.map((p) => new T.Vector2(...p)), []), f = []; for (const tr of t) for (const i of tr) f.push(P[i][0], 0, P[i][1]); g.add(mk(f, 0.26, 0.012, 1)); }
    if (pos.length) g.add(mk(pos, 0.95, 0.018, 2)); return g;
  }
  const libera = (n) => n.traverse((o) => { if (o.userData.propio || (o.isMesh && o.parent?.userData.trazo)) { o.geometry.dispose(); o.material.dispose(); } if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); } });
  function monta(it) {
    const v = nodos.get(it.id); if (v) { libera(v); v.removeFromParent(); } let n;
    if (it.t === "fig" || it.t === "lin") { n = trazo(it); n.userData.trazo = 1; capaF.add(n); }
    else if (it.t === "txt") { n = new T.Group(); const s = etiqueta(it.txt || "Texto", it.col, 1), k = 1.35 * ESC() * (it.s || 1); s.scale.multiplyScalar(k); n.add(s); n.position.set(it.x, 0.1, it.z); capaO.add(n); }
    else {
      n = new T.Group(); const m = Modelos.crear(it), s = escala(it); m.scale.setScalar(s); m.rotation.y = it.r || 0; n.add(m); n.position.set(it.x, 0, it.z); const caja = MATERIAL[it.m]?.caja;
      if (!caja && it.m !== "aro") { const b = new T.Mesh(manchaG, manchaM), d = Modelos.radio(it) * s * (Modelos.esFicha(it) ? 2.5 : it.t === "jug" ? 1.9 : 2.5); b.scale.set(d, 1, d); b.position.y = 0.015; b.renderOrder = 3; n.add(b); }
      if (it.txt && !Modelos.enFicha(it)) { const e = etiqueta(it.txt); e.scale.multiplyScalar(0.48 * ESC()); e.position.y = (Modelos.alto(it) + 0.34) * s; n.add(e); } capaO.add(n);
    }
    n.userData.id = it.id; nodos.set(it.id, n); return n;
  }
  function montaTodo() { for (const n of nodos.values()) { libera(n); n.removeFromParent(); } nodos.clear(); doc.items.forEach(monta); ponCampo(); }
  const halla = (id) => doc.items.find((i) => i.id === id), elegidos = () => sel.map(halla).filter(Boolean);
  function rehaz(it) { monta(it); sombras(); }
  function mueve(it) { const n = nodos.get(it.id); if (it.t === "fig" || it.t === "lin") monta(it); else n.position.set(it.x, it.t === "txt" ? 0.1 : 0, it.z); sombras(); }

  // ---------- historial y guardado ----------
  const foto = () => JSON.stringify({ campo: doc.campo, corte: doc.corte, luz: doc.luz, items: doc.items, pasos: doc.pasos, paso: doc.paso }); let base = foto();
  function hecho() { if (graba) return; sincroniza(); const f = foto(); if (f === base) return; hist.push(base); if (hist.length > 80) hist.shift(); fut = []; base = f; tocado(); botones(); }
  function aplica(f) { const a = doc.campo; Object.assign(doc, JSON.parse(f)); base = f; sel = sel.filter(halla); if (a !== doc.campo) Object.assign(doc.vista, { z: 1, x: 0, y: 0 }); montaTodo(); seleccion(); cajon(); tocado(); botones(); tiempo(); }
  const deshacer = () => hist.length && !para() && (fut.push(base), aplica(hist.pop())), rehacer = () => fut.length && !para() && (hist.push(base), aplica(fut.pop()));
  const botones = () => { $("deshacer").disabled = !hist.length; $("rehacer").disabled = !fut.length; };
  const LS = { lee: (k) => { try { return JSON.parse(localStorage.getItem("pizarra." + k)); } catch { return null; } }, pon: (k, v) => { try { localStorage.setItem("pizarra." + k, JSON.stringify(v)); return true; } catch { return false; } }, quita: (k) => { try { localStorage.removeItem("pizarra." + k); } catch {} } };
  let nube = null, tempo = 0, guardando = Promise.resolve();
  const indice = () => LS.lee("indice") || [];
  function tocado() { doc.ts = Date.now(); delete doc.ejemplo; $("estado").textContent = "Guardando…"; clearTimeout(tempo); tempo = setTimeout(guarda, 1200); LS.pon("actual", doc); }
  function guarda() { // cada tarea se guarda sola; en este aparato y, si se puede, en la cuenta
    clearTimeout(tempo); if (doc.ejemplo || (!doc.items.length && !doc.titulo && !doc.ficha.objetivo)) { $("estado").textContent = ""; return guardando; }
    const d = JSON.parse(JSON.stringify(doc)); d.mini = imagen(300, 0.72); const local = LS.pon("t." + d.id, d) && LS.pon("indice", [d.id, ...indice().filter((i) => i !== d.id)]);
    guardando = guardando.then(async () => { let ok = local; if (nube) try { await nube.doc(d.id).set({ ts: d.ts, titulo: d.titulo, json: JSON.stringify(d) }); ok = true; d.sub = d.ts; LS.pon("t." + d.id, d); } catch { ok = local; } if (doc.id === d.id && doc.ts === d.ts) $("estado").textContent = ok ? "Guardado" : "Sin guardar"; }); return guardando;
  }
  async function lista() { const m = new Map(); for (const i of indice()) { const d = LS.lee("t." + i); if (d) m.set(i, d); }
    if (nube) try { const s = await nube.get(), hay = new Set(); for (const x of s.docs) { const r = x.data(); hay.add(x.id); if (!m.has(x.id) || m.get(x.id).ts < r.ts) m.set(x.id, JSON.parse(r.json)); } if (!s.metadata?.fromCache) for (const [i, d] of [...m]) if (!hay.has(i)) { if (d.sub) { m.delete(i); olvida(i); } else { const c = { ...d }; nube.doc(i).set({ ts: d.ts, titulo: d.titulo, json: JSON.stringify(c) }).then(() => { const q = LS.lee("t." + i); if (q) LS.pon("t." + i, { ...q, sub: q.ts }); }).catch(() => {}); } } } catch {}
    return [...m.values()].sort((a, b) => b.ts - a.ts); }
  const olvida = (i) => { LS.quita("t." + i); LS.pon("indice", indice().filter((x) => x !== i)); };
  async function borraTarea(i) { olvida(i); if (nube) await nube.doc(i).delete(); }
  function abre(d) { para(); d = JSON.parse(JSON.stringify(d)); delete d.mini; delete d.sub; doc = { ...nuevo(), ...d, vista: { ...nuevo().vista, ...d.vista }, ficha: d.ficha || {} }; if (!CAMPOS[doc.campo]) doc.campo = "medio"; sel = []; desarma(); hist = []; fut = []; base = foto(); $("titulo").value = doc.titulo; $("estado").textContent = ""; montaTodo(); seleccion(); cajon(); vistas(); botones(); tiempo(); if (!doc.ejemplo) LS.pon("actual", doc); }

  // ---------- imagen ----------
  function imagen(w, q, tipo = "image/jpeg") {
    const h = round((w * 68) / 105), vis = anillos.visible; anillos.visible = false; ren.setPixelRatio(1); ren.setSize(w, h, false); cam.clearViewOffset(); cam.updateProjectionMatrix(); ren.render(sc, cam); const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(canvas, 0, 0); anillos.visible = vis; ren.setPixelRatio(DPR); ren.setSize(W, H, false); cam.setViewOffset(F.w, F.h, -F.x, -F.y, W, H); camara(); dibuja(); return tipo ? c.toDataURL(tipo, q) : c;
  }

  // ---------- selección ----------
  const anG = new T.RingGeometry(0.86, 1, 56).rotateX(-PI / 2), anM = new T.MeshBasicMaterial({ color: "#f3b73c", transparent: true, opacity: 0.95, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8 });
  const solido = (it) => it.t === "jug" || it.t === "mat" || it.t === "bal", radio = (it) => Modelos.radio(it) * escala(it);
  function aros() { anillos.clear(); if (graba) return; for (const it of elegidos()) if (solido(it)) { const a = new T.Mesh(anG, anM), r = max(radio(it) * 1.25, 0.4 * ESC()); a.scale.set(r, 1, r); a.position.set(it.x, 0.03, it.z); a.renderOrder = 4; anillos.add(a); } else if (it.t !== "txt" && sel.length > 1) { const P = camino(it), q = P[P.length >> 1], a = new T.Mesh(anG, anM); a.scale.setScalar(0.5 * ESC()); a.position.set(q[0], 0.03, q[1]); anillos.add(a); } pinta(); }
  const aPix = (x, z, y = 0) => { const v = new T.Vector3(x, y, z).project(cam); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H]; };
  const ray = new T.Raycaster(), suelo = new T.Plane(new T.Vector3(0, 1, 0), 0);
  function aSuelo(px, py) { ray.setFromCamera(new T.Vector2((px / W) * 2 - 1, 1 - (py / H) * 2), cam); const p = new T.Vector3(); return ray.ray.intersectPlane(suelo, p) ? [p.x, p.z] : null; }
  const dSeg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t); };
  const dentroDe = (p, P) => { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > p[1] !== P[j][1] > p[1] && p[0] < ((P[j][0] - P[i][0]) * (p[1] - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) d = !d; return d; };
  function toca(px, py) {
    const g = aSuelo(px, py); let m = null, md = 1e9;
    for (const it of doc.items) { let d = 1e9;
      if (solido(it)) { const s = escala(it), caja = MATERIAL[it.m]?.caja, a = aPix(it.x, it.z), b = aPix(it.x, it.z, Modelos.alto(it) * s);
        if (caja && g) { const dx = g[0] - it.x, dz = g[1] - it.z, c = cos(it.r || 0), q = sin(it.r || 0), lx = dx * c - dz * q, lz = dx * q + dz * c; if (abs(lx) < (caja[0] * s) / 2 + 0.3 && abs(lz) < caja[1] * s * 0.6 + 0.3) d = 6; const e = [-1, 1].map((k) => aPix(it.x + (k * c * caja[0] * s) / 2, it.z - (k * q * caja[0] * s) / 2, Modelos.alto(it) * s)); if (it.m !== "escalera") d = min(d, dSeg([px, py], ...e) - 2); }
        else { const r = aPix(it.x + radio(it) * cos(doc.vista.az * G), it.z - radio(it) * sin(doc.vista.az * G)), R = hypot(r[0] - a[0], r[1] - a[1]) * 0.7; d = max(0, dSeg([px, py], a, b) - R); if (it.m === "aro" && g) d = hypot(g[0] - it.x, g[1] - it.z) < 0.33 * s ? 9 : d; }
        if (d > 15) continue; d -= 14;
      } else if (it.t === "txt") { const a = aPix(it.x, it.z), n = nodos.get(it.id).children[0], k = (F.h / (2 * Math.tan(12 * G))) / cam.position.distanceTo(n.parent.position); if (abs(px - a[0]) < max(22, (n.scale.x * k) / 2) && abs(py - a[1]) < max(20, (n.scale.y * k) / 2)) d = -12; else continue; }
      else { const P = camino(it), Q = P.map((p) => aPix(...p)); if (it.t === "fig") Q.push(Q[0]); for (let i = 1; i < Q.length; i++) d = min(d, dSeg([px, py], Q[i - 1], Q[i])); if (d > 15) { if (it.t === "fig" && it.fill && g && dentroDe(g, P)) d = 14.500; else continue; } }
      if (d <= md) { md = d; m = it; } }
    return m;
  }
  // asas: giro, esquinas, extremos y curva
  let asas = [];
  function defAsas() {
    const it = sel.length === 1 && !arma ? halla(sel[0]) : null; $("asas").innerHTML = ""; asas = []; if (!it) return; const pon = (cls, lab, pos, mov) => { const b = document.createElement("button"); b.className = cls; b.setAttribute("aria-label", lab); $("asas").append(b); asas.push({ b, pos }); b.onpointerdown = (e) => { e.preventDefault(); e.stopPropagation(); b.setPointerCapture(e.pointerId); b.onpointermove = (v) => { const r = canvas.getBoundingClientRect(), p = aSuelo(v.clientX - r.left, v.clientY - r.top); if (p) { mov(p); aros(); barraDatos(); } }; b.onpointerup = b.onpointercancel = () => { b.onpointermove = null; hecho(); }; }; };
    if (solido(it)) { const R = () => max(radio(it) * 1.25, 0.4 * ESC()) + 1.05 * ESC(); pon("giro", "Girar", () => [it.x + sin(it.r || 0) * R(), it.z + cos(it.r || 0) * R()], (p) => { let a = atan2(p[0] - it.x, p[1] - it.z); const q = round(a / (PI / 4)) * (PI / 4); if (abs(a - q) < 0.07) a = q; it.r = a; if (it.t === "jug") ultimoR = a; nodos.get(it.id).children[0].rotation.y = a; sombras(); }); }
    else if (it.t === "fig") { const L = (x, z) => [it.x + x * cos(it.r) + z * sin(it.r), it.z - x * sin(it.r) + z * cos(it.r)];
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) pon("", "Cambiar tamaño", () => L((sx * it.w) / 2, (sz * it.h) / 2), (p) => { const o = L((-sx * it.w) / 2, (-sz * it.h) / 2), dx = p[0] - o[0], dz = p[1] - o[1]; let w = max(0.5, (dx * cos(it.r) - dz * sin(it.r)) * sx), h = max(0.5, (dx * sin(it.r) + dz * cos(it.r)) * sz); if (it.f === "cuad" || it.f === "circ") w = h = max(w, h); it.w = w; it.h = h; const ox = (sx * w) / 2, oz = (sz * h) / 2; it.x = o[0] + ox * cos(it.r) + oz * sin(it.r); it.z = o[1] - ox * sin(it.r) + oz * cos(it.r); rehaz(it); });
      if (it.f !== "circ") pon("giro", "Girar", () => L(0, -it.h / 2 - 1.300 * ESC()), (p) => { let a = atan2(-(p[0] - it.x), -(p[1] - it.z)); const q = round(a / (PI / 4)) * (PI / 4); if (abs(a - q) < 0.06) a = q; it.r = a; rehaz(it); }); }
    else if (it.t === "lin" && it.f !== "libre") { const med = () => it.c || [(it.p[0] + it.p[2]) / 2, (it.p[1] + it.p[3]) / 2];
      for (const k of [0, 2]) pon("", k ? "Mover el final" : "Mover el inicio", () => [it.p[k], it.p[k + 1]], (p) => { const a = med(), m0 = [(it.p[0] + it.p[2]) / 2, (it.p[1] + it.p[3]) / 2]; it.p[k] = p[0]; it.p[k + 1] = p[1]; if (it.c) it.c = [a[0] - m0[0] + (it.p[0] + it.p[2]) / 2, a[1] - m0[1] + (it.p[1] + it.p[3]) / 2]; rehaz(it); });
      pon("medio", "Curvar", med, (p) => { const m0 = [(it.p[0] + it.p[2]) / 2, (it.p[1] + it.p[3]) / 2], L = hypot(it.p[2] - it.p[0], it.p[3] - it.p[1]); it.c = hypot(p[0] - m0[0], p[1] - m0[1]) < L * 0.04 ? null : p; rehaz(it); }); }
    colocaAsas();
  }
  function colocaAsas() { for (const a of asas) { const p = aPix(...a.pos()); a.b.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`; } }
  function seleccion(ids = sel) { sel = ids; $("pop").hidden = true; aros(); defAsas(); barra(); }

  // ---------- barra del elemento ----------
  const m1 = (v) => (round(v * 10) / 10).toLocaleString("es-ES");
  const medidas = (it) => it.t === "fig" ? (it.f === "circ" ? `${m1(it.w)} m de diámetro` : `${m1(it.w)} × ${m1(it.h)} m`) : it.t === "lin" ? `${m1(largo(camino(it)))} m` : "";
  const barraDatos = () => { const e = $("medida"); if (e && sel.length === 1) e.textContent = medidas(halla(sel[0])); };
  function barra() {
    const L = elegidos(), b = $("barra"); b.hidden = !L.length; if (!L.length) return; const it = L[0], uno = L.length === 1, dib = L.every((i) => i.t === "fig" || i.t === "lin"), colo = L.filter((i) => i.t !== "bal"), B = (a, h, lab, p) => `<button data-a="${a}" ${lab ? `aria-label="${lab}" title="${lab}"` : ""} ${p === undefined ? "" : `aria-pressed="${p}"`}>${h}</button>`;
    let h = uno ? "" : `<span>${L.length} elementos</span>`; if (colo.length) h += B("color", `<i class="pt" style="--c:${esc(COLORES[colo[0].col])}"></i>`, "Color");
    if (uno && it.t === "jug") h += B("pose", Modelos.esFicha(L[0]) ? "Forma" : "Postura"); if (uno && (it.t === "jug" || it.t === "txt")) h += `<input id="nota" maxlength="24" placeholder="${it.t === "txt" ? "Texto" : "Nº o nombre"}" aria-label="${it.t === "txt" ? "Texto" : "Número o nombre"}" value="${esc(it.txt || "")}" autocomplete="off">`;
    if (dib) { h += B("ls:c", I.c, "Línea continua", it.ls === "c") + B("ls:d", I.d, "Línea discontinua", it.ls === "d"); if (L.every((i) => i.t === "lin")) h += B("ls:o", I.o, "Conducción", it.ls === "o"); if (L.every((i) => i.t === "fig")) h += B("fill", "Relleno", "", !!it.fill); h += B("g", "Grosor"); } else h += B("s-", I.men, "Más pequeño") + B("s+", I.mas, "Más grande");
    if (uno && dib) h += `<span id="medida">${medidas(it)}</span>`; h += B("dup", I.dup, "Duplicar") + B("bor", I.bor, "Borrar"); b.innerHTML = h;
    const n = $("nota"); if (n) { n.oninput = () => { it.txt = n.value; delete it.sinNum; rehaz(it); }; n.onchange = hecho; n.onkeydown = (e) => e.key === "Enter" && n.blur(); }
  }
  $("barra").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; const a = b.dataset.a, L = elegidos();
    if (a === "color") return popColor((c) => { for (const i of L) if (i.t !== "bal") { i.col = c; rehaz(i); } hecho(); barra(); });
    if (a === "pose") { const p = $("pop"); if (!p.hidden && p.dataset.q === "pose") return void (p.hidden = true); p.dataset.q = "pose"; p.innerHTML = `<div class="fichas">${Object.keys({ ...POSES, ...Modelos.FICHAS }).map((k) => `<button class="ficha" data-p="${k}" aria-pressed="${L[0].pose === k}"><img src="${mini("jug", k, L[0].col)}" alt="">${POSES[k] || Modelos.FICHAS[k]}</button>`).join("")}</div>`; p.hidden = false; p.onclick = (v) => { const k = v.target.closest("[data-p]")?.dataset.p; if (!k) return; L[0].pose = k; delete L[0].antes; if (k === "fichapie") L[0].r = 0; rehaz(L[0]); p.hidden = true; hecho(); }; return; }
    if (a === "bor") return borra(); if (a === "dup") return duplica();
    for (const i of L) { if (a.startsWith("ls:")) i.ls = a[3]; else if (a === "fill") i.fill = !L[0].fill === true && i === L[0] ? true : i === L[0] ? false : L[0].fill; else if (a === "g") i.g = (i.g % 3) + 1; else i.s = max(0.4, min(3, (i.s || 1) * (a === "s+" ? 1.15 : 1 / 1.15))); rehaz(i); } aros(); defAsas(); barra(); hecho(); };
  const muestras = (v) => `<div class="colores">${Object.entries(COLORES).map(([k, c]) => `<button data-c="${k}" style="--c:${c}" aria-label="${k}" aria-pressed="${k === v}"></button>`).join("")}</div>`;
  function popColor(f) { const p = $("pop"); if (!p.hidden && p.dataset.q === "color") return void (p.hidden = true); p.dataset.q = "color"; p.innerHTML = muestras(elegidos().find((i) => i.t !== "bal")?.col); p.hidden = false; p.onclick = (e) => { const c = e.target.closest("[data-c]")?.dataset.c; if (c) { p.hidden = true; f(c); } }; }
  function borra() { for (const i of sel) { const n = nodos.get(i); if (n) { libera(n); n.removeFromParent(); } nodos.delete(i); } doc.items = doc.items.filter((i) => !sel.includes(i.id)); seleccion([]); sombras(); hecho(); }
  const corre = (it, dx, dz) => { if (it.t === "lin") { it.p = it.p.map((v, i) => v + (i % 2 ? dz : dx)); if (it.c) it.c = [it.c[0] + dx, it.c[1] + dz]; } else { it.x += dx; it.z += dz; } };
  function duplica() { const d = 1.3 * ESC(), n = elegidos().map((i) => { const c = JSON.parse(JSON.stringify(i)); c.id = nid(); if (c.t === "jug") c.ap = ++cuenta; corre(c, d, 0); doc.items.push(c); monta(c); return c.id; }); sombras(); seleccion(n); hecho(); }

  // ---------- colocar ----------
  function convierte(aFichas) { // todos los jugadores del campo (no los entrenadores), y vuelta atrás con su postura
    para(); let n = 0; const cuentas = {}; for (const it of doc.items) if (it.t === "jug" && !/entrenador|carpeta/.test(it.pose)) { cuentas[it.col] = (cuentas[it.col] || 0) + 1; if (Modelos.esFicha(it) === aFichas) continue; n++;
      if (aFichas) { it.antes = it.pose; it.pose = "ficha"; if (!it.txt) { it.txt = String(cuentas[it.col]); it.sinNum = 1; } } else { it.pose = it.antes || "parado"; delete it.antes; if (it.sinNum) it.txt = ""; delete it.sinNum; } rehaz(it); }
    if (n) { sombras(); aros(); defAsas(); barra(); hecho(); }
  }
  const rDefecto = () => ultimoR ?? ((campo().porterias || []).length === 1 ? PI : PI / 2);
  function crea(a, x, z) {
    const it = { id: nid(), t: a.t, x, z, r: 0, s: 1 };
    if (a.t === "jug") { Object.assign(it, { pose: a.k, col: /entrenador|carpeta/.test(a.k) ? op.coachCol || "negro" : op.col, ap: ++cuenta, r: /entrenador|carpeta|fichapie/.test(a.k) ? 0 : a.k === "portero" ? (campo().porterias?.length === 1 ? 0 : x < 0 ? PI / 2 : -PI / 2) : rDefecto() }); if ((op.numerar || Modelos.esFicha(it)) && !/entrenador|carpeta/.test(a.k)) it.txt = String(doc.items.filter((i) => i.t === "jug" && i.col === it.col && !/entrenador|carpeta/.test(i.pose)).length + 1); }
    else if (a.t === "mat") Object.assign(it, { m: a.k, col: op.matCol || MATERIAL[a.k].col }); else if (a.t === "bal") it.m = a.k; else Object.assign(it, { txt: "Texto", col: op.dib.col });
    doc.items.push(it); monta(it); sombras(); return it;
  }
  function armar(a) { if (arma && a && arma.t === a.t && arma.k === a.k) a = null; arma = a; if (a) seleccion([]); else defAsas(); document.querySelectorAll("#cajon [data-t]").forEach((b) => b.setAttribute("aria-pressed", !!a && b.dataset.t === a.t && b.dataset.k === a.k)); const p = $("pista"); p.hidden = !a; if (a) { p.innerHTML = `<span>${a.t === "fig" || a.t === "lin" ? "Arrastra sobre el campo para dibujar" : a.t === "lazo" ? "Rodea con el dedo lo que quieras seleccionar" : MATERIAL[a.k]?.fila ? "Toca para colocar o arrastra para hacer una fila" : "Toca el campo para colocar"}</span><button class="oro">Listo</button>`; p.lastChild.onclick = () => armar(null); } }
  const desarma = () => arma && armar(null);

  // ---------- gestos ----------
  const dedos = new Map(); let ges = null;
  const local = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const pareja = () => { const [a, b] = [...dedos.values()]; return { d: hypot(a[0] - b[0], a[1] - b[1]), a: atan2(b[1] - a[1], b[0] - a[0]), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; };
  function cancela() { if (ges?.nuevo) { for (const it of ges.nuevo) { const n = nodos.get(it.id); if (n) { libera(n); n.removeFromParent(); } nodos.delete(it.id); } doc.items = doc.items.filter((i) => !ges.nuevo.includes(i)); sombras(); } if (ges?.lazo) ges.lazo.remove(); ges = null; }
  canvas.onpointerdown = (e) => {
    document.activeElement?.blur?.(); $("pop").hidden = true; canvas.setPointerCapture(e.pointerId); const p = local(e); dedos.set(e.pointerId, p);
    if (dedos.size === 2) { if (ges?.tipo !== "mover" || !ges.movido) cancela(); else hecho(); const q = pareja(); ges = { tipo: "dos", q, v: { ...doc.vista } }; return; } if (dedos.size > 2) return;
    const g = aSuelo(...p); if (!g) return; if (anima) { if (!graba) para(); return; }
    if (graba) { const it = toca(...p); sel = it && solido(it) ? [it.id] : []; ges = sel.length ? { tipo: "mover", g, p, anda: 1 } : { tipo: "pan", p, v: { ...doc.vista }, g }; return; }
    if (arma) {
      if (arma.t === "lazo") { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none"; s.innerHTML = '<polygon fill="#f3b73c30" stroke="#f3b73c" stroke-dasharray="7 6"/>'; $("asas").after(s); ges = { tipo: "lazo", lazo: s, P: [p] }; }
      else if (arma.t === "fig" || arma.t === "lin") { const it = arma.t === "fig" ? { id: nid(), t: "fig", f: arma.k, x: g[0], z: g[1], w: 0.1, h: 0.1, r: 0, ...op.dib } : { id: nid(), t: "lin", f: arma.k, p: arma.k === "libre" ? [...g] : [...g, ...g], c: null, ls: op.dib.ls, col: op.dib.col, g: op.dib.g }; if (it.t === "fig" && it.ls === "o") it.ls = "c"; doc.items.push(it); ges = { tipo: "dibujar", it, g, p, nuevo: [it] }; }
      else { const it = crea(arma, ...g); ges = { tipo: "colocar", it, g, p, nuevo: [it], fila: MATERIAL[arma.k]?.fila }; } return;
    }
    const it = toca(...p); if (it) { if (!sel.includes(it.id)) seleccion([it.id]); ges = { tipo: "mover", g, p }; } else ges = { tipo: "pan", p, v: { ...doc.vista }, g };
  };
  canvas.onpointermove = (e) => {
    if (!dedos.has(e.pointerId) || !ges) return; const p = local(e); dedos.set(e.pointerId, p); const v = doc.vista;
    if (ges.tipo === "dos") { if (dedos.size < 2) return; const q = pareja(), o = ges.v; v.z = max(0.6, min(7, (o.z * q.d) / ges.q.d)); let da = ((q.a - ges.q.a) / G + 540) % 360 - 180; v.az = abs(da) < 7 ? o.az : o.az + da - Math.sign(da) * 7; camara(); const a = aSuelo(...ges.q.m), b = aSuelo(...q.m); if (a && b) { const k = { x: v.x, y: v.y }; v.x = k.x + (ges.ult ? 0 : 0); desplaza(ges, q); } return; }
    const g = aSuelo(...p); if (!g) return; const lejos = hypot(p[0] - ges.p?.[0], p[1] - ges.p?.[1]);
    if (ges.tipo === "pan") { if (!ges.movido && lejos < 8) return; ges.movido = 1; const k = v.z; v.x = ges.v.x; v.y = ges.v.y; v.z = k; camara(); const a = aSuelo(...ges.p), b = aSuelo(...p); v.x += a[0] - b[0]; v.y += a[1] - b[1]; limita(); camara(); vistas(); return; }
    if (ges.tipo === "lazo") { ges.P.push(p); ges.lazo.firstChild.setAttribute("points", ges.P.map((q) => q.map(round).join()).join(" ")); return; }
    if (!ges.movido && lejos < 6) return; ges.movido = 1;
    if (ges.tipo === "mover") { const dx = g[0] - ges.g[0], dz = g[1] - ges.g[1]; ges.g = g; for (const it of elegidos()) { corre(it, dx, dz); mueve(it); if (ges.anda) { const n = nodos.get(it.id); ges.rec = (ges.rec || 0) + hypot(dx, dz); if (it.t === "jug" && !sinCarrera(it)) { if (hypot(dx, dz) > 0.02) it.r = gira(it.r || 0, atan2(dx, dz), 0.3); n.children[0].rotation.y = it.r; zancada(n, it, ges.rec); } else if (it.t === "bal") rueda(n, dx, dz); } } aros(); return; }
    if (ges.tipo === "colocar") { const it = ges.it; if (!ges.fila) { it.x = g[0]; it.z = g[1]; mueve(it); return; } const L = hypot(g[0] - ges.g[0], g[1] - ges.g[1]), paso = ges.fila * 1.35 * ESC(), n = min(30, Math.floor(L / paso)), a = atan2(g[0] - ges.g[0], g[1] - ges.g[1]), gira = /valla|muneco/.test(arma.k); if (gira && n) { it.r = a; rehaz(it); } while (ges.nuevo.length - 1 > n) { const q = ges.nuevo.pop(), m = nodos.get(q.id); libera(m); m.removeFromParent(); nodos.delete(q.id); doc.items.splice(doc.items.indexOf(q), 1); } while (ges.nuevo.length - 1 < n) ges.nuevo.push(crea(arma, ...ges.g)); ges.nuevo.forEach((q, i) => { q.x = ges.g[0] + sin(a) * paso * i; q.z = ges.g[1] + cos(a) * paso * i; if (gira) { q.r = a; nodos.get(q.id).children[0].rotation.y = a; } mueve(q); }); return; }
    if (ges.tipo === "dibujar") { const it = ges.it; if (it.t === "fig") { let w = g[0] - ges.g[0], h = g[1] - ges.g[1]; if (it.f === "cuad") { const m = max(abs(w), abs(h)); w = m * (Math.sign(w) || 1); h = m * (Math.sign(h) || 1); } if (it.f === "circ") { const r = hypot(w, h); it.x = ges.g[0]; it.z = ges.g[1]; it.w = it.h = max(0.3, r * 2); } else { it.x = ges.g[0] + w / 2; it.z = ges.g[1] + h / 2; it.w = max(0.3, abs(w)); it.h = max(0.3, abs(h)); } } else if (it.f === "libre") { const n = it.p.length, l = e.getCoalescedEvents?.() || [e]; for (const c of l.length ? l : [e]) { const q = aSuelo(...local(c)), k = it.p.length; if (q && hypot(q[0] - it.p[k - 2], q[1] - it.p[k - 1]) > 0.22 * ESC()) it.p.push(...q); } if (it.p.length === n) return; } else { it.p[2] = g[0]; it.p[3] = g[1]; } rehaz(it); pista(medidas(it)); }
  };
  const pista = (t) => { const s = $("pista").firstChild; if (s) s.textContent = t; };
  const limita = () => { const v = doc.vista, c = campo(); v.x = max(-c.w / 2, min(c.w / 2, v.x)); v.y = max(-c.h / 2, min(c.h / 2, v.y)); };
  function desplaza(g, q) { const v = doc.vista; v.x = g.v.x; v.y = g.v.y; const z = v.z, az = v.az; Object.assign(v, g.v); camara(); const a = aSuelo(...g.q.m); v.z = z; v.az = az; camara(); const b = aSuelo(...q.m); if (a && b) { v.x += a[0] - b[0]; v.y += a[1] - b[1]; limita(); camara(); } vistas(); }
  const suelta = (e) => {
    if (!dedos.delete(e.pointerId)) return; const g = ges; if (!g) return; if (graba) { if (!dedos.size) { ges = null; quietos(); sombras(); } return; } if (g.tipo === "dos") { if (!dedos.size) { ges = null; tocadaVista(); } return; } ges = null;
    if (e.type === "pointercancel" && g.nuevo) { ges = g; cancela(); return; }
    if (g.tipo === "pan") { if (!g.movido) seleccion([]); else tocadaVista(); }
    else if (g.tipo === "lazo") { g.lazo.remove(); const ids = doc.items.filter((i) => { const c = i.t === "lin" ? camino(i) : null, q = c ? c[c.length >> 1] : [i.x, i.z]; return dentroDe(aPix(...q), g.P); }).map((i) => i.id); armar(null); seleccion(ids); }
    else if (g.tipo === "dibujar") { const it = g.it; if (!g.movido || (it.t === "lin" && largo(camino(it)) < 0.4)) { ges = g; cancela(); return pista("Arrastra un poco más para dibujar"); } hecho(); pista(`${medidas(it)} · sigue dibujando`); }
    else hecho();
  };
  canvas.onpointerup = canvas.onpointercancel = suelta;
  const tocadaVista = () => { if (!doc.ejemplo && !graba) { clearTimeout(tempo); doc.ts = Date.now(); LS.pon("actual", doc); tempo = setTimeout(guarda, 1500); } };
  canvas.addEventListener("wheel", (e) => { e.preventDefault(); const p = local(e), v = doc.vista, a = aSuelo(...p); v.z = max(0.6, min(7, v.z * Math.exp(-e.deltaY * 0.0016))); camara(); const b = aSuelo(...p); if (a && b) { v.x += a[0] - b[0]; v.y += a[1] - b[1]; limita(); camara(); } vistas(); tocadaVista(); }, { passive: false });
  for (const t of ["gesturestart", "gesturechange", "contextmenu"]) document.addEventListener(t, (e) => { if (!e.target.closest?.("input,textarea,#previa")) e.preventDefault(); });
  addEventListener("keydown", (e) => { if (e.target.closest("input,textarea,select,dialog")) return; if (graba) { if (e.key === "Escape") sal(); return; } const k = e.key.toLowerCase(); if ((e.metaKey || e.ctrlKey) && k === "z") { e.preventDefault(); e.shiftKey ? rehacer() : deshacer(); } else if ((e.metaKey || e.ctrlKey) && k === "d" && sel.length) { e.preventDefault(); duplica(); } else if ((k === "backspace" || k === "delete") && sel.length) { e.preventDefault(); borra(); } else if (k === "escape") { desarma(); seleccion([]); } });

  // ---------- movimiento por pasos ----------
  // doc.pasos[k] = { idPieza: [x, z, giro] }. Las piezas muestran siempre el paso doc.paso.
  const solidos = () => doc.items.filter(solido), toma = () => Object.fromEntries(solidos().map((i) => [i.id, [i.x, i.z, i.r || 0]])), igual = (a, b) => a && b && a.every((v, i) => abs(v - b[i]) < 1e-6);
  function sincroniza() { // lleva al paso actual lo que se ha movido y lo arrastra a los siguientes que estaban igual
    if (!doc.pasos.length) return; const c = toma(), k = doc.paso, P = doc.pasos;
    for (const p of P) for (const id in p) if (!c[id]) delete p[id];
    for (const id in c) { const viejo = P[k][id]; if (!viejo) { for (const p of P) p[id] ||= c[id]; continue; } if (igual(viejo, c[id])) continue; for (let j = k; j < P.length && (j === k || igual(P[j][id], viejo)); j++) P[j][id] = c[id]; }
  }
  function coloca(k) { doc.paso = k; const p = doc.pasos[k] || {}; for (const it of solidos()) { const q = p[it.id]; if (q) { [it.x, it.z, it.r] = q; const n = nodos.get(it.id); n.position.set(it.x, 0, it.z); n.children[0].rotation.y = it.r; } } quietos(); sombras(); }
  function irPaso(k) { para(); coloca(k); if (!graba) { base = foto(); aros(); defAsas(); barra(); tiempo(); tocadaVista(); } }
  function masPaso() { para(); if (!doc.pasos.length) doc.pasos = [toma()]; doc.pasos.splice(doc.paso + 1, 0, toma()); doc.paso++; hecho(); tiempo(); }
  function menosPaso() { const k = doc.paso; if (!k) return; para(); doc.pasos.splice(k, 1); if (doc.pasos.length < 2) { coloca(0); doc.pasos = []; } else coloca(k - 1); hecho(); aros(); defAsas(); tiempo(); }
  const gira = (a, b, t) => a + ((((b - a) % (2 * PI)) + 3 * PI) % (2 * PI) - PI) * t, sinCarrera = (it) => Modelos.esFicha(it) || /portero|entrenador|carpeta/.test(it.pose);
  const zancada = (n, it, rec) => { const f = Math.floor((rec / (2.5 * escala(it))) * 8) % 8; if (n.userData.f !== f) { n.userData.f = f; Modelos.postura(n.children[0], it, "corre" + f); } };
  const pon = (n, it, pose) => { if (!Modelos.esFicha(it) && n.userData.f !== pose) { n.userData.f = pose; Modelos.postura(n.children[0], it, pose); } };
  const quietos = () => { for (const it of doc.items) if (it.t === "jug") { const n = nodos.get(it.id); if (n?.userData.f !== undefined) { Modelos.postura(n.children[0], it); delete n.userData.f; } } };
  const ejeR = new T.Vector3(); const rueda = (n, dx, dz) => { const d = hypot(dx, dz); if (d < 1e-5) return; const g = n.children[0].children[0], b = g.children[0], r = (b.geometry.parameters?.radius || 0.11) * g.scale.x * n.children[0].scale.x; if (g.children.length === 1) b.rotateOnWorldAxis(ejeR.set(dz / d, 0, -dx / d), d / r); };
  let anima = null, graba = null;
  const para = () => { if (anima) { anima.fin = 1; anima = null; quietos(); coloca(doc.paso); tiempo(); } return false; };
  function tramo(k) { // qué hace cada pieza entre el paso k y el siguiente
    const A = doc.pasos[k], B = doc.pasos[k + 1], cerca = 1.7 * ESC(), dd = (p, q) => hypot(p[0] - q[0], p[1] - q[1]), lins = doc.items.filter((i) => i.t === "lin" && i.f !== "linea"), M = [];
    for (const it of solidos()) { const a = A[it.id], b = B[it.id]; if (!a || !b) continue; const d = dd(a, b), m = { it, a, b, d, n: nodos.get(it.id), t0: 0, t1: 1 }; m.P = [a, b];
      if (d > 0.5) { let mejor = cerca; for (const l of lins) { const P = camino(l), e = max(dd(P[0], a), dd(P[P.length - 1], b)); if (P.length > 1 && e < min(mejor, d * 0.6)) { mejor = e; const o = [a[0] - P[0][0], a[1] - P[0][1]], f = [b[0] - P[P.length - 1][0], b[1] - P[P.length - 1][1]], L = largo(P); let s = 0; m.P = P.map((p, i) => { if (i) s += dd(p, P[i - 1]); const t = s / L; return [p[0] + o[0] * (1 - t) + f[0] * t, p[1] + o[1] * (1 - t) + f[1] * t]; }); } } } m.L = largo(m.P); M.push(m); }
    for (const b of M) if (b.it.t === "bal" && b.d > 2 * ESC()) { // quien suelta el balón lo golpea y luego arranca
      const q = M.filter((m) => m.it.t === "jug" && !/entrenador|carpeta/.test(m.it.pose) && dd(m.a, b.a) < cerca && dd(m.b, b.b) > cerca).sort((x, y) => dd(x.a, b.a) - dd(y.a, b.a))[0]; if (q) { q.golpe = atan2(b.P[1][0] - b.a[0], b.P[1][1] - b.a[1]); q.t0 = 0.28; b.t0 = 0.1; } }
    return M;
  }
  function enCamino(m, s) { const P = m.P; for (let i = 1; i < P.length; i++) { const p = P[i - 1], q = P[i], d = hypot(q[0] - p[0], q[1] - p[1]); if (s <= d || i === P.length - 1) { const t = d ? min(1, s / d) : 1; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, d ? atan2(q[0] - p[0], q[1] - p[1]) : m.a[2]]; } s -= d; } return [m.b[0], m.b[1], m.b[2]]; }
  function fotograma(M, t) {
    for (const m of M) { const u = max(0, min(1, (t - m.t0) / (m.t1 - m.t0))), e = u * u * (3 - 2 * u) * 0.65 + u * 0.35, s = m.L * e, p = enCamino(m, s), n = m.n, x0 = n.position.x, z0 = n.position.z; n.position.set(p[0], 0, p[1]); const g = n.children[0];
      if (m.it.t === "bal") { rueda(n, p[0] - x0, p[1] - z0); continue; } const corre = m.d > 0.6 * ESC() && m.it.t === "jug" && !sinCarrera(m.it);
      let r = gira(m.a[2], m.b[2], e); if (corre) { r = u < 0.15 ? gira(m.a[2], p[2], u / 0.15) : u > 0.88 ? gira(p[2], m.b[2], (u - 0.88) / 0.12) : p[2]; if (u > 0 && u < 1) zancada(n, m.it, s); else pon(n, m.it, m.it.pose); }
      if (m.golpe !== undefined && t < m.t0) { r = gira(m.a[2], m.golpe, min(1, t / 0.08)); pon(n, m.it, t < 0.2 ? (m.it.pose === "portero" ? "portero" : "pase") : m.it.pose); } g.rotation.y = r; }
  }
  async function reproduce() {
    if (doc.pasos.length < 2) return; para(); seleccion([]); desarma(); coloca(0); const yo = (anima = {}); tiempo(); const cuadro = () => new Promise((r) => requestAnimationFrame(r)); const pausa = async (ms) => { const a = performance.now(); while (!yo.fin && performance.now() - a < ms) await cuadro(); };
    for (const it of doc.items) if (it.t === "jug" && !sinCarrera(it)) { for (let i = 0; i < 4; i++) Modelos.preparar({ ...it, pose: "corre" + i }); Modelos.preparar({ ...it, pose: "pase" }); } // sin tirones al arrancar
    await pausa(graba ? 900 : 250);
    for (let k = 0; k < doc.pasos.length - 1 && !yo.fin; k++) { const M = tramo(k), t0 = performance.now(), dur = doc.vel * 1000; for (;;) { await cuadro(); if (yo.fin) return; const t = min(1, (performance.now() - t0) / dur); fotograma(M, t); ren.shadowMap.needsUpdate = true; dibuja(); if (t === 1) break; } coloca(k + 1); tiempo(); }
    if (yo.fin) return; await pausa(graba ? 1400 : 0); if (yo.fin) return; anima = null; quietos(); if (!graba) base = foto(); tiempo(); sombras(); mando();
  }
  function tiempo() {
    const n = doc.pasos.length, B = (a, h, x = "") => `<button data-a="${a}" ${x}>${h}</button>`; if (graba) return;
    $("tiempo").innerHTML = (n ? B("ver", anima ? "Parar" : "Reproducir", 'class="oro"') : "<span>Movimiento</span>") + `<div class="pasos">${Array.from({ length: max(1, n) }, (_, i) => B("p" + i, i ? i : "Inicio", `aria-pressed="${doc.paso === i}" aria-label="${i ? "Paso " + i : "Inicio"}"`)).join("")}</div>` + B("mas", "Añadir paso") + (n && doc.paso ? B("menos", "Quitar paso") : "") + (n ? `<div class="seg">${[[3.2, "Lento"], [2, "Normal"], [1.3, "Rápido"]].map(([v, t]) => B("v" + v, t, `aria-pressed="${doc.vel === v}"`)).join("")}</div>` : "<span>Añade un paso y mueve a los jugadores: la pizarra anima el recorrido.</span>") + B("grabar", "Grabar", 'class="fin"');
  }
  $("tiempo").onclick = (e) => { const a = e.target.closest("button")?.dataset.a; if (!a) return; if (a === "ver") anima ? para() : reproduce(); else if (a === "mas") masPaso(); else if (a === "menos") menosPaso(); else if (a === "grabar") entra(); else if (a[0] === "v") { doc.vel = +a.slice(1); tiempo(); tocadaVista(); } else irPaso(+a.slice(1)); };

  // ---------- modo grabación: pantalla limpia ----------
  let vela = null;
  function entra() { para(); seleccion([]); desarma(); sincroniza(); graba = { doc: JSON.stringify(doc), base }; document.body.classList.add("graba"); tam(); if (doc.pasos.length) coloca(0); mando(); navigator.wakeLock?.request("screen").then((w) => (graba ? (vela = w) : w.release())).catch(() => {}); }
  function sal() { if (!graba) return; para(); const g = graba; graba = null; vela?.release(); vela = null; document.body.classList.remove("graba"); doc = JSON.parse(g.doc); base = g.base; sel = []; $("mando").hidden = $("punto").hidden = true; montaTodo(); tam(); vistas(); tiempo(); aros(); }
  function mando(ver = true) { if (!graba) return; const hay = doc.pasos.length > 1; $("mando").hidden = !ver; $("punto").hidden = ver; if (ver) $("mando").innerHTML = `<p>${hay ? "Empieza la grabación de pantalla del iPad y pulsa Reproducir." : "Empieza la grabación de pantalla del iPad, oculta este panel y mueve a los jugadores con el dedo."}</p>` + (hay ? '<button class="oro" data-a="ver">Reproducir</button>' : "") + `<button ${hay ? "" : 'class="oro"'} data-a="ocultar">Mover con el dedo</button><button data-a="salir">Salir</button>`; }
  $("mando").onclick = (e) => { const a = e.target.closest("button")?.dataset.a; if (a === "ver") { mando(false); $("punto").hidden = true; reproduce(); } else if (a === "ocultar") mando(false); else if (a === "salir") sal(); };
  $("punto").onclick = () => mando(true);

  // ---------- vistas ----------
  const VIS = [["Cenital", 89.500], ["Táctica", 52], ["A pie de campo", 27]];
  function vistas() { const v = doc.vista, mov = v.z !== 1 || v.x || v.y; $("vistas").innerHTML = VIS.map(([n, e], i) => `<button data-e="${e}" aria-pressed="${v.el === e}">${n}</button>`).join("") + `<button data-g aria-label="Girar el campo" title="Girar el campo">${I.giro}</button>` + (mov ? "<button data-c>Centrar</button>" : ""); }
  $("vistas").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; const v = doc.vista, d = { ...v }; if (b.dataset.e) v.el = +b.dataset.e; else if ("g" in b.dataset) v.az = (Math.round(v.az / 45) * 45 + 45) % 360; if (!b.dataset.e) v.z = 1, (v.x = v.y = 0); vistas(); const a = { ...v }, t0 = performance.now(), dur = matchMedia("(prefers-reduced-motion:reduce)").matches ? 1 : 420; if (a.az < d.az) d.az -= 360; const paso = (t) => { const k = min(1, (t - t0) / dur), q = k * k * (3 - 2 * k); for (const c of ["az", "el", "z", "x", "y"]) v[c] = d[c] + (a[c] - d[c]) * q; if (k === 1) Object.assign(v, a); encaja(); if (k < 1) requestAnimationFrame(paso); else tocadaVista(); }; requestAnimationFrame(paso); };

  // ---------- miniaturas ----------
  const minis = {}, scM = new T.Scene(), camM = new T.PerspectiveCamera(22, 1, 0.1, 60), lm = new T.DirectionalLight("#fff6e8", 3); lm.position.set(-2, 4, 3); scM.add(lm, new T.HemisphereLight("#e6eeff", "#57603e", 1.500)); scM.environment = sc.environment;
  function mini(t, k, col) {
    const id = t + k + col; if (minis[id]) return minis[id]; const n = Modelos.crear({ t, m: k, pose: k, col, ap: 0, txt: k in Modelos.FICHAS && k !== "peon" ? "10" : "" }), alta = t === "jug" && !(k in Modelos.FICHAS); n.rotation.y = t === "jug" ? (k === "fichapie" ? 0.35 : 0.55) : k === "escalera" ? 0.5 : 0.5; scM.add(n); const b = new T.Box3().setFromObject(n), c = b.getCenter(new T.Vector3()), r = b.getSize(new T.Vector3()).length() / 2, d = (r / sin(11 * G)) * (alta ? 0.94 : k in Modelos.FICHAS ? 0.8 : 0.92); camM.position.set(c.x, c.y + d * (alta ? 0.2 : k === "ficha" || k === "fichadir" ? 0.75 : 0.42), c.z + d * 0.92); camM.lookAt(c); camM.near = d * 0.1; camM.far = d * 3; camM.updateProjectionMatrix();
    const su = ren.shadowMap.needsUpdate; ren.shadowMap.needsUpdate = false; ren.setPixelRatio(1); ren.setSize(176, 176, false); ren.setClearColor(0, 0); ren.clear(); ren.render(scM, camM); const q = Cesped.lienzo(176, 176); q.getContext("2d").drawImage(canvas, 0, 0); minis[id] = q.toDataURL(); scM.remove(n); ren.setPixelRatio(DPR); ren.setSize(W, H, false); ren.shadowMap.needsUpdate = su; if (listo) dibuja(); return minis[id];
  }
  let listo = false;

  // ---------- cajón lateral ----------
  const TABS = { jug: "Jugadores", mat: "Material", bal: "Balones", fig: "Dibujo", campo: "Campo" };
  $("rail").innerHTML = Object.entries(TABS).map(([k, n]) => `<button data-k="${k}">${I[k]}${n}</button>`).join("") + `<button data-k="lazo">${I.sel}Varios</button>`;
  $("rail").onclick = (e) => { const k = e.target.closest("button")?.dataset.k; if (!k) return; if (k === "lazo") return armar({ t: "lazo", k: "lazo" }); op.tab = k; desarma(); cajon(); };
  const pieza = (t, k, n, cont) => `<button class="ficha" data-t="${t}" data-k="${k}" aria-pressed="${!!arma && arma.t === t && arma.k === k}">${cont}${esc(n)}</button>`;
  function cajon() {
    document.querySelectorAll("#rail button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.k === op.tab)); const c = $("cajon"), t = op.tab; let h = "";
    if (t === "jug") { const J = Object.keys(POSES), im = (k) => pieza("jug", k, POSES[k], `<img src="${mini("jug", k, op.col)}" alt="">`), E = (k) => pieza("jug", k, POSES[k], `<img src="${mini("jug", k, op.coachCol || "negro")}" alt="">`); const fi = op.forma === "fic", FI = Modelos.FICHAS; h = `<div class="seg"><button data-fo="jug" aria-pressed="${!fi}">Jugadores</button><button data-fo="fic" aria-pressed="${fi}">Fichas</button></div><h3>Color</h3>${muestras(op.col)}` + (fi ? `<h3>Fichas</h3><div class="fichas">${Object.keys(FI).map((k) => pieza("jug", k, FI[k], `<img src="${mini("jug", k, op.col)}" alt="">`)).join("")}</div>` : `<h3>Jugadores</h3><div class="fichas">${J.slice(0, 7).map(im).join("")}</div><label class="marca"><input type="checkbox" id="numerar" ${op.numerar ? "checked" : ""}>Numerar al colocar</label>`) + `<button class="pasa" data-pasa="1">${fi ? "Convertir todos en fichas" : "Convertir todas en jugadores"}</button><h3>Entrenadores</h3><div class="fichas">${J.slice(7).map(E).join("")}</div>`; }
    else if (t === "mat") h = `<h3>Color del material</h3>${muestras(op.matCol)}<h3>Material</h3><div class="fichas">${Object.entries(MATERIAL).map(([k, m]) => pieza("mat", k, m.n, `<img src="${mini("mat", k, op.matCol || m.col)}" alt="">`)).join("")}</div>`;
    else if (t === "bal") h = `<h3>Balones</h3><div class="fichas">${Object.entries(BALON).map(([k, m]) => pieza("bal", k, m.n, `<img src="${mini("bal", k, "")}" alt="">`)).join("")}</div>`;
    else if (t === "fig") { const d = op.dib, s = (k, v, n) => `<button data-o="${k}:${v}" aria-label="${n}" title="${n}" aria-pressed="${String(d[k]) === String(v)}">${k === "ls" ? I[v] : n}</button>`; h = `<h3>Tipo de línea</h3><div class="seg">${s("ls", "c", "Continua")}${s("ls", "d", "Discontinua")}${s("ls", "o", "Conducción")}</div><h3>Figuras</h3><div class="fichas">${Object.entries(FIGS).map(([k, n]) => pieza("fig", k, n, I[k])).join("")}</div><h3>Líneas</h3><div class="fichas">${Object.entries(LINS).map(([k, n]) => pieza(k === "txt" ? "txt" : "lin", k, n, I[k])).join("")}</div><h3>Color</h3>${muestras(d.col)}<h3>Grosor</h3><div class="seg">${s("g", 1, "Fina")}${s("g", 2, "Media")}${s("g", 3, "Gruesa")}</div><label class="marca"><input type="checkbox" id="relleno" ${d.fill ? "checked" : ""}>Rellenar las figuras</label>`; }
    else { const s = (k, v, n) => `<button data-e="${k}:${v}" aria-pressed="${String(doc[k]) === String(v)}">${n}</button>`; h = `<h3>Corte del césped</h3><div class="seg">${s("corte", 1, "Franjas")}${s("corte", 2, "Cuadros")}${s("corte", 0, "Liso")}</div><h3>Luz</h3><div class="seg">${s("luz", "dia", "Día")}${s("luz", "tarde", "Tarde")}${s("luz", "nublado", "Nubes")}</div><h3>Campos y zonas</h3><div class="fichas">${Object.entries(CAMPOS).map(([k, m]) => `<button class="ficha campo" data-campo="${k}" aria-pressed="${doc.campo === k}"><canvas width="184" height="116" data-mc="${k}"></canvas>${m.n}</button>`).join("")}</div>`; }
    c.innerHTML = h; c.querySelectorAll("[data-mc]").forEach(planito);
  }
  function planito(c) { const m = CAMPOS[c.dataset.mc], g = c.getContext("2d"), e = min(184 / (m.w + m.m * 2), 116 / (m.h + m.m * 2)), n = 12, X = (x) => 92 + x * e, Z = (z) => 58 + z * e; for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? "#4d7330" : "#5a8238"; g.fillRect((i * 184) / n, 0, 184 / n + 1, 116); } g.strokeStyle = g.fillStyle = "#ffffffe0"; g.lineWidth = 1.4; m.d?.({ linea: (a, b, d, f) => { g.beginPath(); g.moveTo(X(a), Z(b)); g.lineTo(X(d), Z(f)); g.stroke(); }, rect: (a, b, w, h) => g.strokeRect(X(a), Z(b), w * e, h * e), arco: (x, z, r, a, b) => { g.beginPath(); g.arc(X(x), Z(z), r * e, a * G, b * G); g.stroke(); }, punto: (x, z) => g.fillRect(X(x) - 1, Z(z) - 1, 2, 2), desgaste() {} }); }
  $("cajon").onclick = (e) => {
    const b = e.target.closest("button"); if (!b || ges?.arr) return; const d = b.dataset;
    if (d.fo) { op.forma = d.fo; desarma(); cajon(); $("cajon").scrollTop = 0; }
    else if (d.pasa) convierte(op.forma === "fic");
    else if (d.c) { if (op.tab === "jug") op.col = d.c; else if (op.tab === "mat") op.matCol = op.matCol === d.c ? null : d.c; else op.dib.col = d.c; const s = $("cajon").scrollTop; cajon(); $("cajon").scrollTop = s; }
    else if (d.o) { const [k, v] = d.o.split(":"); op.dib[k] = k === "g" ? +v : v; cajon(); }
    else if (d.e) { const [k, v] = d.e.split(":"); doc[k] = k === "corte" ? +v : v; ponCampo(); cajon(); hecho(); }
    else if (d.campo) { doc.campo = d.campo; Object.assign(doc.vista, { z: 1, x: 0, y: 0 }); seleccion([]); montaTodo(); const s = $("cajon").scrollTop; cajon(); $("cajon").scrollTop = s; vistas(); hecho(); }
    else if (d.t && !b.sinClic) armar({ t: d.t, k: d.k });
  };
  $("cajon").onchange = (e) => { if (e.target.id === "numerar") op.numerar = e.target.checked; if (e.target.id === "relleno") op.dib.fill = e.target.checked; };
  $("cajon").onpointerdown = (e) => { // arrastrar una pieza hasta el campo
    const b = e.target.closest("[data-t]"); if (!b || !/jug|mat|bal|txt/.test(b.dataset.t)) return; const x = e.clientX, y = e.clientY, id = e.pointerId, ac = new AbortController(), o = { signal: ac.signal }; let f = null; b.sinClic = false;
    const fin = (v) => { if (v.pointerId !== id) return; ac.abort(); f?.remove(); if (f && v.type === "pointerup") { const r = canvas.getBoundingClientRect(), p = [v.clientX - r.left, v.clientY - r.top]; if (document.elementFromPoint(v.clientX, v.clientY)?.closest("#escena")) { const g = aSuelo(...p); if (g) { desarma(); const it = crea({ t: b.dataset.t, k: b.dataset.k }, ...g); seleccion([it.id]); hecho(); } } } setTimeout(() => (b.sinClic = false), 60); };
    addEventListener("pointermove", (v) => { if (v.pointerId !== id) return; if (!f) { const c = $("cajon").getBoundingClientRect(), vert = c.height > c.width, sale = vert ? v.clientX - x : y - v.clientY; if (sale < 14) return; f = b.querySelector("img")?.cloneNode() || document.createElement("i"); f.className = "fantasma"; document.body.append(f); b.sinClic = true; } f.style.left = v.clientX + "px"; f.style.top = v.clientY + "px"; }, o); addEventListener("pointerup", fin, o); addEventListener("pointercancel", fin, o);
  };

  // ---------- ventanas ----------
  const dlg = $("dlg"), ventana = (t, h) => { dlg.oninput = null; dlg.innerHTML = `<div class="dc"><div class="dh"><h2>${t}</h2><button data-x>Cerrar</button></div>${h}</div>`; if (!dlg.open) dlg.showModal(); }; dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target.closest("[data-x]")) dlg.close(); });
  function resumen() { // lo que se puede deducir de la pizarra
    const j = doc.items.filter((i) => i.t === "jug" && !/entrenador|carpeta/.test(i.pose)).length, n = {}; for (const i of doc.items) { if (i.t === "mat") n[MATERIAL[i.m].n.toLowerCase()] = (n[MATERIAL[i.m].n.toLowerCase()] || 0) + 1; if (i.t === "bal") { const b = BALON[i.m].n.toLowerCase(); n[b] = (n[b] || 0) + 1; } } const z = doc.items.filter((i) => i.t === "fig" && (i.f === "rect" || i.f === "cuad")).sort((a, b) => b.w * b.h - a.w * a.h)[0], c = campo();
    const pl = (s, k) => (k < 2 ? s : s.replace(/^(\S+)/, (w) => (/[aeiouáéíóú]$/.test(w) ? w + "s" : /ón$/.test(w) ? w.slice(0, -2) + "ones" : w + "es")).replace(/ (pequeño|alto|chino|baja|alta|plano|blanco|clásico|amarillo|naranja|negro|grande|medicinal)$/, (w) => (/l$/.test(w) ? w + "es" : w + "s")));
    return { jugadores: j || "", espacio: z ? `${round(z.w)} × ${round(z.h)} m` : c.libre ? `${c.w} × ${c.h} m` : c.n, material: Object.entries(n).map(([k, v]) => `${v} ${pl(k, v)}`).join(", ") };
  }
  function ficha() {
    const f = doc.ficha, r = resumen(), v = (k) => esc(f[k] ?? ""), i = (k, n, ph = "", x = "") => `<label>${n}<input id="f-${k}" data-f="${k}" value="${v(k)}" placeholder="${esc(ph)}" ${x} autocomplete="off"></label>`, a = (k, n, ph) => `<label class="todo">${n}<textarea id="f-${k}" data-f="${k}" placeholder="${esc(ph)}">${v(k)}</textarea></label>`;
    ventana("Ficha de la tarea", `<div class="rej"><label>Categoría<select id="f-categoria" data-f="categoria">${CATS.map((c) => `<option ${f.categoria === c ? "selected" : ""}>${c}</option>`).join("")}</select></label>${i("duracion", "Duración (minutos)", "", 'type="number" inputmode="numeric" min="1" max="120"')}${i("jugadores", "Jugadores", String(r.jugadores))}${i("espacio", "Espacio", r.espacio)}<label class="todo">Material<input id="f-material" data-f="material" value="${v("material")}" placeholder="${esc(r.material)}" autocomplete="off"></label><label class="todo">Objetivo principal<input id="f-objetivo" data-f="objetivo" value="${v("objetivo")}" autocomplete="off"></label>${a("desarrollo", "Desarrollo", "Un paso por línea")}${a("consignas", "Consignas clave", "Una consigna por línea")}${a("variantes", "Variantes", "Una variante por línea")}</div><p class="nota">Jugadores, espacio y material salen solos de la pizarra. Escribe encima si quieres cambiarlos.</p><div class="pie"><button class="oro" id="copiar">Copiar la ficha</button></div>`);
    dlg.oninput = (e) => { const k = e.target.dataset.f; if (k) { if (e.target.value) f[k] = e.target.value; else delete f[k]; tocado(); } };
    $("copiar").onclick = async () => { const q = { ...r, ...f, categoria: $("f-categoria").value }, L = [["", doc.titulo || "Tarea sin nombre"], ["Categoría", q.categoria], ["Duración", q.duracion && q.duracion + " min"], ["Jugadores", q.jugadores], ["Espacio", q.espacio], ["Material", q.material], ["Objetivo", q.objetivo], ["Desarrollo", q.desarrollo && "\n" + q.desarrollo], ["Consignas clave", q.consignas && "\n" + q.consignas], ["Variantes", q.variantes && "\n" + q.variantes]].filter((x) => x[1]).map(([a, b]) => (a ? a + ": " : "") + b).join("\n"); try { await navigator.clipboard.writeText(L); $("copiar").textContent = "Ficha copiada"; } catch { $("copiar").textContent = "No se ha podido copiar"; } };
  }
  async function tareas() {
    ventana("Mis tareas", '<div class="pie" style="margin:0 0 16px"><button class="oro" id="nueva">Nueva tarea</button><button id="copia">Guardar copia</button><button id="trae">Recuperar copia</button><input id="fichero" type="file" accept=".json,application/json" hidden></div><p class="nota" id="avisoCopia" style="margin:0 0 14px" hidden></p><div class="tareas" id="lista"><p class="nota">Cargando…</p></div>'); $("nueva").onclick = async () => { await guarda(); abre(nuevo(doc.campo)); dlg.close(); op.tab = "campo"; cajon(); }; const avisa = (t) => { const a = $("avisoCopia"); if (a) { a.hidden = false; a.textContent = t; } };
    $("trae").onclick = () => $("fichero").click(); $("fichero").onchange = async (e) => { try { const d = JSON.parse(await e.target.files[0].text()); if (d?.pizarra !== 1 || !Array.isArray(d.tareas)) throw 0; let n = 0; for (const t of d.tareas) if (/^[\w-]{4,40}$/.test(t?.id) && Array.isArray(t.items) && (LS.lee("t." + t.id)?.ts || 0) < t.ts) { delete t.sub; if (!LS.pon("t." + t.id, t)) throw 1; LS.pon("indice", [t.id, ...indice().filter((i) => i !== t.id)]); n++; } await tareas(); $("avisoCopia").hidden = false; $("avisoCopia").textContent = !n ? "Ya tenías aquí todas las tareas de esa copia." : n === 1 ? "Se ha recuperado 1 tarea." : `Se han recuperado ${n} tareas.`; } catch (x) { avisa(x === 1 ? "No queda sitio en este aparato para todas las tareas." : "Ese archivo no es una copia de la pizarra."); } };
    await guarda(); const L = await lista(), c = $("lista"); if (!c) return;
    $("copia").onclick = async () => { const q = await baja(new Blob([JSON.stringify({ pizarra: 1, tareas: L })], { type: "application/json" }), "pizarra-copia.json"); if (q) avisa("Copia guardada. Ábrela con «Recuperar copia» en este u otro aparato."); else if (q === false) avisa("No se ha podido guardar la copia aquí."); };
    c.innerHTML = L.length ? L.map((d, i) => `<article><button class="abrir" data-i="${i}">${/^data:image\/jpeg;base64,[\w+/=]+$/.test(d.mini || "") ? `<img src="${d.mini}" alt="">` : '<span class="sin"></span>'}<b>${esc(d.titulo || "Tarea sin nombre")}</b><small>${esc(CAMPOS[d.campo]?.n || "")} · ${new Date(+d.ts).toLocaleDateString("es-ES", { day: "numeric", month: "short" })}</small></button><div class="acc"><button data-d="${i}">Duplicar</button><button class="mal" data-b="${i}">Borrar</button></div></article>`).join("") : '<p class="nota">Aún no tienes tareas. Lo que diseñes se guarda aquí solo.</p>';
    c.onclick = async (e) => { const b = e.target.closest("button"); if (!b) return; const q = b.dataset; if (q.i) { abre(L[q.i]); dlg.close(); } else if (q.d) { const d = JSON.parse(JSON.stringify(L[q.d])); d.id = nid(); d.titulo = (d.titulo || "Tarea sin nombre") + " (copia)"; abre(d); tocado(); dlg.close(); } else if (q.b) { if (!b.dataset.s) { b.dataset.s = 1; b.textContent = "¿Seguro?"; return; } const d = L[q.b]; b.disabled = true; try { await borraTarea(d.id); } catch { b.disabled = false; b.textContent = "No se ha podido"; return; } if (d.id === doc.id) abre(nuevo()); tareas(); } };
  }
  let descargas = null;
  const deDatos = (u, type) => { const s = atob(u.split(",")[1]), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Blob([a], { type }); };
  async function baja(blob, nom) { // true: entregado · false: no se puede · null: lo ha cancelado
    try { if (descargas) { await descargas.save({ filename: nom, data: blob }); return true; } const f = new File([blob], nom, { type: blob.type }); if (navigator.canShare?.({ files: [f] }) && matchMedia("(pointer:coarse)").matches) await navigator.share({ files: [f] }); else { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); } return true; } catch (e) { return e?.code === "declined" || e?.name === "AbortError" ? null : false; }
  }
  function exporta() {
    seleccion([]); desarma(); const c = imagen(2100, 1, null), url = c.toDataURL("image/jpeg", 0.92), nom = (doc.titulo || "tarea").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\w]+/g, "-").replace(/^-|-$/g, "").toLowerCase() + ".jpg", fuera = window.self === window.top;
    ventana("Imagen de la tarea", `<img id="previa" src="${url}" alt="Vista de la tarea"><div class="pie">${descargas || fuera ? '<button class="oro" id="bajar">Guardar</button>' : ""}</div><p class="nota">En el iPad también puedes mantener el dedo sobre la imagen y elegir «Guardar en Fotos». Para un vídeo, usa «Grabar». Después, en la app 380, súbela como portada del ejercicio.</p>`);
    const b = $("bajar"); if (b) b.onclick = async () => { const q = await baja(deDatos(url, "image/jpeg"), nom); if (q) b.textContent = "Guardada"; else if (q === false) b.textContent = "No disponible: mantén el dedo en la imagen"; };
  }
  $("deshacer").innerHTML = I.des; $("rehacer").innerHTML = I.reh; $("deshacer").onclick = deshacer; $("rehacer").onclick = rehacer; $("bFicha").onclick = ficha; $("bTareas").onclick = tareas; $("bImagen").onclick = exporta;
  $("titulo").oninput = (e) => { doc.titulo = e.target.value; tocado(); }; $("titulo").onkeydown = (e) => e.key === "Enter" && e.target.blur(); dlg.addEventListener("close", () => { if (!dlg.open) { dlg.oninput = null; dlg.innerHTML = ""; } }); // «close» llega tarde: puede haber ya otra ventana

  // ---------- arranque ----------
  try { await Modelos.cargar("figuras.txt", (v) => ($("prog").value = v)); } catch { $("carga").innerHTML = "<b>No se han podido cargar las figuras</b><span>Comprueba la conexión y vuelve a abrir la pizarra.</span>"; return; }
  await document.fonts?.load?.("800 64px Outfit").catch(() => {}); await new Promise((r) => setTimeout(r, 30));
  const arranca = (h) => { const g = h?.doc || LS.lee("actual"); tam(); abre(g?.items ? g : doc); listo = true; tam(); new ResizeObserver(tam).observe($("escena")); $("carga").remove(); };
  const hot = window.claude?.hot; hot?.snapshot?.(() => ({ doc })); if (hot?.ready) hot.ready(arranca); else arranca(hot?.data);
  addEventListener("pagehide", () => { if (!doc.ejemplo) LS.pon("actual", doc); }); document.addEventListener("visibilitychange", () => document.hidden && !doc.ejemplo && guarda());
  window.__pizarra = { get doc() { return doc; }, aPix, abre, imagen, ren, tramo, fotograma, coloca, dibuja, sombras, quietos, get anima() { return anima; } };
  if (!window.claude && window.self === window.top) { // app instalable: guarda todo para usarla sin conexión
    navigator.storage?.persist?.().catch(() => {}); if ("serviceWorker" in navigator && location.protocol === "https:") { const habia = navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener("controllerchange", () => { if (habia && !hist.length && !graba && performance.now() < 30000) location.reload(); }); navigator.serviceWorker.register("sw.js").catch(() => {}); } // versión nueva recién abierta la app: entra ya
  }
  if (window.claude?.use) { claude.use("downloads").then((d) => (descargas = d)); Promise.all([claude.use("db"), claude.use("user")]).then(async ([d, u]) => { const id = d && (await u?.id?.()); if (id) nube = d.collection("data/users/" + id); }).catch(() => {}); }
})();

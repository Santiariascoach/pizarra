// Jugadores, entrenadores, balones y materiales en 3D. Expone window.Modelos.
(() => {
  const { lienzo, semilla } = Cesped, T = THREE, PI = Math.PI;
  const COLORES = { rojo: "#c8102e", azul: "#1747b5", amarillo: "#f6c915", blanco: "#f1f1ee", negro: "#1b1c20", verde: "#12824a", naranja: "#f26a1b", celeste: "#5bb4e5", morado: "#6a34a8", rosa: "#ec4c8d", fluor: "#c9ee2b", gris: "#80858c" };
  const CORTO = { rojo: "#f1f1ee", azul: "#f1f1ee", amarillo: "#15306e", blanco: "#1b1c20", negro: "#1b1c20", verde: "#f1f1ee", naranja: "#1b1c20", celeste: "#f1f1ee", morado: "#f1f1ee", rosa: "#1b1c20", fluor: "#1b1c20", gris: "#1b1c20" };
  const RIBETE = { blanco: "#1b1c20", negro: "#e2b04a", amarillo: "#15306e", fluor: "#1b1c20", gris: "#f1f1ee", naranja: "#1b1c20", rosa: "#1b1c20" };
  const PIELES = ["#e3b08d", "#c98f68", "#8d5a3a", "#54341f"], PELOS = ["#2a1b12", "#17120f", "#6b4526", "#8a6a3e"], ESTILOS = ["corto", "corto", "rizado", "corto", "coleta", "rapado"];
  let F = null;

  async function cargar(url, avance) {
    const r = await fetch(url); if (!r.ok) throw new Error("figuras " + r.status);
    const total = 8.33e6, partes = []; let n = 0; const lee = r.body?.getReader?.();
    let buf; if (lee) { for (;;) { const { done, value } = await lee.read(); if (done) break; partes.push(value); n += value.length; avance?.(Math.min(0.98, n / total)); } const u = new Uint8Array(n); let o = 0; for (const p of partes) { u.set(p, o); o += p.length; } buf = u.buffer; } else buf = await r.arrayBuffer();
    { const s = atob(new TextDecoder().decode(buf)), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); buf = u.buffer; }
    const h = new DataView(buf).getUint32(0, true), ind = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, h))), b = 4 + h;
    const lee2 = (g) => ({ nv: g.nv, pos: new Int16Array(buf, b + g.pos, g.nv * 3), nor: new Int8Array(buf, b + g.nor, g.nv * 3), dat: new Uint8Array(buf, b + g.dat, g.nv * 2), idx: new Uint16Array(buf, b + g.idx, g.ni), cab: g.cab });
    F = { poses: {}, cabezas: {} }; for (const k in ind.poses) F.poses[k] = lee2(ind.poses[k]); for (const k in ind.cabezas) F.cabezas[k] = lee2(ind.cabezas[k]);
  }

  // Une cuerpo + cabeza + peinado una sola vez por postura y peinado.
  const formas = {};
  function forma(pose, pelo) {
    const k = pose + pelo; if (formas[k]) return formas[k];
    const c = F.poses[pose], P = [c, F.cabezas.cara, F.cabezas[pelo]], nv = P.reduce((s, g) => s + g.nv, 0), ni = P.reduce((s, g) => s + g.idx.length, 0);
    const pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 3), dat = new Uint8Array(nv * 2), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), m = c.cab; let v = 0, q = 0;
    P.forEach((g, j) => {
      for (let i = 0; i < g.nv; i++) {
        let x = g.pos[i * 3] / 1e4, y = g.pos[i * 3 + 1] / 1e4, z = g.pos[i * 3 + 2] / 1e4, a = g.nor[i * 3], b = g.nor[i * 3 + 1], d = g.nor[i * 3 + 2];
        if (j) { const e = 1.04; [x, y, z] = [m[0] + e * (m[3] * x + m[6] * y + m[9] * z), m[1] + e * (m[4] * x + m[7] * y + m[10] * z), m[2] + e * (m[5] * x + m[8] * y + m[11] * z)]; [a, b, d] = [m[3] * a + m[6] * b + m[9] * d, m[4] * a + m[7] * b + m[10] * d, m[5] * a + m[8] * b + m[11] * d]; }
        pos.set([x, y, z], (v + i) * 3); nor.set([a, b, d], (v + i) * 3);
      }
      dat.set(g.dat, v * 2); for (let i = 0; i < g.idx.length; i++) idx[q + i] = g.idx[i] + v; v += g.nv; q += g.idx.length;
    });
    return (formas[k] = { nv, dat, pos: new T.BufferAttribute(pos, 3), nor: new T.BufferAttribute(nor, 3, true), idx: new T.BufferAttribute(idx, 1) });
  }
  const lin = (h) => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
  const matFig = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, envMapIntensity: 0.55 });
  const geos = {};
  function geoFigura({ pose = "parado", col = "rojo", ap = 0 }) {
    const coach = pose === "entrenador" || pose === "carpeta", pelo = coach ? "gorra" : ESTILOS[ap % ESTILOS.length], k = [pose, col, ap].join();
    if (!geos[k]) {
      const f = forma(pose, pelo), c = COLORES[col] || col, rib = RIBETE[col] || "#f1f1ee", pielC = PIELES[[0, 1, 2, 0, 1, 3][ap % 6]], peloC = PELOS[[0, 1, 1, 3, 2, 1][ap % 6]], osc = "#17181b";
      const bota = ["#f2f2f0", "#17181b", "#e8452c", "#c9ee2b", "#2a6fe0", "#17181b"][ap % 6];
      const paleta = [pielC, c, coach ? (col === "negro" ? "#1b1c20" : "#1d1f25") : pose === "portero" ? (col === "negro" ? "#1b1c20" : c) : CORTO[col] || osc, pose === "portero" ? c : col === "blanco" ? "#f1f1ee" : c, coach ? "#e9e9e6" : bota, coach ? "#e2b04a" : rib, peloC, "#e9e4de", "#2b1a10", "#f3f3ef", col === "negro" ? "#1b1c20" : c, "#7a4a22", "#f7f6f1", coach ? "#f4f4f2" : "#26272b"].map(lin);
      const cc = new Uint16Array(f.nv * 3); for (let i = 0; i < f.nv; i++) { const p = paleta[f.dat[i * 2]], a = 0.3 + (0.7 * f.dat[i * 2 + 1]) / 255; for (let j = 0; j < 3; j++) cc[i * 3 + j] = p[j] * a * 65535; }
      const g = new T.BufferGeometry(); g.setAttribute("position", f.pos); g.setAttribute("normal", f.nor); g.setAttribute("color", new T.BufferAttribute(cc, 3, true)); g.setIndex(f.idx); geos[k] = g;
    }
    return geos[k];
  }
  function figura(it) { const m = new T.Mesh(geoFigura(it), matFig); m.castShadow = m.receiveShadow = true; const g = new T.Group(); g.add(m); return g; }
  // Cambia la postura sin rehacer la figura. «corre0…7»: ciclo de carrera (del 4 al 7, reflejados).
  function postura(grupo, it, pose) { const n = /^corre(\d)$/.exec(pose), e = n && n[1] > 3, m = grupo.children[0]; m.geometry = geoFigura({ ...it, pose: n ? "corre" + (n[1] % 4) : pose || it.pose }); m.scale.x = e ? -1 : 1; }

  // ---- materiales ----
  const mats = {};
  const pla = (c, r = 0.48, o = {}) => (mats[c + r + JSON.stringify(o)] ||= new T.MeshStandardMaterial({ color: c, roughness: r, envMapIntensity: 0.7, ...o }));
  const metal = (c) => pla(c, 0.32, { metalness: 0.55 });
  const me = (g, m) => { const x = new T.Mesh(g, m); x.castShadow = x.receiveShadow = true; return x; };
  const gr = (...h) => { const g = new T.Group(); if (h.length) g.add(...h); return g; };
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const tubo = (pts, r, m, cerrado = false, red = 0.06) => { // tubo con esquinas redondeadas
    const c = new T.CurvePath(), n = pts.length, P = pts.map((p) => V(...p)); let ant = P[0];
    if (n === 2) c.add(new T.LineCurve3(P[0], P[1]));
    else { const esq = (a, b, d) => { const q = Math.min(red, a.distanceTo(b) / 2, d.distanceTo(b) / 2); return [b.clone().lerp(a, q / b.distanceTo(a)), b.clone().lerp(d, q / b.distanceTo(d))]; };
      for (let i = 1; i < n - 1; i++) { const [a, b] = esq(P[i - 1], P[i], P[i + 1]); c.add(new T.LineCurve3(ant, a)); c.add(new T.QuadraticBezierCurve3(a, P[i], b)); ant = b; } c.add(new T.LineCurve3(ant, P[n - 1])); }
    return me(new T.TubeGeometry(c, n === 2 ? 1 : n * 14, r, 10, cerrado), m);
  };
  const torno = (p, m, s = 40) => me(new T.LatheGeometry(p.map(([a, b]) => new T.Vector2(a, b)), s), m);
  const cajaR = (w, h, d, r, m) => { const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r; s.absarc(x, y, r, 0, PI / 2); s.absarc(-x, y, r, PI / 2, PI); s.absarc(-x, -y, r, PI, PI * 1.5); s.absarc(x, -y, r, PI * 1.5, PI * 2); const b = Math.min(0.008, d / 4); return me(new T.ExtrudeGeometry(s, { depth: d - b * 2, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 6 }).translate(0, 0, -d / 2 + b), m); };

  const redes = {};
  function red(w, h, celda, col = "#f4f4f0", gros = 0.06) { // malla de red con transparencia real
    const k = col + gros; if (!redes[k]) { const c = lienzo(128, 128), g = c.getContext("2d"); g.clearRect(0, 0, 128, 128); g.strokeStyle = col; g.lineWidth = 128 * gros; for (const [a, b, d, e] of [[0, 0, 128, 0], [0, 128, 128, 128], [0, 0, 0, 128], [128, 0, 128, 128]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(d, e); g.stroke(); } const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; redes[k] = new T.MeshStandardMaterial({ map: t, transparent: true, side: T.DoubleSide, roughness: 0.9, depthWrite: false }); }
    const g = new T.PlaneGeometry(w, h, 8, 8), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w) / celda, (uv.getY(i) * h) / celda);
    const m = new T.Mesh(g, redes[k]); m.renderOrder = 5; return m;
  }
  const panelRed = (pts, celda, col, gros, comba = 0) => { // red entre 4 esquinas: abajo-izq, abajo-der, arriba-der, arriba-izq
    const [a, b, c, d] = pts.map((p) => V(...p)), m = red(1, 1, 1, col, gros), p = m.geometry.attributes.position, uv = m.geometry.attributes.uv, n = b.clone().sub(a).cross(d.clone().sub(a)).normalize(), w = a.distanceTo(b), h = a.distanceTo(d);
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, v = p.getY(i) + 0.5, q = a.clone().lerp(b, u).lerp(d.clone().lerp(c, u), v).addScaledVector(n, -comba * Math.sin(u * PI) * Math.sin(v * PI)); p.setXYZ(i, q.x, q.y, q.z); uv.setXY(i, (u * w) / celda, (v * h) / celda); }
    m.geometry.computeVertexNormals(); return m;
  };
  function porteria(w, h, fa, fb, r, col, celda, cRed) { // mira a +Z; línea de gol en z=0
    const m = pla(col, 0.34), x = w / 2, g = gr(tubo([[-x, 0, 0], [-x, h, 0], [x, h, 0], [x, 0, 0]], r, m, false, r * 1.6), tubo([[-x, r * 0.7, 0], [-x, r * 0.7, -fb], [x, r * 0.7, -fb], [x, r * 0.7, 0]], r * 0.62, m, false, 0.12));
    for (const s of [-x, x]) g.add(tubo([[s, h, 0], [s, h - r, -fa], [s, r, -fb]], r * 0.5, m, false, 0.2));
    g.add(panelRed([[x, 0, -fb], [-x, 0, -fb], [-x, h - r, -fa], [x, h - r, -fa]], celda, cRed, 0.07, -Math.min(0.14, w * 0.03)), panelRed([[-x, h, 0], [x, h, 0], [x, h - r, -fa], [-x, h - r, -fa]], celda, cRed, 0.07, 0.03));
    for (const s of [-x, x]) { g.add(panelRed([[s, 0, 0], [s, 0, -fb], [s, h - r, -fa], [s, h, 0]], celda, cRed, 0.07)); }
    return g;
  }
  const conoG = (h, r0, r1, base, col, franja) => { const m = pla(col, 0.5, { side: T.DoubleSide }), g = gr(torno([[r0, 0.018], [r0 * 0.97, 0.03], [r1, h - 0.008], [r1 * 0.8, h], [r1 * 0.5, h - 0.02]], m)); g.add(cajaR(base, base, 0.018, base * 0.14, m).rotateX(-PI / 2).translateZ(0.01)); if (franja) { const a = 0.45, b = 0.68, R = (t) => r0 * 0.97 + (r1 - r0 * 0.97) * t + 0.002; g.add(torno([[R(a), 0.03 + (h - 0.03) * a], [R(b), 0.03 + (h - 0.03) * b]], pla("#f3f3f0", 0.35))); } return g; };
  const goma = pla("#1c1d20", 0.85);

  const MATERIAL = {
    conoalto: { n: "Cono alto", col: "naranja", r: 0.2, fila: 1.5, f: (c) => conoG(0.5, 0.115, 0.028, 0.29, c, 1) },
    cono: { n: "Cono pequeño", col: "naranja", r: 0.15, fila: 1, f: (c) => conoG(0.23, 0.07, 0.02, 0.17, c) },
    plato: { n: "Cono chino", col: "amarillo", r: 0.13, fila: 1, f: (c) => gr(torno([[0.1, 0.002], [0.098, 0.008], [0.04, 0.052], [0.028, 0.05], [0.03, 0.046], [0.092, 0.004]], pla(c, 0.5, { side: T.DoubleSide }))) },
    valla: { n: "Valla baja", col: "amarillo", r: 0.28, fila: 1, giro: 0, f: (c) => valla(0.5, 0.22, c) },
    vallaalta: { n: "Valla alta", col: "rojo", r: 0.5, fila: 1.5, f: (c) => valla(0.9, 0.62, c, 1) },
    pica: { n: "Pica", col: "amarillo", r: 0.2, fila: 1.5, f: (c) => gr(me(new T.CylinderGeometry(0.0165, 0.0165, 1.6, 14).translate(0, 0.86, 0), pla(c, 0.35)), me(new T.SphereGeometry(0.019, 12, 8).translate(0, 1.66, 0), pla(c, 0.35)), torno([[0.135, 0], [0.135, 0.022], [0.12, 0.04], [0.045, 0.07], [0.03, 0.11], [0.018, 0.112]], goma)) },
    aro: { n: "Aro", col: "azul", r: 0.33, fila: 0.75, f: (c) => gr(me(new T.TorusGeometry(0.3, 0.019, 10, 56).rotateX(PI / 2).translate(0, 0.02, 0), pla(c, 0.35))) },
    escalera: { n: "Escalera", col: "amarillo", r: 0.8, caja: [0.5, 4], f: (c) => { const g = gr(), cinta = pla("#202124", 0.9); for (const s of [-1, 1]) g.add(me(new T.BoxGeometry(0.035, 0.006, 4).translate(s * 0.235, 0.006, 0), cinta)); for (let i = 0; i < 10; i++) g.add(me(new T.BoxGeometry(0.48, 0.011, 0.034).translate(0, 0.012, -1.96 + (i * 3.92) / 9), pla(c, 0.4))); return g; } },
    rebotered: { n: "Reboteador de red", col: "negro", r: 0.7, caja: [1.5, 1], f: (c) => { const m = metal(c === "#1b1c20" ? "#2a2c31" : c), a = 0.28, h = 1.02, w = 0.74, z = h * Math.tan(a), g = gr(tubo([[0, 0.03, 0], [-w, 0.03, 0], [-w, h, -z], [w, h, -z], [w, 0.03, 0], [0, 0.03, 0]], 0.02, m, false, 0.08)); for (const s of [-w, w]) g.add(tubo([[s, h * 0.86, -z * 0.86], [s, 0.02, -0.82], [s, 0.02, 0.02]], 0.015, m, false, 0.06)); g.add(tubo([[-w, 0.02, -0.8], [w, 0.02, -0.8]], 0.014, m), panelRed([[-w + 0.06, 0.1, -0.02], [w - 0.06, 0.1, -0.02], [w - 0.06, h - 0.06, -z + 0.02], [-w + 0.06, h - 0.06, -z + 0.02]], 0.052, "#f7f7f3", 0.16)); const mu = pla("#d9d9d4", 0.5); for (let i = 0; i <= 12; i++) for (const t of [0, 1]) { const x = -w + 0.03 + (i / 12) * (w * 2 - 0.06), y = t ? h - 0.03 : 0.065; g.add(me(new T.CylinderGeometry(0.0055, 0.0055, 0.07, 6).translate(x, y, t ? -z + 0.01 : -0.01), mu)); } return g; } },
    reboteplano: { n: "Reboteador plano", col: "azul", r: 0.6, caja: [1.8, 0.5], f: (c) => { const g = gr(), p = cajaR(1.8, 0.42, 0.05, 0.03, pla("#eceae4", 0.35)); p.position.set(0, 0.235, 0); p.rotation.x = -0.1; g.add(p); const b = cajaR(1.84, 0.06, 0.07, 0.02, pla(c, 0.4)); b.position.set(0, 0.44, -0.021); g.add(b); const b2 = cajaR(1.84, 0.05, 0.07, 0.02, pla(c, 0.4)); b2.position.set(0, 0.035, 0.02); g.add(b2); for (const s of [-0.7, 0.7]) g.add(tubo([[s, 0.4, -0.04], [s, 0.018, -0.36], [s, 0.018, 0]], 0.016, metal("#3a3d43"), false, 0.05)); return g; } },
    minip: { n: "Miniportería", col: "blanco", r: 0.75, caja: [1.5, 0.8], f: (c) => porteria(1.5, 1, 0.28, 0.75, 0.027, c, 0.075, "#f4f4f0") },
    porteria3: { n: "Portería 3 × 2", col: "blanco", r: 1.2, caja: [3, 1.1], f: (c) => porteria(3, 2, 0.6, 1.1, 0.04, c, 0.1, "#f4f4f0") },
    porteria8: { n: "Portería fútbol 8", col: "blanco", r: 2, caja: [6, 1.6], f: (c) => porteria(6, 2, 0.8, 1.6, 0.05, c, 0.12, "#f4f4f0") },
    porteria11: { n: "Portería grande", col: "blanco", r: 2.4, caja: [7.32, 2], f: (c) => porteria(7.32, 2.44, 1, 2, 0.06, c, 0.12, "#f4f4f0") },
    muneco: { n: "Muñeco de barrera", col: "azul", r: 0.3, fila: 0.8, f: (c) => { const s = new T.Shape(); s.moveTo(-0.13, 0.12); s.lineTo(-0.2, 0.75); s.bezierCurveTo(-0.22, 0.95, -0.27, 1.15, -0.24, 1.36); s.bezierCurveTo(-0.22, 1.46, -0.12, 1.47, -0.07, 1.5); s.bezierCurveTo(-0.06, 1.53, -0.11, 1.57, -0.11, 1.66); s.bezierCurveTo(-0.11, 1.83, 0.11, 1.83, 0.11, 1.66); s.bezierCurveTo(0.11, 1.57, 0.06, 1.53, 0.07, 1.5); s.bezierCurveTo(0.12, 1.47, 0.22, 1.46, 0.24, 1.36); s.bezierCurveTo(0.27, 1.15, 0.22, 0.95, 0.2, 0.75); s.lineTo(0.13, 0.12); s.closePath(); for (const [x, y, w, h] of [[0, 0.5, 0.055, 0.22], [0, 1.1, 0.1, 0.17]]) { const o = new T.Path(); o.absellipse(x, y, w, h, 0, PI * 2); s.holes.push(o); } const g = gr(me(new T.ExtrudeGeometry(s, { depth: 0.035, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3, curveSegments: 16 }).translate(0, 0, -0.018), pla(c, 0.42))); const b = cajaR(0.5, 0.34, 0.05, 0.08, goma); b.rotation.x = -PI / 2; b.position.y = 0.026; g.add(b, me(new T.CylinderGeometry(0.02, 0.02, 0.2, 10).translate(0, 0.1, 0), metal("#8a8d92"))); return g; } },
  };
  function valla(w, h, c, alta) { const m = pla(c, 0.38), x = w / 2, g = gr(tubo([[-x, 0.014, 0.14], [-x, 0.014, 0], [-x, h, 0], [x, h, 0], [x, 0.014, 0], [x, 0.014, 0.14]], alta ? 0.016 : 0.0125, m, false, 0.05)); for (const s of [-x, x]) g.add(tubo([[s, 0.014, 0.14], [s, 0.014, -0.14]], alta ? 0.016 : 0.0125, m)); if (alta) g.add(tubo([[-x, h * 0.55, 0], [x, h * 0.55, 0]], 0.0125, pla("#f3f3f0", 0.4))); return g; }

  // ---- balones ----
  const FI = (1 + Math.sqrt(5)) / 2, N = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
  const P12 = []; for (const a of [-1, 1]) for (const b of [-FI, FI]) P12.push(N([0, a, b]), N([a, b, 0]), N([b, 0, a]));
  const P20 = []; for (const a of [-1, 1]) for (const b of [-1, 1]) { for (const c of [-1, 1]) P20.push(N([a, b, c])); P20.push(N([a / FI, 0, b * FI]), N([0, a * FI, b / FI]), N([a * FI, b / FI, 0])); }
  const texBal = {};
  function pielBalon(tipo) {
    if (texBal[tipo]) return texBal[tipo];
    const W = 512, H = 256, c = lienzo(W, H), g = c.getContext("2d"), im = g.createImageData(W, H), d = im.data, hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const E = { clasico: ["#f6f6f3", "#16171a", "#8d8e8c"], blanco: ["#f7f7f4", "#f7f7f4", "#a7a9ab", "#1f5fc4", "#e0452f"], amarillo: ["#f4ec2a", "#f4ec2a", "#8f8a14", "#1a1b1f", "#e33f87"], naranja: ["#ff7a1c", "#ff7a1c", "#8d3d06", "#1a1b1f", "#f5f5f0"], negro: ["#1b1c20", "#e2b04a", "#55565a"] }[tipo].map(hx);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const th = (y + 0.5) / H * PI, ph = (x + 0.5) / W * PI * 2, v = [-Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th)]; let a = -9, b = -9, q = 0;
      P12.forEach((p) => { const s = (v[0] * p[0] + v[1] * p[1] + v[2] * p[2]) - 0.0; if (s > a) { b = a; a = s; q = 0; } else if (s > b) b = s; });
      P20.forEach((p) => { const s = (v[0] * p[0] + v[1] * p[1] + v[2] * p[2]) * 1.0266; if (s > a) { b = a; a = s; q = 1; } else if (s > b) b = s; });
      const cost = a - b < 0.011; let col = cost ? E[2] : q ? E[0] : E[1];
      if (!cost && E[3] && !q) { const r = Math.acos(Math.min(1, a)); if (r < 0.3 && r > 0.2) col = E[3]; else if (r < 0.13) col = E[4]; }
      const i = (y * W + x) * 4; d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
    }
    g.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return (texBal[tipo] = t);
  }
  function rugosa(base, linea, modo) { const c = lienzo(512, 256), g = c.getContext("2d"), r = semilla(5); g.fillStyle = base; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 9000; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,.10)" : "rgba(0,0,0,.10)"; g.fillRect(r() * 512, r() * 256, 1.6, 1.6); } g.strokeStyle = linea; g.lineWidth = modo === "fit" ? 2 : 6; g.beginPath(); if (modo === "tenis") for (const f of [0, 1]) for (let x = 0; x <= 512; x += 4) { const y = 128 + (f ? 1 : -1) * (46 + 34 * Math.sin((x / 512) * PI * 4)); x ? g.lineTo(x, y) : g.moveTo(x, y); } else if (modo === "fit") for (let y = 20; y < 256; y += 13) { g.moveTo(0, y); g.lineTo(512, y); } else { g.moveTo(0, 128); g.lineTo(512, 128); for (const x of [0, 256, 512]) { g.moveTo(x, 0); g.lineTo(x, 256); } } g.stroke(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
  const bola = (r, map, rough) => { const k = "b" + r + map.uuid; mats[k] ||= new T.MeshStandardMaterial({ map, roughness: rough, envMapIntensity: 0.8 }); const m = me(new T.SphereGeometry(r, 36, 24), mats[k]); m.position.y = r; m.rotation.set(0.5, 0.7, 0.3); return m; };
  const fut = (t, r = 0.11) => bola(r, pielBalon(t), 0.38), memo = {}, una = (k, f) => (memo[k] ||= f());
  const BALON = {
    blanco: { n: "Balón blanco", r: 0.13, f: () => gr(fut("blanco")) }, clasico: { n: "Balón clásico", r: 0.13, f: () => gr(fut("clasico")) },
    amarillo: { n: "Balón amarillo", r: 0.13, f: () => gr(fut("amarillo")) }, naranja: { n: "Balón naranja", r: 0.13, f: () => gr(fut("naranja")) }, negro: { n: "Balón negro", r: 0.13, f: () => gr(fut("negro")) },
    monton: { n: "Montón de balones", r: 0.4, f: () => { const g = gr(), t = ["blanco", "clasico", "amarillo", "blanco", "clasico", "blanco", "amarillo"]; [[0, 0], [0.225, 0.02], [-0.22, 0.05], [0.1, 0.21], [-0.13, 0.23], [0.02, -0.225]].forEach(([x, z], i) => { const b = fut(t[i]); b.position.set(x, 0.11, z); b.rotation.set(i, i * 2, i * 3); g.add(b); }); const a = fut("blanco"); a.position.set(0.01, 0.285, 0.1); a.rotation.set(1, 2, 0); g.add(a); return g; } },
    tenis: { n: "Pelota de tenis", r: 0.09, f: () => gr(bola(0.034, una("te", () => rugosa("#cfe32f", "#f5f5ee", "tenis")), 0.95)) },
    medicinal: { n: "Balón medicinal", r: 0.17, f: () => gr(bola(0.145, una("md", () => rugosa("#2b2d32", "#c8102e", "med")), 0.7)) },
    fitball: { n: "Fitball", r: 0.36, f: () => gr(bola(0.325, una("fi", () => rugosa("#2f6fd0", "#2862ba", "fit")), 0.3)) },
  };

  // ---- fichas: las de pizarra táctica, con volumen. Son jugadores con otra forma. ----
  const FICHAS = { ficha: "Ficha", fichadir: "Con dirección", fichapie: "De pie", peon: "Peón" }, esFicha = (it) => it.t === "jug" && it.pose in FICHAS;
  const TINTA = { amarillo: 1, blanco: 1, fluor: 1, celeste: 1, naranja: 1, gris: 1, rosa: 1 }, nums = {};
  const enFicha = (it) => esFicha(it) && it.pose !== "peon" && !!it.txt && it.txt.length <= 3; // el número va pintado; los nombres, en etiqueta
  function numero(txt, col) {
    const k = txt + "|" + !!TINTA[col]; if (nums[k]) return nums[k];
    const c = lienzo(256, 256), g = c.getContext("2d"); g.fillStyle = TINTA[col] ? "#17181b" : "#ffffff"; g.textAlign = "center"; g.textBaseline = "alphabetic"; let p = 190; do g.font = `800 ${p}px Outfit, sans-serif`; while (g.measureText(txt).width > 216 && (p -= 8) > 40);
    const q = g.measureText(txt); g.fillText(txt, 128, 128 + (q.actualBoundingBoxAscent - q.actualBoundingBoxDescent) / 2); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    return (nums[k] = new T.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.4, envMapIntensity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  }
  const planoN = new T.PlaneGeometry(1, 1), planoS = new T.PlaneGeometry(1, 1).rotateX(-PI / 2), _p = new T.Vector3(), _q = new T.Quaternion(), _e = new T.Vector3(), _d = new T.Vector3(), EY = new T.Vector3(0, 1, 0);
  function tumbado(it, y, l) { // número tumbado sobre la ficha: siempre se lee derecho desde la cámara
    const m = new T.Mesh(planoS, numero(it.txt, it.col)); m.position.y = y; m.scale.setScalar(l); m.renderOrder = 4; m.receiveShadow = true;
    m.onBeforeRender = (r, s, cam) => { m.matrixWorld.decompose(_p, _q, _e); _d.setFromMatrixColumn(cam.matrixWorld, 0); m.matrixWorld.compose(_p, _q.setFromAxisAngle(EY, Math.atan2(-_d.z, _d.x)), _e); }; return m;
  }
  function ficha(it) {
    const c = COLORES[it.col] || it.col, cuerpo = pla(c, 0.5, { envMapIntensity: 0.32 }), aro = pla(TINTA[it.col] ? "#1d1e22" : "#f4f4f0", 0.5), n = enFicha(it);
    if (it.pose === "peon") return gr(torno([[0, 0], [0.34, 0], [0.36, 0.03], [0.36, 0.1], [0.33, 0.14], [0.27, 0.17], [0.2, 0.25], [0.155, 0.4], [0.135, 0.6], [0.14, 0.72], [0.2, 0.76], [0.21, 0.79], [0.2, 0.82], [0.12, 0.85], [0, 0.86]], cuerpo, 56), torno([[0.362, 0.045], [0.368, 0.055], [0.368, 0.08], [0.362, 0.09]], aro, 56), me(new T.SphereGeometry(0.235, 40, 28).translate(0, 1.04, 0), cuerpo));
    if (it.pose === "fichapie") {
      const g = gr(torno([[0, 0], [0.4, 0], [0.42, 0.025], [0.42, 0.07], [0.39, 0.1], [0.12, 0.13], [0, 0.13]], cuerpo, 56)), y = 0.62;
      g.add(torno([[0, -0.06], [0.48, -0.06], [0.515, -0.035], [0.515, 0.035], [0.48, 0.06], [0, 0.06]], cuerpo, 64).rotateX(PI / 2).translateY(0)); g.children[1].position.y = y;
      for (const s of [1, -1]) { const a = me(new T.RingGeometry(0.42, 0.455, 64), aro); a.castShadow = false; a.position.set(0, y, s * 0.0625); if (s < 0) a.rotation.y = PI; g.add(a); if (n) { const m = new T.Mesh(planoN, numero(it.txt, it.col)); m.scale.setScalar(0.84); m.position.set(0, y, s * 0.064); if (s < 0) m.rotation.y = PI; m.renderOrder = 4; g.add(m); } }
      return g;
    }
    const h = 0.19, g = gr();
    if (it.pose === "fichadir") { // gota: la punta marca hacia dónde mira
      const R = 0.49, D = 0.88, a = Math.acos(R / D), s = new T.Shape(); s.absarc(0, 0, R, PI / 2 + a, PI / 2 - a + PI * 2); s.lineTo(0.05, D - 0.06); s.quadraticCurveTo(0, D, -0.05, D - 0.06); s.closePath();
      g.add(me(new T.ExtrudeGeometry(s, { depth: h - 0.07, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 5, curveSegments: 48 }).rotateX(PI / 2).translate(0, h - 0.035, 0), cuerpo));
    } else g.add(torno([[0, 0], [0.5, 0], [0.54, 0.02], [0.55, 0.05], [0.55, h - 0.05], [0.535, h - 0.015], [0.5, h], [0.45, h], [0, h]], cuerpo, 72), torno([[0.551, 0.075], [0.557, 0.083], [0.557, 0.107], [0.551, 0.115]], aro, 72));
    const a = me(new T.RingGeometry(0.43, 0.465, 72).rotateX(-PI / 2).translate(0, h + 0.003, 0), aro); a.castShadow = false; g.add(a); if (n) g.add(tumbado(it, h + 0.005, 0.86)); g.scale.setScalar(1.18); return gr(g);
  }

  function crear(it) {
    if (it.t === "jug") return esFicha(it) ? ficha(it) : figura(it);
    if (it.t === "mat") return MATERIAL[it.m].f(COLORES[it.col] || it.col);
    const g = BALON[it.m].f(); const s = /* algo mayores que el tamaño real, para que se lean */ it.m === "tenis" ? 1.8 : ["fitball", "monton"].includes(it.m) ? 1.1 : 1.35; const h = gr(g); g.scale.setScalar(s); return h;
  }
  const radio = (it) => (esFicha(it) ? (it.pose === "peon" ? 0.4 : it.pose === "fichapie" ? 0.56 : 0.66) : it.t === "jug" ? 0.36 : it.t === "mat" ? MATERIAL[it.m].r : BALON[it.m].r * 1.3);
  const alto = (it) => (esFicha(it) ? { fichapie: 1.14, peon: 1.28 }[it.pose] || 0.2 : it.t === "jug" ? 1.8 : it.t === "bal" ? 0.3 : { conoalto: 0.5, pica: 1.65, muneco: 1.8, vallaalta: 0.62, rebotered: 1, minip: 1, porteria3: 2, porteria8: 2, porteria11: 2.44, reboteplano: 0.45 }[it.m] || 0.25);
  window.Modelos = { cargar, crear, postura, preparar: geoFigura, radio, alto, FICHAS, esFicha, enFicha, COLORES, MATERIAL, BALON, porteria };
})();

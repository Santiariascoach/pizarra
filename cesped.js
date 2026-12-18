// Césped realista y líneas del campo. Expone window.Cesped.
(() => {
  const semilla = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const lienzo = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };

  // Briznas dibujadas una a una; el borde encaja para poder repetir la textura.
  function briznas() {
    const N = 1024, c = lienzo(N, N), g = c.getContext("2d"), r = semilla(7);
    g.fillStyle = "#2f5a24"; g.fillRect(0, 0, N, N);
    const capas = [[9000, 18, 32, 0.9], [15000, 30, 46, 0.8], [15000, 43, 62, 0.75], [5000, 56, 78, 0.55]];
    for (const [n, l0, l1, al] of capas) for (let i = 0; i < n; i++) {
      const x = r() * N, y = r() * N, a = r() * Math.PI * 2, l = 9 + r() * 17, k = (r() - 0.5) * 9;
      const seca = r() < 0.035, h = seca ? 56 + r() * 8 : 88 + r() * 24, s = seca ? 34 : 36 + r() * 22, L = l0 + r() * (l1 - l0);
      g.strokeStyle = `hsla(${h},${s}%,${L * 0.86}%,${al})`; g.lineWidth = 1 + r() * 1.6; g.lineCap = "round";
      const dx = Math.cos(a) * l, dy = Math.sin(a) * l;
      for (const ox of x < 30 ? [0, N] : x > N - 30 ? [0, -N] : [0]) for (const oy of y < 30 ? [0, N] : y > N - 30 ? [0, -N] : [0]) {
        g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + dx * 0.5 - dy * k * 0.03, y + oy + dy * 0.5 + dx * k * 0.03, x + ox + dx, y + oy + dy); g.stroke();
      }
    }
    return c;
  }
  // Manchas suaves (nubes) repetibles para que el verde no sea plano.
  function nubes() {
    const N = 256, c = lienzo(N, N), g = c.getContext("2d"), im = g.createImageData(N, N), r = semilla(21), val = new Float32Array(N * N);
    for (const [f, a] of [[4, 0.4], [8, 0.27], [16, 0.17], [32, 0.1], [64, 0.06]]) {
      const t = Array.from({ length: f * f }, () => r()), s = (v) => v * v * (3 - 2 * v);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = (x / N) * f, v = (y / N) * f, i = u | 0, j = v | 0, p = s(u - i), q = s(v - j), i1 = (i + 1) % f, j1 = (j + 1) % f; val[y * N + x] += a * ((t[j * f + i] * (1 - p) + t[j * f + i1] * p) * (1 - q) + (t[j1 * f + i] * (1 - p) + t[j1 * f + i1] * p) * q); }
    }
    for (let i = 0; i < N * N; i++) { im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = Math.max(0, Math.min(255, (val[i] - 0.5) * 420 + 128)); im.data[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0); return c;
  }

  // ---- campos: medidas reales en metros, origen en el centro de la zona visible ----
  // dibujar(p): p.linea, p.rect, p.arco, p.punto, p.desgaste · porterias: [x, z, giro, tipo]
  const f11 = (p, L, A) => { // campo entero a lo largo de X
    p.rect(-L / 2, -A / 2, L, A); p.linea(0, -A / 2, 0, A / 2); p.arco(0, 0, 9.15, 0, 360); p.punto(0, 0); p.desgaste(0, 0, 4, 0.25);
    for (const s of [-1, 1]) { const x = (s * L) / 2; p.rect(s < 0 ? x : x - 16.5, -20.16, 16.5, 40.32); p.rect(s < 0 ? x : x - 5.5, -9.16, 5.5, 18.32); p.punto(x - s * 11, 0); p.arco(x - s * 11, 0, 9.15, s < 0 ? -53 : 127, s < 0 ? 53 : 233); p.desgaste(x - s * 2.2, 0, 4.4, 0.75); p.desgaste(x - s * 11, 0, 1.6, 0.4); for (const t of [-1, 1]) { const a = s < 0 ? (t < 0 ? 0 : -90) : t < 0 ? 90 : 180; p.arco(x, (t * A) / 2, 1, a, a + 90); } }
  };
  const area11 = (p, z, A) => { // portería arriba (z negativa)
    p.rect(-20.16, z, 40.32, 16.5); p.rect(-9.16, z, 18.32, 5.5); p.punto(0, z + 11); p.arco(0, z + 11, 9.15, 37, 143); p.desgaste(0, z + 2.2, 4.4, 0.75); p.desgaste(0, z + 11, 1.6, 0.4);
    for (const s of [-1, 1]) p.arco((s * A) / 2, z, 1, s < 0 ? 0 : 90, s < 0 ? 90 : 180);
  };
  const f8 = (p, L, A) => {
    p.rect(-L / 2, -A / 2, L, A); p.linea(0, -A / 2, 0, A / 2); p.arco(0, 0, 6, 0, 360); p.punto(0, 0);
    for (const s of [-1, 1]) { const x = (s * L) / 2; p.rect(s < 0 ? x : x - 9, -12, 9, 24); p.rect(s < 0 ? x : x - 3, -6, 3, 12); p.punto(x - s * 9, 0); p.desgaste(x - s * 1.8, 0, 3.4, 0.7); p.linea(x - s * 12, -A / 2, x - s * 12, A / 2, 0.06, 0.5); }
  };
  const CAMPOS = {
    f11: { n: "Campo entero", w: 105, h: 68, m: 2, esc: 2.7, porterias: [[-52.5, 0, 90, "f11"], [52.5, 0, -90, "f11"]], d: (p) => f11(p, 105, 68) },
    medio: { n: "Medio campo", w: 68, h: 52.5, m: 1.5, esc: 2.15, porterias: [[0, -26.25, 0, "f11"]], d: (p) => { p.rect(-34, -26.25, 68, 52.5); area11(p, -26.25, 68); p.arco(0, 26.25, 9.15, 180, 360); p.punto(0, 26.25); } },
    area: { n: "Área y frontal", w: 46, h: 28, m: 1.5, esc: 1.65, porterias: [[0, -14, 0, "f11"]], d: (p) => { p.linea(-34, -14, 34, -14); p.linea(-34, -14, -34, 40); p.linea(34, -14, 34, 40); area11(p, -14, 68); } },
    f8: { n: "Fútbol 8", w: 60, h: 40, m: 1.5, esc: 2.1, porterias: [[-30, 0, 90, "f8"], [30, 0, -90, "f8"]], d: (p) => f8(p, 60, 40) },
    mf8: { n: "Medio de fútbol 8", w: 40, h: 30, m: 1, esc: 1.6, porterias: [[0, -15, 0, "f8"]], d: (p) => { const z = -15; p.rect(-20, z, 40, 30); p.rect(-12, z, 24, 9); p.rect(-6, z, 12, 3); p.punto(0, z + 9); p.linea(-20, z + 12, 20, z + 12, 0.06, 0.5); p.arco(0, 15, 6, 180, 360); p.punto(0, 15); p.desgaste(0, z + 1.8, 3.4, 0.7); } },
    banda: { n: "Carril de banda", w: 52.5, h: 24, m: 1.5, esc: 1.7, porterias: [], d: (p) => { p.linea(-26.25, 12, 26.25, 12); p.linea(-26.25, -56, -26.25, 12); p.linea(26.25, -56, 26.25, 12); p.rect(9.75, -42.16, 16.5, 40.32); p.arco(26.25, 12, 1, 180, 270); } },
    v60: { n: "Zona verde 60 × 40", w: 60, h: 40, m: 1, esc: 2.1, libre: 1 },
    v40: { n: "Zona verde 40 × 26", w: 40, h: 26, m: 1, esc: 1.75, libre: 1 },
    v25: { n: "Zona verde 25 × 16", w: 25, h: 16, m: 0.6, esc: 1.4, libre: 1 },
    v15: { n: "Zona verde 15 × 10", w: 15, h: 10, m: 0.4, esc: 1, libre: 1 },
  };

  function marcas(campo, ren) { // textura: rojo = pintura, verde = desgaste
    const lado = Math.max(campo.w, campo.h) + 16, MX = Math.min(4096, ren.capabilities.maxTextureSize), c = lienzo(MX, MX), g = c.getContext("2d"), e = MX / lado, X = (x) => (x + lado / 2) * e;
    g.fillStyle = "#000"; g.fillRect(0, 0, MX, MX); g.globalCompositeOperation = "lighter";
    const rad = Math.PI / 180, tz = (w = 0.12, a = 1) => { g.strokeStyle = `rgba(255,0,0,${a})`; g.lineWidth = Math.max(w * e, 1.6); };
    const trazos = [];
    const p = {
      linea: (a, b, c2, d, w, al) => trazos.push(() => { tz(w, al); g.beginPath(); g.moveTo(X(a), X(b)); g.lineTo(X(c2), X(d)); g.stroke(); }),
      rect: (a, b, w, h) => trazos.push(() => { tz(); g.strokeRect(X(a), X(b), w * e, h * e); }),
      arco: (x, z, r, a, b) => trazos.push(() => { tz(); g.beginPath(); g.arc(X(x), X(z), r * e, a * rad, b * rad); g.stroke(); }),
      punto: (x, z) => trazos.push(() => { g.fillStyle = "#f00"; g.beginPath(); g.arc(X(x), X(z), 0.13 * e, 0, 7); g.fill(); }),
      desgaste: (x, z, r, a) => { for (let i = 0; i < 9; i++) { const s = semilla(i * 13 + (x * 7) | 0), px = X(x + (s() - 0.5) * r), pz = X(z + (s() - 0.5) * r * 1.2), R = r * e * (0.4 + s() * 0.6), gr = g.createRadialGradient(px, pz, 0, px, pz, R); gr.addColorStop(0, `rgba(0,255,0,${a * 0.22})`); gr.addColorStop(1, "rgba(0,255,0,0)"); g.fillStyle = gr; g.fillRect(px - R, pz - R, R * 2, R * 2); } },
    };
    campo.d?.(p); g.globalCompositeOperation = "lighten"; trazos.forEach((t) => t());
    const t = new THREE.CanvasTexture(c); t.flipY = false; t.anisotropy = 8; t.userData = { lado }; return t;
  }

  function crear(ren) {
    const tex = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = ren.capabilities.getMaxAnisotropy(); if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
    const u = { tB: { value: tex(briznas(), true) }, tN: { value: tex(nubes()) }, tM: { value: null }, uLado: { value: 100 }, uCampo: { value: new THREE.Vector4() }, uCorte: { value: 1 }, uPaso: { value: 5.25 }, uHay: { value: 0 } };
    const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, envMapIntensity: 0.35 });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vM;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvM=(modelMatrix*vec4(position,1.)).xyz;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vM;uniform sampler2D tB,tN,tM;uniform float uLado,uCorte,uPaso,uHay;uniform vec4 uCampo;")
        .replace("#include <map_fragment>", `
        vec2 q=vM.xz; mat2 R1=mat2(.8,.6,-.6,.8), R2=mat2(.28,.96,-.96,.28);
        vec3 b1=texture2D(tB,q/2.1).rgb, b2=texture2D(tB,(R1*q)/5.7).rgb, b3=texture2D(tB,(R2*q)/17.).rgb;
        float n1=texture2D(tN,q/41.).r, n2=texture2D(tN,(R1*q)/13.).r, n3=texture2D(tN,(R2*q)/3.7).r;
        vec3 med=vec3(.055,.105,.030);
        vec3 col=b1*mix(vec3(1.),b2/med,.42)*mix(vec3(1.),b3/med,.22);
        float lum=dot(b1,vec3(.3,.6,.1))/.085;
        col*=.80+.22*n1+.20*n2+.16*n3;
        col=mix(col,col*vec3(1.15,1.03,.78),smoothstep(.5,.95,n2*.6+n1*.5)*.5);
        float borde=(n3-.5)*.22+(lum-1.)*.05;
        vec2 c0=(q-uCampo.xy+borde)/uPaso; vec2 f=abs(fract(c0*.5)-.5)*4.-1.; vec2 w=fwidth(c0)*1.5+.05; vec2 st=smoothstep(-w,w,f);
        float fr=uCorte<.5?.5:uCorte<1.5?st.x:uCorte<2.5?abs(st.x-st.y):st.y;
        col*=mix(vec3(.86,.89,.86),vec3(1.15,1.12,1.08),fr);
        if(uHay>.5){
          vec2 uvM=q/uLado+.5; vec4 mk=texture2D(tM,uvM); float dentro=step(0.,uvM.x)*step(0.,uvM.y)*step(uvM.x,1.)*step(uvM.y,1.);
          float tierra=smoothstep(.18,.85,mk.g*dentro*1.5*(.45+n3*.8)+(1.-lum)*.10*mk.g);
          col=mix(col,vec3(.185,.145,.072)*(.62+.5*lum),tierra*.62);
          float pin=mk.r*dentro; float cubre=clamp(pin*(.74+.22*lum+.20*n3),0.,1.);
          col=mix(col,vec3(1.30,1.38,1.28)*(.72+.26*clamp(lum,0.,1.5)),cubre*.94);
        }
        diffuseColor.rgb=mix(vec3(dot(col,vec3(.3,.6,.1))),col,.86)*vec3(.60,.56,.60);`);
    };
    const malla = new THREE.Mesh(new THREE.PlaneGeometry(600, 600).rotateX(-Math.PI / 2), m); malla.receiveShadow = true;
    const cache = {};
    return {
      malla,
      pon(id, corte) {
        const c = CAMPOS[id]; u.uCorte.value = corte; u.uHay.value = c.d ? 1 : 0;
        u.uPaso.value = c.libre ? Math.max(2, c.w / 12) : id === "f11" ? 5.25 : id === "medio" ? 5.25 : c.w > 45 ? 4.4 : 3.5;
        u.uCampo.value.set(-c.w / 2, -c.h / 2, c.w, c.h);
        if (c.d) { if (cache.id !== id) { cache.t?.dispose(); cache.t = marcas(c, ren); cache.id = id; } u.tM.value = cache.t; u.uLado.value = cache.t.userData.lado; } else if (!u.tM.value) u.tM.value = u.tN.value;
      },
    };
  }
  window.Cesped = { CAMPOS, crear, semilla, lienzo };
})();

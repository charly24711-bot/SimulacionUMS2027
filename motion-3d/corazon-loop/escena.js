// Beating anatomical heart — seamless 10 s loop for a website hero background.
// Pure black background (luma-keyed on the site): no floor, no gradient, no grain, no vignette, no text.
// 72 BPM -> 12 beats in 10 s. Every animated value is periodic with period 10 s (or a divisor).

export const ajustes = {
  duracion: 10, formato: '1:1', fps: 30,
  post: {
    tonemap: 'aces', exposicion: 1.08,
    bloom: { fuerza: 0.45, radio: 0.5, umbral: 1.35 },
    ao: { fuerza: 0.9, radio: 0.25 },
    dof: { apertura: 0.35, max: 10 },
    grano: 0, vineta: 0, aberracion: 0,
    grado: { contraste: 1.05, saturacion: 1.06, temperatura: 0, sombras: '#000000', luces: '#000000', mezcla: 0 },
  },
};

export function crear(THREE, ctx) {
  const { escena } = ctx;
  // ---- Closed palette ----
  const RUBY_D = '#5c0610', RUBY = '#7a0a14', RUBY_L = '#b3121f', GOLD = '#e2c275', ART = '#ff3b48', VEIN = '#3a0716';
  const TAU = Math.PI * 2, LOOP = 10, BEAT = LOOP / 12;

  ctx.fondo('#000000');
  ctx.entornoEstudio({
    fondo: '#000000', suelo: '#000000', intensidad: 1.0,
    paneles: [
      { pos: [-5, 5, 6], tam: [4, 4], color: '#fff1e0', fuerza: 2.6 },   // key softbox (top-left front)
      { pos: [6, 2, 4], tam: [0.8, 8], color: '#ffffff', fuerza: 2.2 },  // thin strip -> specular line
      { pos: [-6, 1, -5], tam: [1.2, 8], color: GOLD, fuerza: 3.2 },     // warm rim reflection
      { pos: [6, 1, -5], tam: [1.2, 8], color: '#ff4a64', fuerza: 3.0 }, // crimson rim reflection
      { pos: [0, 9, 0], tam: [5, 5], color: '#dfe8ff', fuerza: 1.0 },    // cool top
    ],
  });

  // ---- Lights ----
  const C = [0, 0.3, 0];
  ctx.luces.producto({ centro: C, direccion: [-3.2, 5.5, 5], fuerzaClave: 4.2, fuerzaSombra: 0.9, area: 3,
    recortes: ['#ffbf6a', '#ff3a5c'], fuerzaRecorte: 22, fuerzaTope: 2.2, colorTope: '#cfe0ff', ambiente: 0.06, tierra: '#000000' });
  const rimBack = new THREE.PointLight('#ffd08a', 9, 6, 2); rimBack.position.set(-1.6, 1.8, -2.2); escena.add(rimBack);
  const rimBack2 = new THREE.PointLight('#ff2448', 9, 6, 2); rimBack2.position.set(1.8, -0.6, -2.0); escena.add(rimBack2);
  const fill = new THREE.PointLight('#ff6a5a', 1.6, 7, 2); fill.position.set(2.2, -1.2, 3.2); escena.add(fill);

  // ---- Deterministic smooth noise (sum of random sines) ----
  const rnd = ctx.azar(72);
  const ondas = Array.from({ length: 14 }, (_, i) => {
    const k = 2.5 + rnd() * 9;
    const d = new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize().multiplyScalar(k);
    return { d, f: rnd() * TAU, a: 1 / Math.pow(k, 1.15) };
  });
  const ruido = (x, y, z) => { let s = 0; for (const o of ondas) s += o.a * Math.sin(o.d.x * x + o.d.y * y + o.d.z * z + o.f); return s; };

  // ---- Implicit heart body (patient coords: +x = patient's left = viewer's right, +y up, +z anterior) ----
  const elip = (cx, cy, cz, rx, ry, rz, rotZ = 0, rotX = 0, taper = 0) => {
    const cz_ = Math.cos(rotZ), sz = Math.sin(rotZ), cxr = Math.cos(rotX), sxr = Math.sin(rotX);
    return (x, y, z) => {
      let px = x - cx, py = y - cy, pz = z - cz;
      // inverse rotation Z then X
      let qx = cz_ * px + sz * py, qy = -sz * px + cz_ * py, qz = pz;
      const ry2 = cxr * qy + sxr * qz, rz2 = -sxr * qy + cxr * qz; qy = ry2; qz = rz2;
      if (taper) { const f = 1 - taper * Math.min(1, Math.max(0, -qy / ry)); qx /= f; qz /= f; }
      const k0 = Math.hypot(qx / rx, qy / ry, qz / rz), k1 = Math.hypot(qx / (rx * rx), qy / (ry * ry), qz / (rz * rz));
      return k0 * (k0 - 1) / Math.max(k1, 1e-6);
    };
  };
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
  const partes = [
    elip(0.2, -0.22, -0.04, 0.64, 0.98, 0.62, 0.62, 0.12, 0.62),    // left ventricle (apex down to viewer's right)
    elip(-0.2, -0.1, 0.24, 0.56, 0.78, 0.44, 0.5, 0.2, 0.5),        // right ventricle (anterior)
    elip(-0.58, 0.36, 0.02, 0.38, 0.44, 0.4, 0.15),                  // right atrium
    elip(0.16, 0.46, -0.36, 0.5, 0.33, 0.36, -0.1),                  // left atrium (posterior)
    elip(0.5, 0.5, 0.26, 0.24, 0.12, 0.14, -0.5),                    // left auricle
    elip(-0.44, 0.58, 0.34, 0.21, 0.14, 0.15, 0.4),                  // right auricle
  ];
  // grooves: anterior interventricular sulcus + atrioventricular (coronary) sulcus
  const gA = new THREE.Vector2(-0.02, 0.4), gB = new THREE.Vector2(0.55, -1.08);
  const avN = new THREE.Vector3(-Math.sin(0.62), Math.cos(0.62), 0.12).normalize(), avP = new THREE.Vector3(-0.05, 0.22, 0);
  const surcos = (x, y, z) => {
    // distance to anterior groove line (projected on xy), only on the front
    const abx = gB.x - gA.x, aby = gB.y - gA.y, t = Math.max(0, Math.min(1, ((x - gA.x) * abx + (y - gA.y) * aby) / (abx * abx + aby * aby)));
    const dx = x - (gA.x + abx * t), dy = y - (gA.y + aby * t);
    const front = Math.max(0, Math.min(1, (z + 0.05) / 0.3));
    const g1 = Math.exp(-(dx * dx + dy * dy) / (0.07 * 0.07)) * front * (1 - 0.6 * t);
    const dav = (x - avP.x) * avN.x + (y - avP.y) * avN.y + (z - avP.z) * avN.z;
    const g2 = Math.exp(-(dav * dav) / (0.06 * 0.06));
    return { g1, g2 };
  };
  const campo = (x, y, z) => {
    let d = partes[0](x, y, z);
    for (let i = 1; i < partes.length; i++) d = smin(d, partes[i](x, y, z), i < 2 ? 0.25 : 0.2);
    const { g1, g2 } = surcos(x, y, z);
    return d + 0.045 * g1 + 0.035 * g2 + 0.012 * ruido(x, y, z);
  };
  const O = new THREE.Vector3(0.0, -0.05, 0.0);
  const radio = (dx, dy, dz) => {      // outermost crossing along the ray from O
    let r = 2.2, prev = campo(O.x + dx * r, O.y + dy * r, O.z + dz * r);
    for (r = 2.2 - 0.03; r > 0.02; r -= 0.03) {
      const v = campo(O.x + dx * r, O.y + dy * r, O.z + dz * r);
      if (v < 0 && prev >= 0) {
        let a = r, b = r + 0.03;
        for (let k = 0; k < 10; k++) { const m = (a + b) / 2; if (campo(O.x + dx * m, O.y + dy * m, O.z + dz * m) < 0) a = m; else b = m; }
        return (a + b) / 2;
      }
      prev = v;
    }
    return 0.3;
  };
  const sobreSup = (p, extra = 0) => {   // project a point onto the body surface along the ray from O
    const d = new THREE.Vector3(p[0], p[1], p[2]).sub(O).normalize();
    const r = radio(d.x, d.y, d.z) + extra;
    return [O.x + d.x * r, O.y + d.y * r, O.z + d.z * r];
  };

  // body mesh
  const SEG = ctx.calidad === 'boceto' ? 160 : 260;
  const geo = new THREE.SphereGeometry(1, SEG, Math.round(SEG * 0.75));
  const pos = geo.attributes.position, cols = new Float32Array(pos.count * 3);
  const cBase = new THREE.Color(RUBY), cDeep = new THREE.Color(RUBY_D), cLight = new THREE.Color(RUBY_L), cFat = new THREE.Color('#6e2a14'), tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const dx = pos.getX(i), dy = pos.getY(i), dz = pos.getZ(i);
    const r = radio(dx, dy, dz);
    const x = O.x + dx * r, y = O.y + dy * r, z = O.z + dz * r;
    pos.setXYZ(i, x, y, z);
    const { g1, g2 } = surcos(x, y, z);
    const n = ruido(x * 1.7, y * 1.7, z * 1.7);
    tmp.copy(cBase).lerp(cLight, Math.max(0, Math.min(1, 0.45 + n * 1.2)));
    tmp.lerp(cDeep, Math.min(1, (g1 + g2) * 0.8));
    tmp.lerp(cFat, Math.min(0.35, g2 * 0.4));
    cols[i * 3] = tmp.r; cols[i * 3 + 1] = tmp.g; cols[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  geo.computeVertexNormals();
  const relieve = ctx.texturas.ruido({ escala: 22, relieve: 4, semilla: 9, color: '#ffffff' });
  const tejido = new THREE.MeshPhysicalMaterial({
    color: '#ffffff', vertexColors: true, roughness: 0.38, metalness: 0,
    clearcoat: 1, clearcoatRoughness: 0.14, sheen: 0.6, sheenColor: new THREE.Color('#ff5a5a'), sheenRoughness: 0.45,
    normalMap: relieve.normalMap, normalScale: new THREE.Vector2(0.18, 0.18),
    emissive: new THREE.Color('#2a0207'), emissiveIntensity: 1,
  });
  ctx.brilloBorde(tejido, { color: '#ff3346', fuerza: 0.9, potencia: 2.6 });   // translucent ruby fresnel edge
  const cuerpo = new THREE.Mesh(geo, tejido); cuerpo.castShadow = true; cuerpo.receiveShadow = true;

  const corazon = new THREE.Group();
  const latido = new THREE.Group();     // beat scaling pivot
  corazon.add(latido);
  latido.add(cuerpo);
  escena.add(corazon);

  // ---- Great vessels ----
  const vasoM = (c, e = '#1f0206') => {
    const m = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.5, sheenColor: new THREE.Color('#ff6a6a'),
      normalMap: relieve.normalMap, normalScale: new THREE.Vector2(0.1, 0.1), emissive: new THREE.Color(e), emissiveIntensity: 1 });
    ctx.brilloBorde(m, { color: '#ff4458', fuerza: 0.7, potencia: 2.8 });
    return m;
  };
  const aortaM = vasoM('#9a1422'), pulmM = vasoM('#86101d'), venaM = vasoM(VEIN, '#12020a');
  const interiorM = new THREE.MeshStandardMaterial({ color: '#1a0204', roughness: 0.6, side: THREE.DoubleSide });
  const bordeM = new THREE.MeshPhysicalMaterial({ color: '#c23a44', roughness: 0.3, clearcoat: 1 });
  const vasos = new THREE.Group(); latido.add(vasos);
  const tapa = (p, q, r) => {   // cut vessel end: dark lumen + light rim
    const a = new THREE.Vector3(...p), b = new THREE.Vector3(...q), dir = a.clone().sub(b).normalize();
    const g = new THREE.Group();
    const disco = new THREE.Mesh(new THREE.CircleGeometry(r * 0.86, 40), interiorM);
    const anillo = new THREE.Mesh(new THREE.TorusGeometry(r * 0.93, r * 0.09, 12, 48), bordeM);
    g.add(disco, anillo);
    g.position.copy(a);
    g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
    vasos.add(g);
  };
  const vaso = (pts, r, m, capIni = false, capFin = true) => {
    const t = ctx.tubo(pts, r, m, Math.max(48, pts.length * 20));
    vasos.add(t);
    const n = pts.length;
    if (capFin) tapa(pts[n - 1], pts[n - 2], r);
    if (capIni) tapa(pts[0], pts[1], r);
    return t;
  };
  // aorta: ascending -> arch (posterior, to the left) -> descending behind the heart
  vaso([[-0.12, 0.3, 0.06], [-0.14, 0.85, 0.1], [-0.08, 1.3, 0.02], [0.12, 1.54, -0.16], [0.4, 1.46, -0.42], [0.54, 1.1, -0.56], [0.56, 0.4, -0.62], [0.56, -0.45, -0.62]], 0.19, aortaM);
  // three arch branches
  vaso([[-0.06, 1.38, -0.02], [-0.14, 1.78, 0.0], [-0.24, 2.08, 0.03]], 0.078, aortaM);
  vaso([[0.17, 1.5, -0.2], [0.18, 1.85, -0.2], [0.2, 2.12, -0.18]], 0.056, aortaM);
  vaso([[0.38, 1.44, -0.4], [0.48, 1.78, -0.42], [0.6, 2.04, -0.44]], 0.062, aortaM);
  // pulmonary trunk + bifurcation
  vaso([[0.1, 0.32, 0.42], [0.14, 0.72, 0.42], [0.2, 1.0, 0.18]], 0.165, pulmM, false, false);
  vaso([[0.2, 1.0, 0.18], [0.46, 1.04, -0.02], [0.8, 0.98, -0.18]], 0.112, pulmM);
  vaso([[0.2, 1.0, 0.18], [-0.08, 1.02, -0.2], [-0.52, 0.96, -0.3]], 0.1, pulmM);
  // superior / inferior vena cava
  vaso([[-0.56, 0.45, 0.0], [-0.56, 1.0, -0.02], [-0.52, 1.66, -0.05]], 0.13, venaM);
  vaso([[-0.48, -0.3, -0.32], [-0.52, -0.8, -0.36]], 0.13, venaM);
  // pulmonary veins (posterior, into the left atrium)
  [[-0.02, 0.5, -0.24, -0.88], [-0.02, 0.32, -0.24, -0.86], [0.36, 0.5, 0.62, -0.88], [0.36, 0.32, 0.62, -0.86]].forEach(([x0, y0, x1, z1]) =>
    vaso([[x0, y0, -0.5], [(x0 + x1) / 2, y0 + 0.02, (z1 - 0.5) / 2 - 0.05], [x1, y0 + 0.03, z1]], 0.062, venaM));
  // smooth fillet where the trunks meet the base (small blobs)
  [[-0.12, 0.42, 0.08, 0.2], [0.1, 0.42, 0.4, 0.17], [-0.55, 0.5, 0.0, 0.14]].forEach(([x, y, z, r]) => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), x < -0.3 ? venaM : (z > 0.3 ? pulmM : aortaM)); s.position.set(x, y, z); vasos.add(s);
  });

  // ---- Coronary arteries (glowing tubes laid on the surface) ----
  const artM = new THREE.MeshStandardMaterial({ color: '#3a0408', emissive: new THREE.Color(ART), emissiveIntensity: 2.2, roughness: 0.3 });
  const oroM = new THREE.MeshStandardMaterial({ color: '#3a2a10', emissive: new THREE.Color(GOLD), emissiveIntensity: 1.6, roughness: 0.3 });
  const coron = new THREE.Group(); latido.add(coron);
  const coronaria = (ctrl, r, m, n = 40, alt = 0.006) => {
    const curva = new THREE.CatmullRomCurve3(ctrl.map(p => new THREE.Vector3(...p)));
    const pts = curva.getPoints(n).map(v => sobreSup([v.x, v.y, v.z], r * 0.55 + alt));
    const t = ctx.tubo(pts, r, m, n * 3); t.castShadow = false; coron.add(t);
    return pts;
  };
  const LAD = coronaria([[-0.02, 0.42, 0.6], [0.08, 0.1, 0.75], [0.22, -0.3, 0.7], [0.38, -0.7, 0.5], [0.54, -1.06, 0.2]], 0.022, artM, 60);
  const RCA = coronaria([[-0.18, 0.4, 0.55], [-0.46, 0.24, 0.55], [-0.72, 0.04, 0.25], [-0.72, -0.14, -0.2], [-0.42, -0.36, -0.52]], 0.02, artM, 60);
  const CX = coronaria([[0.04, 0.42, 0.52], [0.45, 0.3, 0.36], [0.72, 0.08, -0.04], [0.5, -0.06, -0.52]], 0.018, artM, 50);
  const ramas = [
    [[0.1, 0.04, 0.75], [0.4, -0.1, 0.62], [0.62, -0.36, 0.36]],
    [[0.25, -0.36, 0.7], [0.55, -0.52, 0.42], [0.7, -0.74, 0.1]],
    [[-0.6, 0.1, 0.42], [-0.46, -0.36, 0.5], [-0.2, -0.78, 0.42]],
    [[0.66, 0.2, 0.2], [0.76, -0.26, 0.04], [0.7, -0.62, -0.16]],
    [[-0.7, -0.05, 0.0], [-0.6, -0.5, -0.1], [-0.3, -0.9, -0.1]],
  ];
  ramas.forEach(c => coronaria(c, 0.012, artM, 36));
  // great cardiac vein (gold) running alongside the LAD and around the left groove
  coronaria([[0.0, 0.4, 0.62], [0.13, 0.08, 0.76], [0.28, -0.32, 0.68], [0.44, -0.72, 0.46]], 0.014, oroM, 50);
  coronaria([[0.1, 0.4, 0.5], [0.5, 0.26, 0.3], [0.68, 0.0, -0.2]], 0.012, oroM, 40);
  // fine branching twigs (density)
  const rt = ctx.azar(19);
  const madres = [LAD, RCA, CX];
  for (let i = 0; i < 46; i++) {
    const src = madres[i % 3], p = src[Math.floor(6 + rt() * (src.length - 10))];
    const d = new THREE.Vector3(rt() - 0.5, rt() - 0.7, rt() - 0.5).normalize().multiplyScalar(0.18 + rt() * 0.2);
    const mid = [p[0] + d.x * 0.5 + (rt() - 0.5) * 0.08, p[1] + d.y * 0.5, p[2] + d.z * 0.5 + (rt() - 0.5) * 0.08];
    coronaria([p, mid, [p[0] + d.x, p[1] + d.y, p[2] + d.z]], 0.0045 + rt() * 0.004, rt() < 0.35 ? oroM : artM, 14, 0.003);
  }

  // ---- Periodic sparks / motes close to the heart ----
  const NM = 26;
  const motaGeo = new THREE.IcosahedronGeometry(1, 2);
  const motaM = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
  const motas = new THREE.InstancedMesh(motaGeo, motaM, NM); motas.frustumCulled = false; motas.castShadow = false;
  const rm = ctx.azar(5);
  const datosM = Array.from({ length: NM }, (_, i) => ({
    r: 1.15 + rm() * 0.6, y: -0.9 + rm() * 2.4, a: rm() * TAU, k: (rm() < 0.5 ? 1 : -1) * (1 + Math.floor(rm() * 2)),
    m: 1 + Math.floor(rm() * 3), f: rm() * TAU, s: 0.008 + rm() * 0.012, c: rm() < 0.55 ? GOLD : ART,
  }));
  datosM.forEach((d, i) => motas.setColorAt(i, new THREE.Color(d.c).multiplyScalar(1.6)));
  escena.add(motas);
  const m4 = new THREE.Matrix4(), qI = new THREE.Quaternion(), pv = new THREE.Vector3(), sv = new THREE.Vector3();

  // ---- Beat: bi-phasic lub-dub, period 10/12 s ----
  const bump = (u, c, w) => { let d = u - c; d -= Math.round(d); return Math.exp(-(d * d) / (w * w)); };
  const pulso = t => { const u = (t / BEAT) % 1; return bump(u, 0.1, 0.07) + 0.55 * bump(u, 0.34, 0.06); };

  return {
    momentos: [
      { t: 0.0, nombre: 'loop start' },
      { t: 0.08, nombre: 'lub (contraction)' },
      { t: 2.6, nombre: 'quarter turn' },
      { t: 5.0, nombre: 'half loop' },
      { t: 7.5, nombre: 'three quarters' },
    ],
    pintar(t) {
      const w = TAU * t / LOOP;
      const p = pulso(t);
      // rotation: gentle oscillation (period 10 s) + slight tilt (period 5 s)
      corazon.rotation.set(0.08 + 0.04 * Math.sin(2 * w), 0.55 * Math.sin(w) - 0.15, 0.05 * Math.sin(w + 1.2));
      corazon.position.set(0, 0.02 * Math.sin(2 * w), 0);
      // systole: quick squeeze (scale down) with tiny twist, then relax
      const s = 1 - 0.05 * p;
      latido.scale.set(1 + 0.012 * p, s, 1 + 0.012 * p);
      latido.scale.multiplyScalar(1 - 0.012 * p);
      latido.rotation.y = 0.035 * p;
      // coronary glow follows the beat
      artM.emissiveIntensity = 2.0 + 2.4 * p;
      oroM.emissiveIntensity = 1.4 + 1.4 * p;
      tejido.emissiveIntensity = 1 + 1.2 * p;

      // camera: slow looping drift around the heart
      const cx = 0.35 * Math.sin(w), cy = 0.42 + 0.18 * Math.sin(w + 0.8), cz = 8.4 + 0.25 * Math.cos(w);
      ctx.camara.position.set(cx, cy, cz);
      ctx.camara.lookAt(0, 0.38, 0);
      ctx.camara.fov = 28; ctx.camara.updateProjectionMatrix();
      ctx.camara.updateMatrixWorld();
      ctx.post.foco([0, 0.1, 0.6]);
      ctx.post.apertura(0.35);

      // motes: periodic orbits
      datosM.forEach((d, i) => {
        const a = d.a + d.k * w;
        pv.set(Math.cos(a) * d.r, d.y + 0.12 * Math.sin(d.m * w + d.f), Math.sin(a) * d.r * 0.8 + 0.1);
        const tw = 0.55 + 0.45 * Math.sin(d.m * w * 2 + d.f);
        sv.setScalar(d.s * tw * (1 + 0.4 * p));
        m4.compose(pv, qI, sv); motas.setMatrixAt(i, m4);
      });
      motas.instanceMatrix.needsUpdate = true;
    },
  };
}

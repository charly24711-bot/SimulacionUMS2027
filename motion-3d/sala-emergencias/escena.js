// Inicio de Sala de Emergencias · UPMS Simulación Clínica (12 s, 16:9)
export const ajustes = {
  duracion: 12,
  formato: '16:9',
  post: {
    tonemap: 'aces',
    exposicion: 1.08,
    bloom: { fuerza: 0.32, radio: 0.48, umbral: 2.05 },
    ao: { fuerza: 1.15, radio: 0.34 },
    grano: 0.032,
    vineta: 0.34,
    aberracion: 0.75,
    grado: {
      contraste: 1.07,
      saturacion: 1.05,
      sombras: '#0c2329',
      luces: '#ffe3ba',
      mezcla: 0.12,
    },
  },
};

export function crear(THREE, ctx) {
  const { escena } = ctx;

  // Paleta cerrada clínica UPMS + Sala Roja
  const BOSQUE = '#07170e';
  const ESMERALDA = '#0d2e1c';
  const ORO = '#c5a059';
  const ORO_CLARO = '#e2c275';
  const ROJO_ALERTA = '#e12d39';
  const BLANCO_CLINICO = '#e6ece9';
  const CIAN = '#38bdf8';
  const VERDE_ECG = '#34d399';

  // Fondo oscuro clínico con profundidad y reflejos de estudio
  ctx.fondo({
    tipo: 'radial',
    centro: '#133229',
    medio: '#071510',
    borde: '#020705',
    y: 0.45,
    radio: 0.92,
  });
  ctx.niebla('#040c08', 12, 32);
  ctx.entornoEstudio({
    fondo: '#081812',
    suelo: '#040a07',
    intensidad: 0.95,
    paneles: [
      { pos: [0, 6.5, -2], tam: [5, 3], color: '#f2f9ff', fuerza: 2.6 },
      { pos: [-6, 3.2, 2], tam: [1.2, 7], color: '#ffcf9a', fuerza: 2.4 },
      { pos: [6, 3.2, -4], tam: [1.2, 7], color: CIAN, fuerza: 2.6 },
      { pos: [0, 3.5, 8], tam: [6, 2], color: ROJO_ALERTA, fuerza: 1.5 },
    ],
  });
  ctx.luces.producto({
    centro: [0, 1.1, -2.5],
    direccion: [-2.5, 6.5, 3.5],
    fuerzaClave: 4.2,
    fuerzaSombra: 1.4,
    area: 5.5,
    recortes: ['#ffd494', CIAN],
    fuerzaRecorte: 12,
    fuerzaTope: 1.8,
    ambiente: 0.48,
  });

  // Suelo clínico pulido reflectante
  ctx.sueloEspejo({ color: '#091913', reflejo: 0.3, rugosidad: 0.56 });

  // Materiales con detalle
  const mPared = ctx.superficie('ruido', {
    color: '#13261e',
    repetir: [4, 2],
    semilla: 5,
    material: { roughness: 0.72, metalness: 0.08 },
  });
  const mParedClara = ctx.superficie('ruido', {
    color: '#1c362b',
    repetir: [3, 2],
    semilla: 11,
    material: { roughness: 0.65, metalness: 0.08 },
  });
  const mAcero = ctx.mat.cepillado('#cfd6d9', { roughness: 0.24, metalness: 0.88 });
  const mOscuro = ctx.mat.plastico('#121a17', { roughness: 0.42, clearcoat: 0.25 });
  const mColchon = ctx.mat.goma('#173b2d', { roughness: 0.68 });
  const mRojo = ctx.mat.brillante(ROJO_ALERTA, { roughness: 0.28, clearcoat: 0.5 });
  const mOro = ctx.mat.cepillado(ORO, { roughness: 0.26, metalness: 0.9 });
  const mBlanco = ctx.mat.plastico(BLANCO_CLINICO, { roughness: 0.32 });
  const mVidrio = ctx.mat.vidrio('#cce9f5', { thickness: 0.12, roughness: 0.08, opacity: 0.45 });
  ctx.brilloBorde(mVidrio, { color: CIAN, fuerza: 0.7, potencia: 3 });

  const mLuzCialitica = ctx.mat.luz('#f5fbff', 3.4);
  const mLuzRoja = ctx.mat.luz(ROJO_ALERTA, 2.8);
  const mLuzOro = ctx.mat.luz(ORO_CLARO, 2.2);

  // Textura letrero luminoso sobre las puertas de emergencias
  const texLetrero = ctx.textura2d(1024, 176, (g, w, h) => {
    g.fillStyle = '#180709';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = ROJO_ALERTA;
    g.lineWidth = 8;
    g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#ffffff';
    g.font = '700 58px Inter';
    g.textAlign = 'center';
    g.fillText('EMERGENCIAS · SALA ROJA', w / 2, 102);
    g.fillStyle = '#fca5a5';
    g.font = '600 24px Inter';
    g.fillText('UNIVERSIDAD PRIVADA MARÍA SERRANA · SIMULACIÓN', w / 2, 146);
  });
  const mLetrero = new THREE.MeshStandardMaterial({
    map: texLetrero,
    emissiveMap: texLetrero,
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0.95,
    roughness: 0.2,
  });

  // Textura monitor multiparamétrico clínico
  const texMonitor = ctx.textura2d(1024, 620, (g, w, h) => {
    g.fillStyle = '#030d09';
    g.fillRect(0, 0, w, h);

    // Rejilla sutil
    g.strokeStyle = 'rgba(52, 211, 153, 0.10)';
    g.lineWidth = 1;
    for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }

    // Cabecera
    g.fillStyle = '#2d0a0e';
    g.fillRect(20, 18, w - 40, 56);
    g.strokeStyle = ROJO_ALERTA;
    g.lineWidth = 2;
    g.strokeRect(20, 18, w - 40, 56);
    g.fillStyle = '#ffffff';
    g.font = '700 24px Inter';
    g.fillText('MONITOR MULTIPARAMÉTRICO · PROTOCOLO MARCH', 42, 54);
    g.fillStyle = '#ff6b74';
    g.font = '700 20px Inter';
    g.fillText('● ALERTA TRAUMA', 790, 54);

    // Trazo ECG verde
    g.strokeStyle = VERDE_ECG;
    g.lineWidth = 4.5;
    g.beginPath();
    for (let i = 0; i <= 620; i += 3) {
      const x = 36 + i;
      const ph = ((i / 620) * 3.6) % 1;
      let y = 185;
      if (ph > 0.12 && ph < 0.18) y -= 14 * Math.sin(((ph - 0.12) / 0.06) * Math.PI);
      else if (ph > 0.24 && ph < 0.27) y += 20;
      else if (ph >= 0.27 && ph < 0.32) y -= 105 * Math.sin(((ph - 0.27) / 0.05) * Math.PI);
      else if (ph >= 0.32 && ph < 0.36) y += 34;
      else if (ph > 0.44 && ph < 0.56) y -= 22 * Math.sin(((ph - 0.44) / 0.12) * Math.PI);
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();

    // Onda pletismográfica SpO2 cian
    g.strokeStyle = CIAN;
    g.lineWidth = 3.5;
    g.beginPath();
    for (let i = 0; i <= 620; i += 4) {
      const x = 36 + i;
      const ph = ((i / 620) * 3.6) % 1;
      const y = 345 - Math.pow(Math.max(0, Math.sin(ph * Math.PI)), 1.6) * 58 - Math.exp(-Math.pow((ph - 0.62) * 9, 2)) * 18;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();

    // Onda respiratoria amarilla
    g.strokeStyle = ORO_CLARO;
    g.lineWidth = 3;
    g.beginPath();
    for (let i = 0; i <= 620; i += 4) {
      const x = 36 + i;
      const y = 470 - Math.sin((i / 620) * Math.PI * 5) * 34;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();

    // Panel derecho con signos vitales
    const cards = [
      ['FC · lpm', '118', VERDE_ECG],
      ['SpO₂ · %', '92%', CIAN],
      ['PA · mmHg', '95/58', ORO_CLARO],
      ['FR · rpm', '26', '#ff6b74'],
    ];
    cards.forEach(([lbl, val, col], idx) => {
      const y = 94 + idx * 126;
      g.fillStyle = 'rgba(13, 46, 28, 0.85)';
      g.fillRect(686, y, 316, 112);
      g.strokeStyle = 'rgba(197, 160, 89, 0.45)';
      g.strokeRect(686, y, 316, 112);
      g.fillStyle = '#a8bbb0';
      g.font = '600 18px Inter';
      g.fillText(lbl, 706, y + 32);
      g.fillStyle = col;
      g.font = '700 48px Inter';
      g.fillText(val, 706, y + 90);
    });
  });
  const mPantallaMon = new THREE.MeshStandardMaterial({
    map: texMonitor,
    emissiveMap: texMonitor,
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0.98,
    roughness: 0.16,
  });

  // ---- Arquitectura de la Sala de Emergencias ----
  const sala = new THREE.Group();
  escena.add(sala);

  // Pared trasera con cabecera clínica de gases medicinales
  const paredTrasera = ctx.caja(11.5, 4.4, 0.3, mPared, 0.02);
  paredTrasera.position.set(0, 2.2, -6.2);
  const franjaCabecera = ctx.caja(7.6, 0.48, 0.18, mParedClara, 0.03);
  franjaCabecera.position.set(0, 1.55, -5.98);
  const ribeteOroWall = ctx.caja(7.65, 0.035, 0.2, mOro, 0.008);
  ribeteOroWall.position.set(0, 1.81, -5.98);
  // Tomas de gases medicinales (O2 verde, Aire amarillo, Vacío rojo)
  [[-1.8, VERDE_ECG], [-1.35, ORO_CLARO], [-0.9, ROJO_ALERTA], [0.9, VERDE_ECG], [1.35, ORO_CLARO]].forEach(([gx, col]) => {
    const toma = ctx.cilindroBisel(0.065, 0.06, ctx.mat.brillante(col, { roughness: 0.3 }), { bisel: 0.01 });
    toma.rotation.x = Math.PI / 2;
    toma.position.set(gx, 1.55, -5.88);
    sala.add(toma);
  });

  // Paredes laterales
  const paredIzq = ctx.caja(0.3, 4.4, 11.5, mPared, 0.02);
  paredIzq.position.set(-5.6, 2.2, -0.6);
  const paredDer = ctx.caja(0.3, 4.4, 11.5, mPared, 0.02);
  paredDer.position.set(5.6, 2.2, -0.6);
  // Zócalos dorados sutiles
  const zocIzq = ctx.caja(0.06, 0.12, 11.0, mOro, 0.01);
  zocIzq.position.set(-5.42, 0.08, -0.6);
  const zocDer = ctx.caja(0.06, 0.12, 11.0, mOro, 0.01);
  zocDer.position.set(5.42, 0.08, -0.6);

  // Techo + paneles LED clínicos
  const techo = ctx.caja(11.6, 0.25, 11.6, mOscuro, 0.02);
  techo.position.set(0, 4.4, -0.6);
  [-3.0, 0.5].forEach((tz) => {
    const panelLed = ctx.caja(3.8, 0.04, 0.55, ctx.mat.luz('#e6f4ff', 1.8), 0.01);
    panelLed.position.set(0, 4.24, tz);
    sala.add(panelLed);
  });
  sala.add(paredTrasera, franjaCabecera, ribeteOroWall, paredIzq, paredDer, zocIzq, zocDer, techo);

  // ---- Portal y Puertas Automáticas de Emergencias (z = 2.6) ----
  const marcoIzq = ctx.caja(3.6, 4.2, 0.32, mParedClara, 0.02);
  marcoIzq.position.set(-3.6, 2.1, 2.6);
  const marcoDer = ctx.caja(3.6, 4.2, 0.32, mParedClara, 0.02);
  marcoDer.position.set(3.6, 2.1, 2.6);
  const dintel = ctx.caja(3.8, 1.35, 0.34, mOscuro, 0.02);
  dintel.position.set(0, 3.6, 2.6);
  const letreroCaja = ctx.caja(2.65, 0.44, 0.14, mOscuro, 0.02);
  letreroCaja.position.set(0, 3.32, 2.8);
  const letreroFrente = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 0.38), mLetrero);
  letreroFrente.position.set(0, 3.32, 2.88);
  // Tira LED roja de alerta en el umbral
  const tiraUmbral = ctx.caja(3.6, 0.035, 0.06, mLuzRoja, 0.008);
  tiraUmbral.position.set(0, 2.94, 2.78);
  sala.add(marcoIzq, marcoDer, dintel, letreroCaja, letreroFrente, tiraUmbral);

  // Dos hojas corredizas automáticas (se abren al inicio del plano)
  function crearHoja(lado) {
    const g = new THREE.Group();
    const panelInf = ctx.caja(1.75, 1.35, 0.08, mParedClara, 0.015);
    panelInf.position.y = 0.68;
    const marcoSup = ctx.caja(1.75, 0.24, 0.08, mAcero, 0.012);
    marcoSup.position.y = 2.78;
    const posteA = ctx.caja(0.16, 1.5, 0.08, mAcero, 0.01);
    posteA.position.set(-0.79, 2.0, 0);
    const posteB = ctx.caja(0.16, 1.5, 0.08, mAcero, 0.01);
    posteB.position.set(0.79, 2.0, 0);
    const visor = ctx.caja(1.42, 1.34, 0.03, mVidrio, 0.005);
    visor.position.y = 2.0;
    const franjaRoja = ctx.caja(1.72, 0.14, 0.09, mRojo, 0.008);
    franjaRoja.position.y = 1.15;
    const tirador = ctx.cilindroBisel(0.022, 0.55, mOro, { bisel: 0.006 });
    tirador.position.set(lado < 0 ? 0.66 : -0.66, 1.25, 0.07);
    g.add(panelInf, marcoSup, posteA, posteB, visor, franjaRoja, tirador);
    return g;
  }
  const hojaIzq = crearHoja(-1);
  hojaIzq.position.set(-0.88, 0, 2.58);
  const hojaDer = crearHoja(1);
  hojaDer.position.set(0.88, 0, 2.58);
  sala.add(hojaIzq, hojaDer);

  // ---- Protagonista 1: Camilla Central de Trauma (z = -2.4) ----
  const camilla = new THREE.Group();
  camilla.position.set(0, 0, -2.4);
  const baseCam = ctx.caja(1.02, 0.16, 1.85, mOscuro, 0.03);
  baseCam.position.y = 0.18;
  const columnaCam = ctx.cilindroBisel(0.24, 0.58, mAcero, { bisel: 0.02 });
  columnaCam.position.y = 0.52;
  const bastidor = ctx.caja(1.06, 0.1, 2.15, mAcero, 0.025);
  bastidor.position.y = 0.84;
  const colchon = ctx.caja(0.98, 0.16, 2.06, mColchon, 0.04);
  colchon.position.y = 0.96;
  const almohada = ctx.caja(0.68, 0.11, 0.36, mBlanco, 0.04);
  almohada.position.set(0, 1.07, -0.76);
  // Barandas laterales cromadas
  [-0.54, 0.54].forEach((bx) => {
    const riel = ctx.cilindroBisel(0.018, 1.25, mAcero, { bisel: 0.005 });
    riel.rotation.x = Math.PI / 2;
    riel.position.set(bx, 1.18, -0.05);
    const p1 = ctx.cilindro(0.014, 0.014, 0.3, mAcero, 12);
    p1.position.set(bx, 1.02, -0.5);
    const p2 = ctx.cilindro(0.014, 0.014, 0.3, mAcero, 12);
    p2.position.set(bx, 1.02, 0.4);
    camilla.add(riel, p1, p2);
  });
  // Ruedas de la camilla
  [[-0.44, 0.08, -0.82], [0.44, 0.08, -0.82], [-0.44, 0.08, 0.82], [0.44, 0.08, 0.82]].forEach(([rx, ry, rz]) => {
    const rueda = ctx.cilindroBisel(0.08, 0.045, mOscuro, { bisel: 0.01 });
    rueda.rotation.z = Math.PI / 2;
    rueda.position.set(rx, ry, rz);
    camilla.add(rueda);
  });
  camilla.add(baseCam, columnaCam, bastidor, colchon, almohada);
  escena.add(camilla);
  ctx.sombraContacto(camilla, { radio: 1.55, opacidad: 0.78 });

  // ---- Lámpara Cialítica Quirúrgica Cenital (encima de la camilla) ----
  const cialitica = new THREE.Group();
  cialitica.position.set(0, 2.75, -2.4);
  const mastilTecho = ctx.cilindro(0.055, 0.055, 1.55, mAcero, 20);
  mastilTecho.position.y = 0.82;
  const cabezal = ctx.cilindroBisel(0.56, 0.14, mBlanco, { bisel: 0.04 });
  const anilloOro = ctx.toro(0.57, 0.018, mOro);
  anilloOro.rotation.x = Math.PI / 2;
  const difusor = ctx.cilindro(0.46, 0.46, 0.03, mLuzCialitica, 32);
  difusor.position.y = -0.075;
  const mango = ctx.cilindroBisel(0.025, 0.16, mAcero, { bisel: 0.008 });
  mango.position.y = -0.15;
  cialitica.add(mastilTecho, cabezal, anilloOro, difusor, mango);
  escena.add(cialitica);

  // Luz práctica cenital real proyectada sobre la camilla
  ctx.practica([0, 2.55, -2.4], {
    color: '#eef8ff',
    intensidad: 9.5,
    distancia: 7.5,
    bombilla: false,
  });

  // ---- Protagonista 2: Torre & Monitor Multiparamétrico (derecha de la camilla) ----
  const torreMonitor = new THREE.Group();
  torreMonitor.position.set(1.62, 0, -3.15);
  torreMonitor.rotation.y = -0.45;
  const baseTorre = ctx.cilindroBisel(0.32, 0.08, mOscuro, { bisel: 0.02 });
  baseTorre.position.y = 0.05;
  const posteTorre = ctx.cilindro(0.045, 0.055, 1.78, mAcero, 20);
  posteTorre.position.y = 0.94;
  const bandejaTorre = ctx.caja(0.52, 0.05, 0.42, mOscuro, 0.015);
  bandejaTorre.position.set(0, 1.05, 0.08);
  const chasisMon = ctx.caja(0.84, 0.54, 0.14, mOscuro, 0.025);
  chasisMon.position.set(0, 1.62, 0.04);
  const biselOroMon = ctx.caja(0.86, 0.56, 0.04, mOro, 0.015);
  biselOroMon.position.set(0, 1.62, 0.09);
  const pantallaMon = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.46), mPantallaMon);
  pantallaMon.position.set(0, 1.62, 0.114);
  const ledAlarma = ctx.caja(0.18, 0.032, 0.032, mLuzRoja, 0.008);
  ledAlarma.position.set(0, 1.91, 0.08);
  torreMonitor.add(baseTorre, posteTorre, bandejaTorre, chasisMon, biselOroMon, pantallaMon, ledAlarma);
  escena.add(torreMonitor);
  ctx.sombraContacto(torreMonitor, { radio: 0.55, opacidad: 0.65 });

  // ---- Protagonista 3: Carro de Paro Rojo + Desfibrilador (izquierda de la camilla) ----
  const carroParo = new THREE.Group();
  carroParo.position.set(-1.72, 0, -2.55);
  carroParo.rotation.y = 0.38;
  const cuerpoCarro = ctx.caja(0.78, 0.96, 0.56, mRojo, 0.03);
  cuerpoCarro.position.y = 0.58;
  const tapaCarro = ctx.caja(0.82, 0.06, 0.6, mBlanco, 0.02);
  tapaCarro.position.y = 1.08;
  // 4 cajones con tiradores de acero
  for (let i = 0; i < 4; i++) {
    const cajon = ctx.caja(0.68, 0.16, 0.04, mOscuro, 0.01);
    cajon.position.set(0, 0.28 + i * 0.2, 0.28);
    const tir = ctx.caja(0.32, 0.025, 0.03, mAcero, 0.006);
    tir.position.set(0, 0.28 + i * 0.2, 0.31);
    carroParo.add(cajon, tir);
  }
  // Desfibrilador compacto encima del carro
  const desfib = ctx.caja(0.42, 0.26, 0.32, mOscuro, 0.025);
  desfib.position.set(0, 1.24, 0);
  const pantDesfib = ctx.caja(0.28, 0.16, 0.02, ctx.mat.luz(VERDE_ECG, 1.6), 0.006);
  pantDesfib.position.set(-0.04, 1.26, 0.162);
  const botonShock = ctx.cilindroBisel(0.032, 0.025, mLuzOro, { bisel: 0.006 });
  botonShock.rotation.x = Math.PI / 2;
  botonShock.position.set(0.14, 1.26, 0.165);
  carroParo.add(cuerpoCarro, tapaCarro, desfib, pantDesfib, botonShock);
  escena.add(carroParo);
  ctx.sombraContacto(carroParo, { radio: 0.72, opacidad: 0.7 });

  // Pie de suero metálico junto a la camilla
  const pieSuero = new THREE.Group();
  pieSuero.position.set(-0.92, 0, -3.55);
  const mastilSuero = ctx.cilindro(0.016, 0.02, 2.05, mAcero, 14);
  mastilSuero.position.y = 1.05;
  const baseSuero = ctx.cilindroBisel(0.26, 0.04, mOscuro, { bisel: 0.01 });
  baseSuero.position.y = 0.04;
  const bolsaSuero = ctx.caja(0.12, 0.22, 0.05, mVidrio, 0.02);
  bolsaSuero.position.set(0.12, 1.88, 0);
  pieSuero.add(mastilSuero, baseSuero, bolsaSuero);
  escena.add(pieSuero);

  // Motas de bokeh clínicas flotando suavemente
  const motas = ctx.particulas({
    tipo: 'motas',
    cantidad: 38,
    centro: [0, 2.0, -2.2],
    zona: [9.5, 3.8, 8.5],
    colores: [ORO_CLARO, CIAN, '#ffffff'],
    tam: 0.038,
    velocidad: 0.1,
    semilla: 31,
  });
  escena.add(motas);

  // Cámara cinematográfica en plano secuencia continuo (puertas + cartel -> sala -> monitor -> carro -> plano final)
  const cam = ctx.camaraPorClaves(
    [
      { t: 0.0, pos: [0.0, 2.08, 7.6], mira: [0.0, 2.1, 2.4], fov: 34, apertura: 0.32 },
      { t: 3.1, pos: [0.0, 1.72, 1.65], mira: [0.0, 1.32, -2.5], fov: 30, foco: [0, 1.25, -2.4], apertura: 0.42 },
      { t: 6.1, pos: [0.32, 1.66, -1.28], mira: [1.34, 1.62, -3.08], fov: 26, foco: [1.62, 1.62, -3.12], apertura: 0.8 },
      { t: 8.8, pos: [-0.25, 1.65, -0.35], mira: [-1.52, 0.98, -2.5], fov: 27, foco: [-1.72, 1.0, -2.55], apertura: 0.65 },
      { t: 12.0, pos: [2.55, 2.08, 1.75], mira: [-0.75, 1.18, -2.45], fov: 30, foco: [0, 1.1, -2.4], apertura: 0.34 },
    ],
    { deriva: 0.04, continuo: true },
  );

  // Rótulos finos numerados + Titular final de anuncio
  const r1 = ctx.rotulo({
    texto: 'Monitor Multiparamétrico',
    sub: 'ECG · SpO₂ · alerta trauma',
    num: 1,
    en: torreMonitor,
    desplaza: [-0.36, 1.72, 0.1],
    lado: 'derecha',
    fijo: [0.06, 0.22],
    tema: 'oscuro',
    acento: VERDE_ECG,
  });
  const r2 = ctx.rotulo({
    texto: 'Carro de Paro & Desfibrilador',
    sub: 'acceso inmediato protocolo MARCH',
    num: 2,
    en: carroParo,
    desplaza: [0.35, 1.28, 0.1],
    lado: 'derecha',
    dist: 95,
    tema: 'oscuro',
    acento: ORO_CLARO,
  });

  const tituloFinal = ctx.titulo({
    texto: 'SALA DE\nEMERGENCIAS',
    etiqueta: 'Simulación Clínica · UPMS',
    sub: 'Entrenamiento inmersivo · Filial Ciudad del Este',
    pos: 'abajo-izquierda',
    tam: 94,
    color: BLANCO_CLINICO,
    colorEtiqueta: ORO_CLARO,
    colorSub: '#b8cac0',
    fuente: '"Archivo Black"',
    peso: 400,
  });

  return {
    momentos: [
      { t: 0.5, nombre: 'puertas-abren' },
      { t: 3.1, nombre: 'entrada-sala' },
      { t: 6.1, nombre: 'monitor-ecg' },
      { t: 8.8, nombre: 'carro-de-paro' },
      { t: 11.4, nombre: 'plano-final' },
    ],
    pintar(t) {
      cam(t);

      // Puertas automáticas se abren suavemente en los primeros 2.4 s
      const abrir = ctx.entre(t, 0.15, 2.35, 'suave');
      hojaIzq.position.x = -0.88 - abrir * 1.62;
      hojaDer.position.x = 0.88 + abrir * 1.62;

      // Pulso clínico sutil en alarma del monitor y botón de choque
      mLuzRoja.emissiveIntensity = 2.0 + 1.1 * Math.sin(t * 5.0);
      mLuzOro.emissiveIntensity = 1.8 + 0.6 * Math.sin(t * 3.2);

      // Lámpara cialítica con micro-balanceo orgánico casi imperceptible
      cialitica.rotation.z = Math.sin(t * 0.9) * 0.015;

      motas.pintar(t);

      r1.mostrar(ctx.entre(t, 5.2, 6.0) - ctx.entre(t, 7.3, 7.7));
      r2.mostrar(ctx.entre(t, 8.0, 8.7) - ctx.entre(t, 9.7, 10.1));
      tituloFinal.mostrar(ctx.entre(t, 9.9, 10.8));
    },
  };
}

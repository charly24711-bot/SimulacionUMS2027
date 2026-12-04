// Kiosco de Simulación Clínica UPMS · Guía 3D de implementación (12 s, 16:9)
export const ajustes = {
  duracion: 12,
  formato: '16:9',
  post: {
    tonemap: 'aces',
    exposicion: 1.08,
    bloom: { fuerza: 0.34, radio: 0.48, umbral: 1.85 },
    ao: { fuerza: 1.1, radio: 0.32 },
    grano: 0.03,
    vineta: 0.32,
    aberracion: 0.7,
    grado: {
      contraste: 1.06,
      saturacion: 1.04,
      sombras: '#0c2620',
      luces: '#ffe0a8',
      mezcla: 0.12,
    },
  },
};

export function crear(THREE, ctx) {
  const { escena } = ctx;

  // Paleta cerrada UPMS
  const BOSQUE = '#07170e';
  const ESMERALDA = '#0d2e1c';
  const ORO = '#c5a059';
  const ORO_CLARO = '#e2c275';
  const BLANCO = '#f7faf8';
  const CIAN = '#4fe0ff';
  const VERDE_ECG = '#34d399';

  // Plató oscuro de producto con recorte cálido/frío y suelo espejo
  ctx.fondo({
    tipo: 'radial',
    centro: '#15472c',
    medio: '#081b11',
    borde: '#020704',
    y: 0.45,
    radio: 0.9,
  });
  ctx.niebla('#030a06', 10, 26);
  ctx.entornoEstudio({
    fondo: BOSQUE,
    suelo: '#040c07',
    intensidad: 1.05,
    paneles: [
      { pos: [-5.5, 4, 5], tam: [3.6, 6.5], color: '#fff2dc', fuerza: 3.0 },
      { pos: [6.5, 3.2, 1.5], tam: [0.9, 8.5], color: '#ffffff', fuerza: 3.6 },
      { pos: [0, 3, -7], tam: [8, 2.2], color: CIAN, fuerza: 2.8 },
      { pos: [0, 8.5, 0], tam: [5, 5], color: '#fff7ea', fuerza: 1.4 },
    ],
  });
  ctx.luces.producto({
    centro: [0, 1.05, 0],
    direccion: [-3.2, 5.8, 4.2],
    fuerzaClave: 4.8,
    fuerzaSombra: 1.4,
    area: 4.0,
    recortes: [ORO_CLARO, CIAN],
    fuerzaRecorte: 14,
    fuerzaTope: 1.5,
    ambiente: 0.52,
  });
  ctx.sueloEspejo({ color: '#05120b', reflejo: 0.28, rugosidad: 0.58 });

  // Materiales con detalle (aluminio cepillado, esmeralda mate, oro cepillado, goma)
  const cepOscuro = ctx.texturas.cepillado({
    color: '#14261c',
    rugosidad: 0.34,
    semilla: 4,
    repetir: [1, 2],
  });
  const mAluminioOscuro = new THREE.MeshPhysicalMaterial({
    map: cepOscuro.map,
    roughnessMap: cepOscuro.roughnessMap,
    normalMap: cepOscuro.normalMap,
    color: '#1a2c22',
    metalness: 0.82,
    roughness: 0.42,
    clearcoat: 0.25,
  });
  const mEsmeralda = ctx.superficie('ruido', {
    color: ESMERALDA,
    repetir: [2, 3],
    semilla: 9,
    material: { roughness: 0.48, metalness: 0.18 },
  });
  const mOro = ctx.mat.cepillado(ORO, { roughness: 0.26, metalness: 0.9 });
  const mOroLuz = ctx.mat.luz(ORO_CLARO, 2.4);
  const mGoma = ctx.mat.goma('#141816', { roughness: 0.78 });
  const mCromo = ctx.mat.metal('#d8dde0', { roughness: 0.16 });
  const mLedVerde = ctx.mat.luz(VERDE_ECG, 2.4);
  const mLedCian = ctx.mat.luz(CIAN, 1.6);

  // Textura cenefa superior UPMS
  const texCenefa = ctx.textura2d(1024, 192, (g, w, h) => {
    g.fillStyle = BOSQUE;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = ORO;
    g.lineWidth = 8;
    g.strokeRect(12, 12, w - 24, h - 24);
    g.fillStyle = BLANCO;
    g.font = '700 54px Inter';
    g.textAlign = 'center';
    g.fillText('UPMS · SIMULACIÓN CLÍNICA', w / 2, 94);
    g.fillStyle = ORO_CLARO;
    g.font = '600 26px Inter';
    g.fillText('FILIAL CIUDAD DEL ESTE · ESTACIÓN 3D', w / 2, 146);
  });
  const mCenefa = new THREE.MeshStandardMaterial({
    map: texCenefa,
    emissiveMap: texCenefa,
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0.72,
    roughness: 0.22,
  });

  // Textura pantalla 27" con ECG y telemetría clínica
  const texPantalla = ctx.textura2d(1024, 580, (g, w, h) => {
    g.fillStyle = '#041009';
    g.fillRect(0, 0, w, h);

    // Rejilla clínica sutil
    g.strokeStyle = 'rgba(197, 160, 89, 0.10)';
    g.lineWidth = 1;
    for (let x = 0; x < w; x += 32) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke();
    }
    for (let y = 0; y < h; y += 32) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
    }

    // Cabecera
    g.fillStyle = ESMERALDA;
    g.fillRect(24, 20, w - 48, 56);
    g.strokeStyle = ORO;
    g.lineWidth = 2;
    g.strokeRect(24, 20, w - 48, 56);
    g.fillStyle = ORO_CLARO;
    g.font = '700 22px Inter';
    g.fillText('UPMS · MONITOR CLÍNICO · PROTOCOLO MARCH', 46, 56);
    g.fillStyle = VERDE_ECG;
    g.font = '700 18px Inter';
    g.fillText('● LAN TRUENAS OK', 790, 56);

    // Panel ECG
    g.fillStyle = 'rgba(7, 23, 14, 0.94)';
    g.fillRect(24, 96, 650, 310);
    g.strokeStyle = 'rgba(52, 211, 153, 0.45)';
    g.strokeRect(24, 96, 650, 310);

    g.strokeStyle = VERDE_ECG;
    g.lineWidth = 4;
    g.beginPath();
    const baseY = 250;
    for (let i = 0; i <= 610; i += 3) {
      const x = 44 + i;
      const ph = ((i / 610) * 3.1) % 1;
      let y = baseY;
      if (ph > 0.12 && ph < 0.18) y -= 14 * Math.sin(((ph - 0.12) / 0.06) * Math.PI);
      else if (ph > 0.24 && ph < 0.27) y += 18;
      else if (ph >= 0.27 && ph < 0.32) y -= 115 * Math.sin(((ph - 0.27) / 0.05) * Math.PI);
      else if (ph >= 0.32 && ph < 0.36) y += 34;
      else if (ph > 0.44 && ph < 0.56) y -= 20 * Math.sin(((ph - 0.44) / 0.12) * Math.PI);
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();

    // Tarjetas de signos vitales
    const vitals = [
      ['FC (lpm)', '96', VERDE_ECG],
      ['SpO₂ (%)', '98%', CIAN],
      ['PA (mmHg)', '118/76', ORO_CLARO],
    ];
    vitals.forEach(([lbl, val, col], idx) => {
      const y = 96 + idx * 106;
      g.fillStyle = 'rgba(13, 46, 28, 0.9)';
      g.fillRect(694, y, 306, 94);
      g.strokeStyle = 'rgba(197, 160, 89, 0.45)';
      g.strokeRect(694, y, 306, 94);
      g.fillStyle = '#a1b2a8';
      g.font = '600 17px Inter';
      g.fillText(lbl, 714, y + 30);
      g.fillStyle = col;
      g.font = '700 40px Inter';
      g.fillText(val, 714, y + 76);
    });

    // Barra inferior
    g.fillStyle = ESMERALDA;
    g.fillRect(24, 428, w - 48, 126);
    g.strokeStyle = 'rgba(197, 160, 89, 0.5)';
    g.strokeRect(24, 428, w - 48, 126);
    g.fillStyle = BLANCO;
    g.font = '700 24px Inter';
    g.fillText('Estación Lista · Acerque Carnet Estudiantil al Lector RFID', 48, 480);
    g.fillStyle = ORO_CLARO;
    g.font = '500 19px Inter';
    g.fillText('Sincronización en red cerrada → TrueNAS (192.168.3.4) + Panel Docente', 48, 520);
  });
  const mPantalla = new THREE.MeshStandardMaterial({
    map: texPantalla,
    emissiveMap: texPantalla,
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0.92,
    roughness: 0.16,
    metalness: 0.04,
  });

  // ---- Ensamblaje del Kiosco UPMS ----
  const kiosco = new THREE.Group();
  escena.add(kiosco);

  // 1. Base y gabinete inferior (Mini-PC + UPS + LAN)
  const grupoBase = new THREE.Group();
  const placaBase = ctx.caja(1.06, 0.055, 0.94, mAluminioOscuro, 0.02);
  placaBase.position.set(0, 0.028, 0.06);
  const ribeteBase = ctx.caja(1.08, 0.018, 0.96, mOro, 0.006);
  ribeteBase.position.set(0, 0.06, 0.06);
  const gabineteInf = ctx.caja(0.76, 0.96, 0.54, mEsmeralda, 0.03);
  gabineteInf.position.set(0, 0.55, -0.02);

  // Columnas laterales + tiras LED doradas
  [-0.4, 0.4].forEach((x) => {
    const col = ctx.caja(0.055, 1.98, 0.58, mAluminioOscuro, 0.02);
    col.position.set(x, 1.05, -0.02);
    const tira = ctx.caja(0.016, 1.82, 0.016, mOroLuz, 0.004);
    tira.position.set(x > 0 ? x + 0.024 : x - 0.024, 1.05, 0.25);
    grupoBase.add(col, tira);
  });

  // Rejillas de ventilación + LED LAN TrueNAS
  for (let i = 0; i < 6; i++) {
    const rej = ctx.caja(0.44, 0.018, 0.025, mAluminioOscuro, 0.005);
    rej.position.set(0, 0.2 + i * 0.048, 0.252);
    grupoBase.add(rej);
  }
  const ledLan = ctx.esfera(0.016, mLedVerde, 16);
  ledLan.position.set(0.26, 0.5, 0.255);
  grupoBase.add(placaBase, ribeteBase, gabineteInf, ledLan);
  kiosco.add(grupoBase);

  // 2. Respaldo superior + Cenefa iluminada
  const grupoCabecera = new THREE.Group();
  const respaldoSup = ctx.caja(0.76, 1.0, 0.22, mEsmeralda, 0.025);
  respaldoSup.position.set(0, 1.54, -0.16);
  const cajaCenefa = ctx.caja(0.92, 0.18, 0.28, mAluminioOscuro, 0.025);
  cajaCenefa.position.set(0, 2.02, -0.09);
  const letrero = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.15), mCenefa);
  letrero.position.set(0, 2.02, 0.052);
  grupoCabecera.add(respaldoSup, cajaCenefa, letrero);
  kiosco.add(grupoCabecera);

  // 3. Monitor Táctil Médico 27" (inclinado 15°)
  const grupoMonitor = new THREE.Group();
  grupoMonitor.position.set(0, 1.5, 0.05);
  grupoMonitor.rotation.x = -0.22;
  const chasisMon = ctx.caja(0.82, 0.49, 0.045, mAluminioOscuro, 0.015);
  const marcoOro = ctx.caja(0.84, 0.51, 0.02, mOro, 0.01);
  marcoOro.position.z = -0.01;
  const cristalMon = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.43), mPantalla);
  cristalMon.position.z = 0.024;
  grupoMonitor.add(chasisMon, marcoOro, cristalMon);
  kiosco.add(grupoMonitor);

  // 4. Bandeja Ergonómica + Teclado + Mouse + Lector RFID/QR
  const grupoBandeja = new THREE.Group();
  grupoBandeja.position.set(0, 1.06, 0.4);
  const mesa = ctx.caja(0.92, 0.048, 0.44, mAluminioOscuro, 0.018);
  const bordeOro = ctx.caja(0.935, 0.015, 0.455, mOro, 0.006);
  bordeOro.position.y = -0.02;
  const teclado = ctx.caja(0.42, 0.018, 0.16, mGoma, 0.006);
  teclado.position.set(-0.1, 0.032, 0.04);
  const mouse = ctx.caja(0.068, 0.024, 0.11, mGoma, 0.012);
  mouse.position.set(0.18, 0.032, 0.04);
  const lectorRfid = ctx.caja(0.14, 0.026, 0.16, mEsmeralda, 0.01);
  lectorRfid.position.set(0.33, 0.034, 0.05);
  const placaRfid = ctx.caja(0.1, 0.008, 0.11, mLedCian, 0.003);
  placaRfid.position.set(0.33, 0.049, 0.05);
  grupoBandeja.add(mesa, bordeOro, teclado, mouse, lectorRfid, placaRfid);
  kiosco.add(grupoBandeja);

  // 5. Dock Lateral Clínico (Auriculares + Estetoscopio USB)
  const grupoDock = new THREE.Group();
  const brazoDer = ctx.caja(0.16, 0.032, 0.14, mOro, 0.01);
  brazoDer.position.set(0.49, 1.24, 0.1);
  const diadema = ctx.toro(0.095, 0.014, mGoma);
  diadema.position.set(0.54, 1.17, 0.12);
  diadema.rotation.z = Math.PI;
  [-0.085, 0.085].forEach((dx) => {
    const copa = ctx.cilindroBisel(0.048, 0.034, mGoma, { bisel: 0.008 });
    copa.rotation.z = Math.PI / 2;
    copa.position.set(0.54 + dx, 1.13, 0.12);
    const aroCopa = ctx.toro(0.042, 0.005, mOro);
    aroCopa.rotation.y = Math.PI / 2;
    aroCopa.position.set(0.54 + (dx > 0 ? dx + 0.018 : dx - 0.018), 1.13, 0.12);
    grupoDock.add(copa, aroCopa);
  });

  // Estetoscopio USB lado izquierdo
  const brazoIzq = ctx.caja(0.12, 0.028, 0.11, mOro, 0.008);
  brazoIzq.position.set(-0.46, 1.22, 0.1);
  const campana = ctx.cilindroBisel(0.04, 0.022, mOro, { bisel: 0.005 });
  campana.rotation.z = Math.PI / 2;
  campana.position.set(-0.49, 1.11, 0.12);
  const cable = ctx.tubo(
    [
      [-0.49, 1.1, 0.12],
      [-0.52, 0.92, 0.14],
      [-0.44, 0.78, 0.1],
    ],
    0.007,
    mGoma,
  );
  grupoDock.add(brazoDer, diadema, brazoIzq, campana, cable);
  kiosco.add(grupoDock);

  // Taburete clínico ergonómico frente al kiosco
  const taburete = new THREE.Group();
  const asiento = ctx.cilindroBisel(0.22, 0.075, mEsmeralda, { bisel: 0.02 });
  asiento.position.y = 0.66;
  const vastago = ctx.cilindro(0.028, 0.028, 0.56, mCromo, 24);
  vastago.position.y = 0.35;
  const pieTab = ctx.cilindroBisel(0.26, 0.036, mCromo, { bisel: 0.01 });
  pieTab.position.y = 0.04;
  taburete.add(asiento, vastago, pieTab);
  taburete.position.set(0, 0, 1.08);
  escena.add(taburete);

  // Sombras de contacto y partículas de bokeh
  ctx.sombraContacto(kiosco, { radio: 1.15, opacidad: 0.78 });
  ctx.sombraContacto(taburete, { radio: 0.45, opacidad: 0.55 });
  const motas = ctx.particulas({
    tipo: 'motas',
    cantidad: 42,
    centro: [0, 1.8, -3.5],
    zona: [10, 4.5, 4],
    colores: [ORO_CLARO, CIAN],
    tam: 0.045,
    velocidad: 0.14,
    semilla: 21,
  });
  escena.add(motas);

  // Base para animación de entrada escalonada
  [grupoBase, grupoCabecera, grupoMonitor, grupoBandeja, grupoDock, taburete].forEach((g) =>
    ctx.base(g),
  );

  // Cámara cinematográfica con cambios de foco
  const cam = ctx.camaraPorClaves(
    [
      { t: 0, pos: [3.3, 2.0, 4.0], mira: [0, 1.08, 0], fov: 30, apertura: 0.32 },
      { t: 2.8, pos: [0.35, 1.7, 1.98], mira: [-0.12, 1.5, 0.06], fov: 25, foco: [0, 1.5, 0.06], apertura: 0.72 },
      { t: 5.4, pos: [0.85, 1.48, 1.68], mira: [0.02, 1.06, 0.42], fov: 25, foco: [0.33, 1.08, 0.45], apertura: 0.8 },
      { t: 8.0, pos: [1.95, 1.26, 1.75], mira: [0.36, 0.96, 0.12], fov: 27, foco: [0.48, 1.1, 0.12], apertura: 0.65 },
      { t: 12.0, pos: [-2.85, 1.68, 4.85], mira: [-0.82, 1.04, 0.08], fov: 29, foco: [0, 1.18, 0], apertura: 0.32 },
    ],
    { deriva: 0.045 },
  );

  // Rótulos finos numerados + Titular final de anuncio
  const r1 = ctx.rotulo({
    texto: 'Monitor Táctil 27"',
    sub: 'vidrio antirreflejo · 15°',
    num: 1,
    en: grupoMonitor,
    desplaza: [-0.32, 0.16, 0.02],
    lado: 'izquierda',
    dist: 95,
    tema: 'oscuro',
    acento: ORO_CLARO,
  });
  const r2 = ctx.rotulo({
    texto: 'Bandeja & RFID',
    sub: 'fichaje por carnet UPMS',
    num: 2,
    en: grupoBandeja,
    desplaza: [0.22, 0.04, 0.05],
    lado: 'arriba',
    dist: 95,
    tema: 'oscuro',
    acento: CIAN,
  });
  const r3 = ctx.rotulo({
    texto: 'Dock Clínico + LAN',
    sub: 'auriculares, estetoscopio y TrueNAS',
    num: 3,
    en: grupoDock,
    desplaza: [0.54, 1.15, 0.12],
    lado: 'derecha',
    dist: 105,
    tema: 'oscuro',
    acento: ORO_CLARO,
  });

  const tituloFinal = ctx.titulo({
    texto: 'KIOSCO UPMS',
    etiqueta: 'Guía de Implementación 3D',
    sub: 'Simulación Clínica · Filial Ciudad del Este',
    pos: 'abajo-izquierda',
    tam: 108,
    color: BLANCO,
    colorEtiqueta: ORO_CLARO,
    colorSub: '#b8c9bf',
    fuente: '"Archivo Black"',
    peso: 400,
  });

  return {
    momentos: [
      { t: 0.6, nombre: 'entra' },
      { t: 3.0, nombre: 'pantalla-27' },
      { t: 5.5, nombre: 'bandeja-rfid' },
      { t: 8.1, nombre: 'dock-y-lan' },
      { t: 11.4, nombre: 'plano-final' },
    ],
    pintar(t) {
      cam(t);
      ctx.entrada(grupoBase, t, 0.0, { desde: 'abajo', dur: 0.55 });
      ctx.entrada(grupoCabecera, t, 0.15, { desde: 'arriba', dur: 0.5 });
      ctx.entrada(grupoMonitor, t, 0.28, { desde: 'escala', dur: 0.48 });
      ctx.entrada(grupoBandeja, t, 0.4, { desde: 'abajo', dur: 0.48 });
      ctx.entrada(grupoDock, t, 0.52, { desde: 'derecha', dur: 0.45 });
      ctx.entrada(taburete, t, 0.62, { desde: 'abajo', dur: 0.5 });

      // Pulso sutil en LED de red TrueNAS
      mLedVerde.emissiveIntensity = 2.4 + 1.1 * Math.sin(t * 5.2);
      mLedCian.emissiveIntensity = 2.2 + 0.6 * Math.sin(t * 3.1);

      motas.pintar(t);

      r1.mostrar(ctx.entre(t, 2.3, 3.0) - ctx.entre(t, 4.4, 4.8));
      r2.mostrar(ctx.entre(t, 4.9, 5.5) - ctx.entre(t, 7.0, 7.4));
      r3.mostrar(ctx.entre(t, 7.5, 8.1) - ctx.entre(t, 9.5, 9.9));
      tituloFinal.mostrar(ctx.entre(t, 9.8, 10.7));
    },
  };
}

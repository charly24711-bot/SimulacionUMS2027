#!/usr/bin/env node
/**
 * Levanta el entorno local completo de UPMS Simulación 2027 en UNA sola terminal:
 *   1. Proxy seguro Gemini  -> http://localhost:5174  (chat + voz + actas + monitoreo docente)
 *   2. Interfaz Vite        -> http://localhost:5173  (web del simulador)
 *
 * Uso:  npm run start:local
 * Salir: Ctrl+C (mata ambos procesos).
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WEB_PORT = 5173;
const AUTO_RESTART = process.argv.includes('--auto-restart');

// Lee .env.local igual que el proxy, para usar el mismo puerto y no duplicar configuración.
function loadEnvLocal() {
  const envPath = path.join(ROOT, '.env.local');
  const env = {};
  if (!fs.existsSync(envPath)) return env;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq > 0) env[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim();
  }
  return env;
}

const envLocal = loadEnvLocal();
const API_PORT = Number(process.env.API_PROXY_PORT || envLocal.API_PROXY_PORT || 5174);

function isPortBusy(port) {
  return new Promise((resolve) => {
    const socket = net.connect({ host: '127.0.0.1', port }, () => {
      socket.destroy();
      resolve(true);
    });
    socket.on('error', () => resolve(false));
    socket.setTimeout(800, () => {
      socket.destroy();
      resolve(false);
    });
  });
}

async function assertPortsFree() {
  const checks = [
    [API_PORT, 'proxy API'],
    [WEB_PORT, 'interfaz Vite'],
  ];
  const busy = [];
  for (const [port, label] of checks) {
    if (await isPortBusy(port)) busy.push(`${label} (puerto ${port})`);
  }
  if (busy.length) {
    console.error('\n[UPMS] No puedo arrancar: ya hay algo escuchando en:');
    for (const b of busy) console.error(`   - ${b}`);
    console.error('\nCerrá esa instancia (Ctrl+C en su terminal) o cambiá el puerto y volvé a intentar.\n');
    process.exit(1);
  }
}

const VITE_BIN = path.join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js');

function start() {
  if (!fs.existsSync(path.join(ROOT, 'node_modules'))) {
    console.error('\n[UPMS] Falta node_modules. Ejecutá primero:  npm install\n');
    process.exit(1);
  }
  if (!fs.existsSync(VITE_BIN)) {
    console.error('\n[UPMS] No se encontró Vite en node_modules. Ejecutá:  npm install\n');
    process.exit(1);
  }
  if (!fs.existsSync(path.join(ROOT, '.env.local'))) {
    console.warn('[UPMS] Aviso: no existe .env.local — el chat y la voz con IA no van a funcionar.');
    console.warn('[UPMS] Copiá .env.example a .env.local y poné tu GEMINI_API_KEY.\n');
  } else if (!envLocal.GEMINI_API_KEY) {
    console.warn('[UPMS] Aviso: .env.local no define GEMINI_API_KEY — chat/voz deshabilitados.\n');
  }

  const children = [];
  let shuttingDown = false;

  function shutdown(code = 0) {
    if (shuttingDown) return;
    shuttingDown = true;
    for (const child of children) {
      if (!child.killed) {
        try {
          child.kill('SIGTERM');
        } catch {
          /* ignora */
        }
      }
    }
    setTimeout(() => process.exit(code), 300);
  }

  function launch(name, args) {
    const child = spawn(process.execPath, args, {
      cwd: ROOT,
      stdio: 'inherit',
      env: { ...process.env, ...envLocal },
    });
    child.on('exit', (code) => {
      if (shuttingDown) return;
      if (AUTO_RESTART) {
        console.error(`\n[UPMS] El proceso "${name}" terminó (código ${code}). Reiniciando en 2 s...`);
        setTimeout(() => {
          if (!shuttingDown) launch(name, args);
        }, 2000);
        return;
      }
      console.error(`\n[UPMS] El proceso "${name}" terminó (código ${code}). Cierro el entorno.`);
      shutdown(code ?? 1);
    });
    child.on('error', (err) => {
      console.error(`\n[UPMS] No pude iniciar "${name}": ${err.message}`);
      if (AUTO_RESTART) {
        setTimeout(() => {
          if (!shuttingDown) launch(name, args);
        }, 3000);
        return;
      }
      shutdown(1);
    });
    children.push(child);
    return child;
  }

  console.log('\n────────────────────────────────────────────────────────────');
  console.log('  UPMS · Simulación Clínica 2027 — entorno local');
  console.log('────────────────────────────────────────────────────────────');
  console.log(`  Web (abrí esto):   http://localhost:${WEB_PORT}`);
  console.log(`  Proxy IA (API):    http://localhost:${API_PORT}/api/health`);
  console.log('  Salir:             Ctrl+C');
  console.log('────────────────────────────────────────────────────────────\n');

  launch('proxy', [path.join(ROOT, 'server', 'api-proxy.mjs')]);
  launch('web', [VITE_BIN, '--configLoader', 'runner']);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

await assertPortsFree();
start();

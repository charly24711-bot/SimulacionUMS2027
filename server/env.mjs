/**
 * Carga .env.local AL IMPORTARSE.
 *
 * Debe importarse antes que cualquier módulo que lea process.env en su nivel
 * superior (por ejemplo study.mjs), porque los imports de ES se ejecutan antes
 * del cuerpo del módulo que los importa.
 */
import fs from 'node:fs';
import path from 'node:path';

const envPath = path.resolve(process.cwd(), '.env.local');

if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq > 0) {
      const key = trimmed.slice(0, eq).trim();
      const val = trimmed.slice(eq + 1).trim();
      // .env.local tiene prioridad sobre variables de entorno obsoletas
      if (val !== '') process.env[key] = val;
    }
  }
}

export const ENV_FILE = fs.existsSync(envPath) ? envPath : null;

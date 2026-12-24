/**
 * Suma el consumo de tokens registrado en los archivos de sesión de DSH.
 * Descomprime zstd multi-frame (los logs se escriben en frames concatenados).
 */
const fs = require('node:fs');
const zlib = require('node:zlib');

const MAGIC = Buffer.from([0x28, 0xb5, 0x2f, 0xfd]);

function decompressAll(p) {
  const buf = fs.readFileSync(p);
  const offsets = [];
  let i = 0;
  while ((i = buf.indexOf(MAGIC, i)) !== -1) {
    offsets.push(i);
    i += 4;
  }
  const out = [];
  for (let k = 0; k < offsets.length; k++) {
    const start = offsets[k];
    const end = k + 1 < offsets.length ? offsets[k + 1] : buf.length;
    try {
      out.push(zlib.zstdDecompressSync(buf.subarray(start, end)));
    } catch {
      /* frame corrupto o falso positivo */
    }
  }
  return Buffer.concat(out).toString('utf8');
}

function usageTotals(text) {
  const totals = { records: 0, input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 };
  for (const line of text.split('\n')) {
    if (!line) continue;
    let o;
    try {
      o = JSON.parse(line);
    } catch {
      continue;
    }
    const stack = [o];
    while (stack.length) {
      const cur = stack.pop();
      if (!cur || typeof cur !== 'object') continue;
      if (cur.usage && typeof cur.usage === 'object') {
        const u = cur.usage;
        totals.records += 1;
        totals.input += Number(u.inputTokens) || 0;
        totals.output += Number(u.outputTokens) || 0;
        totals.cacheRead += Number(u.cacheReadTokens) || 0;
        totals.cacheWrite += Number(u.cacheWriteTokens) || 0;
        totals.total += Number(u.totalTokens) || 0;
      }
      for (const k of Object.keys(cur)) {
        const v = cur[k];
        if (v && typeof v === 'object') stack.push(v);
      }
    }
  }
  return totals;
}

const files = process.argv.slice(2);
const grand = { records: 0, input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 };
for (const p of files) {
  try {
    const t = usageTotals(decompressAll(p));
    console.log(
      `${p.split('\\').slice(-2, -1)[0]}: ${t.records} llamadas | entrada ${t.input.toLocaleString()} | caché ${t.cacheRead.toLocaleString()} | salida ${t.output.toLocaleString()} | total ${t.total.toLocaleString()}`,
    );
    for (const k of Object.keys(grand)) grand[k] += t[k];
  } catch (e) {
    console.log(`${p}: ERROR ${e.message}`);
  }
}

// deepseek-flash, off-peak (USD por 1M)
const P = { cacheRead: 0.003, input: 0.15, output: 0.6 };
const costRead = (grand.cacheRead / 1e6) * P.cacheRead;
const costInput = (grand.input / 1e6) * P.input;
const costOutput = (grand.output / 1e6) * P.output;
const total = costRead + costInput + costOutput;

console.log('\n=== TOTAL ===');
console.log(`llamadas: ${grand.records}`);
console.log(`entrada sin caché: ${grand.input.toLocaleString()} tokens → US$ ${costInput.toFixed(4)}`);
console.log(`entrada en caché:  ${grand.cacheRead.toLocaleString()} tokens → US$ ${costRead.toFixed(4)}`);
console.log(`salida:            ${grand.output.toLocaleString()} tokens → US$ ${costOutput.toFixed(4)}`);
console.log(`suma reportada:    ${grand.total.toLocaleString()} tokens`);
console.log(`COSTO off-peak:    US$ ${total.toFixed(4)}  (~Gs. ${Math.round(total * 7800).toLocaleString('es-PY')})`);
console.log(`COSTO peak:        US$ ${(total * 2).toFixed(4)}`);

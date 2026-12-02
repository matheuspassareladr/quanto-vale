// Patroa do Brás — base de fornecedores.
// GET /api/bras?k=COD1,COD2  → { plano: {app, calc, loja10}, total, fornecedores }
// Sem código válido: modo teste (3 fornecedores por nicho, sem dados completos do resto).
import { createHash } from 'node:crypto';
import { FORN } from './_bras_dados.js';
import { json } from './_lib.js';

// Só os hashes ficam no código (o repositório é público).
const HASH = {
  app: ['24aca4227750ec3622b1f0f1bcf6b787e5b38693b8b2bf4874925e47af1ac120'],
  calc: ['fab8ecd13bc25df4783dca4cf9a0c1a05c4a3fd697ce5f02a30500c5321f06a2'],
  loja10: ['8e3c6f2314c61775f00f76699846cf5d037f0f9bca7a6c9e16b4e1f43f1b6e43'],
  grupo: ['34b98e97256181690c27523225c4020c1faa62afcd6b7f998c7422f7aab5d2f8']
};
const h = c => createHash('sha256').update(String(c).trim().toUpperCase()).digest('hex');

export default async function handler(req, res) {
  const codigos = String(req.query?.k || '').split(',').map(s => s.trim()).filter(Boolean).slice(0, 6);
  const plano = { app: false, calc: false, loja10: false, grupo: false };
  for (const c of codigos) { const x = h(c); for (const [p, hs] of Object.entries(HASH)) if (hs.includes(x)) plano[p] = true; }
  if (plano.calc || plano.loja10 || plano.grupo) plano.app = plano.app || false;
  res.setHeader('cache-control', 'no-store');
  const nichos = {};
  for (const f of FORN) for (const n of f.nichos) nichos[n] = (nichos[n] || 0) + 1;
  if (plano.app) return json(res, 200, { plano, total: FORN.length, nichos, fornecedores: FORN });
  // modo teste: 3 por nicho principal, completos; o resto só como contagem
  const amostra = [], vistos = new Set();
  for (const n of ['Feminino', 'Masculino', 'Jeans', 'Plus Size', 'Infantil', 'Fitness']) {
    for (const f of FORN.filter(f => f.nichos.includes(n) && (f.wa || f.ig)).slice(0, 3)) if (!vistos.has(f.id)) { vistos.add(f.id); amostra.push(f); }
  }
  return json(res, 200, { plano, total: FORN.length, nichos, fornecedores: amostra, teste: true });
}

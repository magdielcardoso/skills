#!/usr/bin/env node
/**
 * checar_copy.mjs — Checagem MECÂNICA de legibilidade, gancho e limites técnicos.
 * IMPORTANTE: "LEGIBILIDADE_OK" NÃO significa anúncio forte! A força emocional
 * é avaliada pelo processo "parece que me escutou" em references/copy-e-nota-de-corte.md.
 * Zero dependências externas (Node.js ESM).
 */
import fs from "node:fs";

const LIMITES = {
  "meta-feed": { preview: 125, textoMax: 3000, titulo: 27, descricao: 25, aviso: "FB Feed: gancho deve caber em ~125 chars (antes de Ver mais); texto completo pode ser maior e natural." },
  "meta-ig": { preview: 125, textoMax: 3000, titulo: 40, descricao: 25, aviso: "IG Feed/Stories: gancho antes de ~125 chars; texto completo pode ser maior e natural." },
  "meta-reels": { preview: 40, textoMax: 3000, titulo: 55, descricao: 0, aviso: "FB Reels: prévia curta (~40 chars)." },
  "google-rsa": { preview: 90, textoMax: 90, titulo: 30, descricao: 90, aviso: "Limites RÍGIDOS Google RSA (título 30, descrição 90)." },
  "google-pmax": { preview: 90, textoMax: 90, titulo: 30, descricao: 90, aviso: "Limites RÍGIDOS PMax (título 30, longo/desc 90)." },
  "google-demand-gen": { preview: 90, textoMax: 90, titulo: 40, descricao: 90, aviso: "Limites RÍGIDOS Demand Gen (título 40, >=1<=30, desc 90)." },
  "generico": { preview: 125, textoMax: 3000, titulo: 60, descricao: 90, aviso: "Checagem geral de legibilidade e ritmo." },
};

const JARGAO = [
  "benchmark", "benchmarks", "roi", "roas", "cpa", "cpl", "cpm", "ctr", "cpc",
  "ltv", "cac", "churn", "saas", "ux", "ui", "kpi", "kpis", "crm", "erp",
  "pipeline", "lead", "leads", "funil", "conversão", "escalabilidade",
  "performance", "stakeholder", "onboarding", "mindset", "growth",
  "framework", "copywriting", "design system", "api", "webhook", "endpoint",
  "algoritmo", "engajamento", "monetização", "metodologia", "disruptivo",
  "ecossistema", "sinergia", "otimização", "otimizar", "alavancar",
  "solução completa", "alta qualidade", "técnicas avançadas", "eletrocefalograma",
];

const CTAS = [
  /\bclique\b/i, /\btoque\b/i, /\bacesse\b/i, /\bentre\b/i, /\bcompre\b/i,
  /\bgaranta\b/i, /\bchame\b/i, /\bfale\b/i, /\bbaixe\b/i, /\bveja\b/i,
  /\bassine\b/i, /\bpeça\b/i, /\bcomece\b/i, /\bteste\b/i, /\bcadastre/i,
  /\bagende\b/i, /\breceba\b/i, /\bmande\b/i, /\bescolha\b/i, /\breserve\b/i,
  /\bpega\b/i, /\bpegue\b/i, /\benvie\b/i, /\bresponda\b/i,
  /\bcurta\b/i, /\bcomente\b/i, /\bsalve\b/i, /\bcompartilhe\b/i,
];

function contarSilabasAprox(p) {
  const l = p.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z]/g, "");
  if (l.length <= 2) return 1;
  const g = l.match(/[aeiou]+/g);
  return g ? Math.max(1, g.length) : 1;
}

function palavrasDe(t) {
  return (t || "").replace(/R\$\s*\d+[.,\d]*/g, "VALOR").match(/[\p{L}\p{N}%]+/gu) || [];
}

function frasesDe(t) {
  return (t || "").split(/[.!?\n]+/).map((s) => s.trim()).filter((s) => s.length > 0 && palavrasDe(s).length > 0);
}

function checar(peca) {
  const formato = peca.formato && LIMITES[peca.formato] ? peca.formato : "generico";
  const lim = LIMITES[formato];
  const ehGoogle = formato.startsWith("google-");
  const texto = peca.texto || "";
  const gancho = peca.gancho || frasesDe(texto)[0] || "";
  const corpo = [texto, peca.titulo, peca.descricao].filter(Boolean).join(". ");

  const frases = frasesDe(texto);
  const palavras = palavrasDe(texto);
  const tams = frases.map((f) => palavrasDe(f).length);
  const media = tams.length ? tams.reduce((a, b) => a + b, 0) / tams.length : 0;
  const maxPal = tams.length ? Math.max(...tams) : 0;
  const curtasSeguidas = tams.length >= 4 && tams.filter((n) => n <= 5).length / tams.length >= 0.75;
  const longas = palavras.filter((p) => p !== "VALOR" && !/^\d/.test(p) && contarSilabasAprox(p) >= 5);
  const pctLongas = palavras.length ? (longas.length / palavras.length) * 100 : 0;

  const corpoLow = corpo.toLowerCase();
  const jargoes = JARGAO.filter((j) => {
    const e = j.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp("(?<![\\p{L}])" + e + "(?![\\p{L}])", "iu").test(corpoLow);
  });

  const campoCta = ehGoogle ? [texto, peca.descricao].filter(Boolean).join(". ") : texto;
  const frasesCta = frasesDe(campoCta).filter((f) => CTAS.some((re) => re.test(f)));

  const bloqueios = [];
  const alertas = [];

  if (ehGoogle && texto.length > lim.textoMax) bloqueios.push("Descrição/texto: " + texto.length + "/" + lim.textoMax + " chars (limite rígido)");
  if (!ehGoogle && texto.length > lim.textoMax) bloqueios.push("Texto completo: " + texto.length + "/" + lim.textoMax + " chars (acima da referência documentada)");
  if (peca.titulo && peca.titulo.length > lim.titulo) {
    const m = "Título: " + peca.titulo.length + "/" + lim.titulo + " chars";
    if (ehGoogle) bloqueios.push(m + " (limite rígido)");
    else alertas.push(m + " (pode truncar no posicionamento)");
  }
  if (peca.descricao && lim.descricao > 0 && peca.descricao.length > lim.descricao) {
    const m = "Descrição: " + peca.descricao.length + "/" + lim.descricao + " chars";
    if (ehGoogle) bloqueios.push(m + " (limite rígido)");
    else alertas.push(m + " (pode truncar)");
  }
  if (!ehGoogle && gancho.length > lim.preview) alertas.push("Gancho (" + gancho.length + " chars) passa da prévia visível (~" + lim.preview + " chars antes de Ver mais).");
  if (media > 18) bloqueios.push("Média de palavras/frase muito alta: " + media.toFixed(1) + " (ideal 7–14 em fala natural)");
  else if (media > 15) alertas.push("Média de palavras/frase um pouco alta: " + media.toFixed(1) + " (ideal 7–14)");
  if (maxPal > 28) bloqueios.push("Frase longa demais: " + maxPal + " palavras (quebre em duas)");
  else if (maxPal > 22) alertas.push("Frase passando de 22 palavras (" + maxPal + "): confira em voz alta");
  if (!ehGoogle && curtasSeguidas) alertas.push("Ritmo muito picotado/telegráfico (" + tams.join(", ") + " palavras): leia em voz alta para soar natural.");
  if (pctLongas > 10) alertas.push("Palavras longas (>=5 sílabas aprox.): " + pctLongas.toFixed(1) + "% (" + [...new Set(longas)].join(", ") + ")");
  if (jargoes.length > 0) bloqueios.push("Jargão ou frase clichê: " + jargoes.join(", "));
  if (frasesCta.length > 2) alertas.push("Várias chamadas para ação (" + frasesCta.length + "): mantenha 1 ação só.");

  const status = bloqueios.length > 0 ? "BLOQUEADO_TECNICO" : alertas.length > 0 ? "COM_ALERTAS" : "LEGIBILIDADE_OK";
  return {
    nome: peca.nome || "(sem nome)",
    formato,
    status_mecanico: status,
    aviso_escopo: "Mede só legibilidade e limites técnicos — NÃO garante força persuasiva.",
    chars: { gancho: gancho.length + "/" + lim.preview, texto_total: texto.length + "/" + lim.textoMax, titulo: peca.titulo ? peca.titulo.length + "/" + lim.titulo : "-", descricao: peca.descricao ? peca.descricao.length + "/" + lim.descricao : "-" },
    legibilidade: { frases: frases.length, palavras: palavras.length, mediaPalavrasFrase: Number(media.toFixed(1)), maxPalavrasFrase: maxPal, pctLongasAprox: Number(pctLongas.toFixed(1)), jargoes, frasesComCta: frasesCta.length },
    bloqueios,
    alertas,
  };
}


// ---------- Formato KV (anúncio final para escaneamento) ----------
// Limites de palavras são ESCOLHA NOSSA (não são limite de plataforma).
const KV_LIMITES = { headline: 8, subtitulo: 16, apoioLinhas: 1, textoAcimaFrases: 3, titulo: 27 };

const BOTOES_META = [
  "saiba mais", "comprar agora", "cadastre-se", "enviar mensagem", "enviar mensagem pelo whatsapp",
  "baixar", "inscrever-se", "solicitar orçamento", "agendar agora", "fale conosco", "reservar agora",
  "candidatar-se", "obter oferta", "assistir mais", "ligar agora", "ver mais",
];

// Sinais de pressão na pessoa (heurística; a revisão humana decide).
const PRESSAO_NA_PESSOA = [
  /cachorro molhado/i, /pedir desculpa/i, /pede desculpa/i, /você nem (tem|fuma)/i,
  /lavando louça/i, /vergonha/i, /preguiç/i, /desorganizad[oa] você/i, /você (é|foi) (ruim|burr|desleixad|relaxad)/i,
];

const PALAVRAS_PESSOA = /\b(você|voce|seu|sua|seus|suas|teu|tua)\b/i;

function norm(t) {
  return (t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
}

function checarKV(peca) {
  const bloqueios = [];
  const alertas = [];
  const campos = ["headline", "subtitulo", "botao_arte", "botao_plataforma", "imagem", "texto_acima", "titulo_anuncio"];
  for (const c of campos) if (!peca[c] || !String(peca[c]).trim()) bloqueios.push(`Campo obrigatório vazio: ${c}`);
  if (!Array.isArray(peca.video) || peca.video.length !== 3) alertas.push("Vídeo deve ter 3 cenas curtas (campo video com 3 itens).");

  const pal = (t) => palavrasDe(t).length;
  const nHead = pal(peca.headline);
  const nSub = pal(peca.subtitulo);
  if (nHead > KV_LIMITES.headline + 2) bloqueios.push(`Headline com ${nHead} palavras (escolha nossa: até ~${KV_LIMITES.headline})`);
  else if (nHead > KV_LIMITES.headline) alertas.push(`Headline com ${nHead} palavras (escolha nossa: até ~${KV_LIMITES.headline})`);
  if (nSub > KV_LIMITES.subtitulo + 3) bloqueios.push(`Subtítulo com ${nSub} palavras (escolha nossa: até ~${KV_LIMITES.subtitulo})`);
  else if (nSub > KV_LIMITES.subtitulo) alertas.push(`Subtítulo com ${nSub} palavras (escolha nossa: até ~${KV_LIMITES.subtitulo})`);
  if (peca.apoio && String(peca.apoio).includes("\n")) bloqueios.push("Apoio com mais de 1 linha.");
  const frasesAcima = frasesDe(peca.texto_acima);
  if (frasesAcima.length > KV_LIMITES.textoAcimaFrases) alertas.push(`Texto acima da arte com ${frasesAcima.length} frases (esperado 1 a 3).`);
  if (peca.titulo_anuncio && peca.titulo_anuncio.length > KV_LIMITES.titulo) alertas.push(`Título do anúncio com ${peca.titulo_anuncio.length} chars (referência Meta ~${KV_LIMITES.titulo}).`);

  // Texto acima não repete a headline
  if (peca.headline && peca.texto_acima && norm(peca.texto_acima).includes(norm(peca.headline))) alertas.push("Texto acima da arte repete a headline.");

  // Botão da plataforma precisa ser uma opção fixa
  if (peca.botao_plataforma && !BOTOES_META.map(norm).includes(norm(peca.botao_plataforma))) {
    alertas.push(`Botão da plataforma "${peca.botao_plataforma}" não está na lista de opções fixas conhecidas; confira no Gerenciador.`);
  }

  const tudo = [peca.headline, peca.subtitulo, peca.apoio, peca.botao_arte, peca.texto_acima, peca.titulo_anuncio, peca.base_emocional, ...(peca.video || [])].filter(Boolean).join("\n");
  if (/[—–]/.test(tudo)) bloqueios.push("Travessão encontrado.");
  if (/\bkkk+/i.test(tudo)) bloqueios.push("kkk encontrado.");
  const tudoLow = tudo.toLowerCase();
  const jargoes = JARGAO.filter((j) => {
    const e = j.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp("(?<![\\p{L}])" + e + "(?![\\p{L}])", "iu").test(tudoLow);
  });
  if (jargoes.length) bloqueios.push("Jargão ou frase clichê: " + jargoes.join(", "));
  const pressao = PRESSAO_NA_PESSOA.filter((re) => re.test(tudo)).map((re) => re.source);
  if (pressao.length) alertas.push("Possível pressão na pessoa (regra: bata no problema, nunca na pessoa): " + pressao.join(" | "));
  const atrib = /\b(você|voce|vc)\s+(é|e|foi|está|esta)\s+(ruim|burr[oa]|incapaz|desleixad[oa]|desorganizad[oa])\b|\bé\s+(ruim|burr[oa])\s+de\b/i.test(peca.headline || "");
  if (atrib) alertas.push("Headline junta 'você' com julgamento pessoal: confira a política de atributos pessoais da Meta e tenha uma variante sem 'você'.");

  checarClarezaKV(peca, alertas, bloqueios);
  const status = bloqueios.length ? "BLOQUEADO_TECNICO" : alertas.length ? "COM_ALERTAS" : "LEGIBILIDADE_OK";
  return {
    nome: peca.id || peca.nome || "(sem nome)",
    formato: "kv-meta",
    status_mecanico: status,
    aviso_escopo: "Mede só campos, tamanho e sinais mecânicos. Não julga sentimento, cena nem se a imagem carrega a história.",
    palavras: { headline: `${nHead}/~${KV_LIMITES.headline}`, subtitulo: `${nSub}/~${KV_LIMITES.subtitulo}`, texto_acima_frases: frasesAcima.length },
    bloqueios,
    alertas,
  };
}


// ---------- Clareza do KV (seção 2.3) ----------
function checarClarezaKV(peca, alertas, bloqueios) {
  const hs = [peca.headline, peca.subtitulo].filter(Boolean).join(" ").toLowerCase();
  if (Array.isArray(peca.produto_termos) && peca.produto_termos.length) {
    const achou = peca.produto_termos.some((t) => hs.includes(String(t).toLowerCase()));
    peca._produto_no_texto = achou;
    if (!achou) alertas.push(`Teste "o que está à venda?": nenhum termo do produto (${peca.produto_termos.join(", ")}) aparece na headline ou no subtítulo. Leia sem a imagem e confirme.`);
  } else {
    alertas.push('Sem campo produto_termos: faça o teste "o que está à venda?" manualmente, lendo só headline e subtítulo.');
  }
  if (!Array.isArray(peca.so_pode_rodar_se) || !peca.so_pode_rodar_se.length) alertas.push('Sem "Só pode rodar se:".');
  const frasesH = frasesDe(peca.headline);
  if (frasesH.length >= 2 && palavrasDe(peca.headline).length <= 8) alertas.push("Headline em frases muito curtas seguidas: confira se não ficou picada ou enigmática.");
}

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith("--")) {
      const k = argv[i].slice(2);
      const v = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : true;
      out[k] = v;
    }
  }
  return out;
}

const args = parseArgs(process.argv.slice(2));
let pecas = [];
if (args.arquivo) {
  const p = JSON.parse(fs.readFileSync(args.arquivo, "utf8"));
  pecas = Array.isArray(p) ? p : [p];
} else if (args.texto || args.titulo || args.descricao) {
  pecas = [{ nome: args.nome || "peca-1", formato: args.formato || "generico", gancho: args.gancho || "", texto: args.texto || "", titulo: args.titulo || "", descricao: args.descricao || "" }];
} else {
  console.error("Uso: node checar_copy.mjs --formato meta-feed --gancho '...' --texto '...' [--titulo '...'] [--descricao '...']  OU  --arquivo pecas.json");
  process.exit(2);
}

const expandidas = [];
for (const p of pecas) {
  if (Array.isArray(p.variacoes)) {
    if (p.variacoes.length < 2) expandidas.push({ ...p, _poucas: true });
    for (const v of p.variacoes) expandidas.push({ ...p, ...v, variacoes: undefined, id: `${p.id}-${v.variacao || "?"}`, produto_termos: v.produto_termos || p.produto_termos, so_pode_rodar_se: v.so_pode_rodar_se || p.so_pode_rodar_se });
  } else expandidas.push(p);
}
const res = expandidas.map((p) => {
  const r = (p.formato === "kv-meta" || p.headline) ? checarKV(p) : checar(p);
  if (p._poucas) { r.alertas.push("Menos de 2 variações de ângulo para este criativo."); if (r.status_mecanico === "LEGIBILIDADE_OK") r.status_mecanico = "COM_ALERTAS"; }
  if (Array.isArray(p.variacoes) && p.variacoes.length === 0) { r.bloqueios.push("Criativo sem variação."); r.status_mecanico = "BLOQUEADO_TECNICO"; }
  return r;
});
console.log(JSON.stringify(res, null, 2));
process.exit(res.some((r) => r.status_mecanico === "BLOQUEADO_TECNICO") ? 1 : 0);

#!/usr/bin/env node
/**
 * juiz_de_testes.mjs — Decisão com chance (Poisson-Gamma) para anúncios pagos.
 * Inspirado em Comparison Lift (Geng et al., AAAI-21, JD.com), adaptado de
 * cliques (Beta-Binomial) para vendas por real gasto (Poisson-Gamma).
 * Zero dependências externas (Node.js ESM). Semente fixa para reprodução.
 *
 * A produção (julgar) e a simulação (--simular) usam a MESMA função de decisão:
 * decidirComPriors(). p_bate_alvo sai da cauda exata da Gamma.
 *
 * Uso:
 *   node scripts/juiz_de_testes.mjs --arquivo teste.json
 *   node scripts/juiz_de_testes.mjs --testar
 *   node scripts/juiz_de_testes.mjs --simular
 */
import fs from "node:fs";

// ---------- Aleatório ----------
function criarRng(semente) {
  let t = semente >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function normalPadrao(rng) {
  const u1 = Math.max(1e-12, rng());
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

// Amostrador Gamma(shape, rate) via Marsaglia & Tsang (usado só para p_melhor e conferência)
function amostrarGamma(shape, rate, rng) {
  if (shape <= 0 || rate <= 0) return 0;
  if (shape < 1) {
    const u = Math.max(1e-12, rng());
    return amostrarGamma(shape + 1, rate, rng) * Math.pow(u, 1 / shape);
  }
  const d = shape - 1 / 3;
  const c = 1 / Math.sqrt(9 * d);
  while (true) {
    const x = normalPadrao(rng);
    let v = 1 + c * x;
    if (v <= 0) continue;
    v = v * v * v;
    const u = Math.max(1e-12, rng());
    if (u < 1 - 0.0331 * x * x * x * x) return (d * v) / rate;
    if (Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return (d * v) / rate;
  }
}

function amostrarPoisson(lambda, rng) {
  if (lambda <= 0) return 0;
  const L = Math.exp(-lambda);
  let k = 0, p = 1;
  do { k++; p *= rng(); } while (p > L);
  return k - 1;
}

// ---------- Gamma exata ----------
const LANCZOS = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
  12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];

function logGamma(z) {
  if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
  z -= 1;
  let x = 0.99999999999980993;
  for (let i = 0; i < LANCZOS.length; i++) x += LANCZOS[i] / (z + i + 1);
  const t = z + LANCZOS.length - 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
}

// P(a, x): Gamma incompleta regularizada inferior
function gammaP(a, x) {
  if (x <= 0) return 0;
  if (x < a + 1) {
    let termo = 1 / a, soma = termo, ap = a;
    for (let n = 0; n < 1000; n++) {
      ap += 1; termo *= x / ap; soma += termo;
      if (Math.abs(termo) < Math.abs(soma) * 1e-15) break;
    }
    return soma * Math.exp(-x + a * Math.log(x) - logGamma(a));
  }
  return 1 - gammaQcf(a, x);
}

function gammaQcf(a, x) {
  const FPMIN = 1e-300;
  let b = x + 1 - a, c = 1 / FPMIN, d = 1 / b, h = d;
  for (let i = 1; i < 1000; i++) {
    const an = -i * (i - a);
    b += 2;
    d = an * d + b; if (Math.abs(d) < FPMIN) d = FPMIN;
    c = b + an / c; if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    const delta = d * c;
    h *= delta;
    if (Math.abs(delta - 1) < 1e-15) break;
  }
  return Math.exp(-x + a * Math.log(x) - logGamma(a)) * h;
}

// Q(a, x): cauda superior
function gammaQ(a, x) {
  if (x <= 0) return 1;
  return x < a + 1 ? 1 - gammaP(a, x) : gammaQcf(a, x);
}

/**
 * p_bate_alvo exato: λ ~ Gamma(α0 + vendas, taxa = α0·CPA_alvo + gasto).
 * P(CPA ≤ alvo) = P(λ ≥ 1/alvo) = Q(α0 + vendas, α0 + gasto/alvo).
 */
export function pBateAlvoExato(vendas, gasto, cpaAlvo, alpha0) {
  return gammaQ(alpha0 + vendas, alpha0 + gasto / cpaAlvo);
}

function quantilGamma(p, a) {
  let lo = 0, hi = Math.max(10, a * 4 + 20);
  while (gammaP(a, hi) < p) hi *= 2;
  for (let i = 0; i < 200; i++) {
    const m = (lo + hi) / 2;
    if (gammaP(a, m) < p) lo = m; else hi = m;
  }
  return (lo + hi) / 2;
}

// ---------- Limites ----------
export const LIMIARES = {
  melhor_aaai21: 0.90,      // aviso de vencedor do artigo AAAI-21 (Comparison Lift)
  bater_alvo_aumenta: 0.70, // escolha nossa
  bater_alvo_corta: 0.10,   // escolha nossa
  bater_alvo_diminui: 0.25, // escolha nossa
  gasto_min_diminui_x: 1.5, // escolha nossa (zero por azar no alvo: exp(-1.5) = 22.3%)
  gasto_min_corta_x: 3.0,   // escolha nossa (zero por azar no alvo: exp(-3.0) = 5.0%)
  gasto_min_aumenta_sozinho_x: 2.0, // escolha nossa (1 anúncio só)
};

const TIPOS_EVENTO = ["principal", "intermediario"];
const ESTRUTURAS = ["separado", "conjunto_com_varios"];

// ---------- Validação ----------
function validarEntrada(dados) {
  const erros = [];
  if (!dados || typeof dados !== "object") return ["Entrada inválida: JSON esperado."];
  if (!(dados.cpa_alvo > 0) || !Number.isFinite(dados.cpa_alvo)) erros.push("cpa_alvo deve ser > 0.");
  if (dados.evento_verificado !== true && dados.evento_verificado !== false) erros.push("evento_verificado deve ser true ou false.");
  if (dados.tipo_evento !== undefined && !TIPOS_EVENTO.includes(dados.tipo_evento)) {
    erros.push(`tipo_evento desconhecido: "${dados.tipo_evento}". Use "principal" ou "intermediario".`);
  }
  if (dados.estrutura !== undefined && !ESTRUTURAS.includes(dados.estrutura)) {
    erros.push(`estrutura desconhecida: "${dados.estrutura}". Use "separado" ou "conjunto_com_varios".`);
  }
  if (dados.atraso_medio_dias !== undefined && (!(dados.atraso_medio_dias >= 0) || !Number.isFinite(dados.atraso_medio_dias))) {
    erros.push("atraso_medio_dias inválido.");
  }
  if (dados.prior_shape !== undefined && !(dados.prior_shape > 0)) erros.push("prior_shape deve ser > 0.");
  if (!Array.isArray(dados.anuncios) || dados.anuncios.length < 1) {
    erros.push("anuncios deve ser uma lista com >= 1 item.");
    return erros;
  }
  const vistos = new Set();
  for (const a of dados.anuncios) {
    if (!a || typeof a !== "object" || !a.nome) { erros.push("Anúncio sem campo nome."); continue; }
    const chave = String(a.nome).trim().toLowerCase();
    if (vistos.has(chave)) erros.push(`Nome repetido: "${a.nome}". Cada anúncio precisa de nome único.`);
    vistos.add(chave);
    if (!(a.gasto >= 0) || !Number.isFinite(a.gasto)) erros.push(`${a.nome}: gasto inválido.`);
    if (!Number.isInteger(a.vendas) || a.vendas < 0) erros.push(`${a.nome}: vendas deve ser inteiro >= 0.`);
    if (a.impressoes !== undefined && (!(a.impressoes >= 0) || !Number.isFinite(a.impressoes))) erros.push(`${a.nome}: impressoes inválido.`);
    if (a.dias !== undefined && (!(a.dias >= 0) || !Number.isFinite(a.dias))) erros.push(`${a.nome}: dias inválido.`);
    if (a.diminui_executado !== undefined && typeof a.diminui_executado !== "boolean") erros.push(`${a.nome}: diminui_executado deve ser true ou false.`);
    if (a.erro_grave !== undefined && typeof a.erro_grave !== "boolean") erros.push(`${a.nome}: erro_grave deve ser true ou false.`);
  }
  return erros;
}

// ---------- Posterior ----------
function posterior(anuncios, cpaAlvo, alpha0, amostras, semente) {
  const n = anuncios.length;
  const beta0 = alpha0 * cpaAlvo;
  const res = anuncios.map((a) => {
    const shape = alpha0 + a.vendas;
    const rate = beta0 + a.gasto;
    // Faixa do CPA = 1/λ. CPA p10 = 1 / (λ p90); CPA p90 = 1 / (λ p10).
    const l10 = quantilGamma(0.10, shape) / rate;
    const l50 = quantilGamma(0.50, shape) / rate;
    const l90 = quantilGamma(0.90, shape) / rate;
    return {
      p_melhor: n === 1 ? 1 : 0,
      p_bate_alvo: pBateAlvoExato(a.vendas, a.gasto, cpaAlvo, alpha0),
      cpa_p10: 1 / l90,
      cpa_p50: 1 / l50,
      cpa_p90: 1 / l10,
      prob_zero_no_alvo: Math.exp(-a.gasto / cpaAlvo),
    };
  });
  if (n > 1) {
    const rng = criarRng(semente);
    const vitorias = new Array(n).fill(0);
    for (let s = 0; s < amostras; s++) {
      let bestIdx = 0, bestVal = -1;
      for (let i = 0; i < n; i++) {
        const lam = amostrarGamma(alpha0 + anuncios[i].vendas, beta0 + anuncios[i].gasto, rng);
        if (lam > bestVal) { bestVal = lam; bestIdx = i; }
      }
      vitorias[bestIdx]++;
    }
    for (let i = 0; i < n; i++) res[i].p_melhor = vitorias[i] / amostras;
  }
  return res;
}

// ---------- Decisão (função única de produção e simulação) ----------
function decisaoBruta(a, r, cpaAlvo, ehMultiplo) {
  const gx = a.gasto / cpaAlvo;
  if (ehMultiplo && r.p_melhor >= LIMIARES.melhor_aaai21 && r.p_bate_alvo >= LIMIARES.bater_alvo_aumenta) return "AUMENTA";
  if (!ehMultiplo && r.p_bate_alvo >= LIMIARES.bater_alvo_aumenta && gx >= LIMIARES.gasto_min_aumenta_sozinho_x) return "AUMENTA";
  const ruimPorChance = r.p_bate_alvo <= LIMIARES.bater_alvo_corta && gx >= LIMIARES.gasto_min_corta_x;
  const zeroTardio = a.vendas === 0 && gx >= LIMIARES.gasto_min_corta_x;
  if (ruimPorChance || zeroTardio) return "CORTA";
  const fraco = r.p_bate_alvo <= LIMIARES.bater_alvo_diminui && gx >= LIMIARES.gasto_min_diminui_x;
  const zeroMedio = a.vendas === 0 && gx >= LIMIARES.gasto_min_diminui_x && gx < LIMIARES.gasto_min_corta_x;
  if (fraco || zeroMedio) return "DIMINUI";
  return "ESPERA";
}

const direcao = (acao) => (acao === "AUMENTA" ? "bom" : acao === "ESPERA" ? "neutro" : "ruim");

/**
 * Decisão estatística + histórico, por anúncio. Não aplica travas de rastreamento/maturidade.
 */
export function decidirComPriors(dados, opcoes = {}) {
  const anuncios = dados.anuncios;
  const cpaAlvo = dados.cpa_alvo;
  const alphaBase = dados.prior_shape ?? 1.0;
  const amostras = opcoes.amostras ?? dados.amostras ?? 20000;
  const semente = dados.semente ?? 42;
  const estrutura = dados.estrutura || "separado";
  const ehMultiplo = anuncios.length > 1;
  const priors = [alphaBase, 0.5, 2.0];
  const posts = priors.map((al, k) => posterior(anuncios, cpaAlvo, al, amostras, semente + [0, 7, 13][k]));

  return anuncios.map((a, i) => {
    const porPrior = posts.map((p) => decisaoBruta(a, p[i], cpaAlvo, ehMultiplo));
    const dirs = new Set(porPrior.map(direcao));
    let estatistica;
    let regra_prior = "priors concordam";
    if (porPrior.every((x) => x === porPrior[0])) estatistica = porPrior[0];
    else if (dirs.size === 1 && dirs.has("ruim")) {
      estatistica = "DIMINUI";
      regra_prior = "priors concordam que é ruim e discordam só da força: vale a mais branda (DIMINUI)";
    } else {
      estatistica = "ESPERA";
      regra_prior = "priors discordam da direção: ESPERA";
    }

    const jaDiminuiu = a.diminui_executado === true;
    const podeDiminuir = estrutura !== "conjunto_com_varios";
    let acao = estatistica;
    let nota_execucao = null;
    let cortado_por_erro = false;
    if (a.erro_grave === true) {
      acao = "CORTA";
      cortado_por_erro = true;
      nota_execucao = "erro grave (link quebrado, página fora do ar, evento errado ou duplicado, anúncio irregular): para na hora";
    } else if (estatistica === "CORTA" && !jaDiminuiu) {
      if (podeDiminuir) {
        acao = "DIMINUI";
        nota_execucao = "atingiu o limite de corte, mas ainda não houve redução de verba: reduza primeiro e leia de novo";
      } else {
        acao = "CORTA";
        nota_execucao = "conjunto com vários anúncios não deixa reduzir a verba de um só: pausar este anúncio no limite de corte ou separar o teste";
      }
    } else if (estatistica === "CORTA" && jaDiminuiu) {
      nota_execucao = podeDiminuir ? "redução de verba já executada e leitura nova ainda ruim: cortar" : "limite de corte atingido em conjunto com vários anúncios: pausar ou separar o teste";
    } else if (estatistica === "DIMINUI") {
      if (!podeDiminuir) {
        acao = "ESPERA";
        nota_execucao = "conjunto com vários anúncios não deixa reduzir a verba de um só: espere, ou separe o teste";
      } else if (jaDiminuiu) {
        nota_execucao = "verba já reduzida: mantenha reduzida e leia de novo; só corta se chegar ao limite de corte";
      }
    }
    return { estatistica, acao, porPrior, regra_prior, nota_execucao, cortado_por_erro, r: posts[0][i] };
  });
}

const FRASES = {
  ESPERA: "Ainda é cedo para decidir. Deixe rodando e olhe de novo depois de mais alguns dias.",
  AUMENTA: "Está trazendo cliente dentro do que você aceita pagar, com folga. Pode aumentar a verba aos poucos.",
  DIMINUI: "Está fraco até agora. Reduza a verba dele pela metade e olhe de novo antes de pensar em desligar.",
  DIMINUI_JA: "Continua fraco, mas ainda não chegou no ponto de desligar. Mantenha a verba reduzida e olhe de novo em alguns dias.",
  CORTA: "Já teve a verba reduzida e continuou fraco na leitura seguinte. Pode desligar este anúncio.",
  CORTA_CONJUNTO: "Está fraco há tempo suficiente e divide o mesmo conjunto com outros anúncios, então não dá para reduzir só a verba dele. Pause este anúncio ou separe ele num teste próprio.",
  CORTA_ERRO: "Tem um erro grave que impede a venda (link, página, rastreamento ou anúncio irregular). Desligue agora e corrija antes de voltar.",
  ESPERA_CONJUNTO: "Está fraco, mas divide o mesmo conjunto com outros anúncios e não dá para reduzir só a verba dele. Espere mais alguns dias ou separe ele num teste próprio.",
  ESPERA_NAO_VERIFICADO: "Antes de julgar, confira se a venda ou o contato principal está sendo contado certo. Sem isso, o número não é confiável.",
  ESPERA_IMATURO: "As vendas deste tipo demoram para aparecer. Espere mais alguns dias para as vendas atrasadas entrarem.",
  ESPERA_INTERMEDIARIO: "O que está sendo contado aqui ainda não é venda nem contato qualificado. Use só como sinal e espere o resultado de verdade.",
  MENOS_PIOR: "É o melhor do grupo, mas nenhum está trazendo cliente pelo preço que você aceita. Reveja a oferta e o ângulo antes de gastar mais.",
};

export function julgar(dados) {
  const erros = validarEntrada(dados);
  if (erros.length) return { ok: false, erros };

  const verificado = dados.evento_verificado === true;
  const atraso = dados.atraso_medio_dias ?? 0;
  const ehIntermediario = dados.tipo_evento === "intermediario";
  const estrutura = dados.estrutura || "separado";
  const dec = decidirComPriors(dados);
  const ehMultiplo = dados.anuncios.length > 1;

  const resultados = dados.anuncios.map((a, i) => {
    const d = dec[i];
    let acao = d.acao;
    let frase = null;
    let trava = null;
    // Com atraso informado e dias ausente: não dá para saber se maturou, então trata como imaturo.
    const diasAusente = atraso > 0 && a.dias === undefined;
    const imaturoItem = diasAusente || (atraso > 0 && a.dias < atraso * 2);

    if (d.cortado_por_erro) { acao = "CORTA"; frase = FRASES.CORTA_ERRO; trava = "erro_grave"; }
    else if (!verificado) { acao = "ESPERA"; frase = FRASES.ESPERA_NAO_VERIFICADO; trava = "evento_nao_verificado"; }
    else if (imaturoItem) { acao = "ESPERA"; frase = FRASES.ESPERA_IMATURO; trava = diasAusente ? "dias_ausente_com_atraso" : "dados_imaturos"; }
    else if (ehIntermediario && d.estatistica !== "ESPERA") {
      acao = "ESPERA"; frase = FRASES.ESPERA_INTERMEDIARIO; trava = "evento_intermediario";
    }

    if (!frase) {
      if (acao === "CORTA") frase = estrutura === "conjunto_com_varios" && a.diminui_executado !== true ? FRASES.CORTA_CONJUNTO : FRASES.CORTA;
      else if (acao === "DIMINUI") frase = a.diminui_executado === true ? FRASES.DIMINUI_JA : FRASES.DIMINUI;
      else if (acao === "ESPERA" && d.estatistica === "DIMINUI" && estrutura === "conjunto_com_varios") frase = FRASES.ESPERA_CONJUNTO;
      else if (acao === "ESPERA" && ehMultiplo && d.r.p_melhor >= LIMIARES.melhor_aaai21 && d.r.p_bate_alvo < LIMIARES.bater_alvo_aumenta) frase = FRASES.MENOS_PIOR;
      else frase = FRASES[acao];
    }

    return {
      nome: a.nome,
      acao,
      para_o_dono: frase,
      tecnico: {
        gasto: a.gasto,
        gasto_x_cpa_alvo: Number((a.gasto / dados.cpa_alvo).toFixed(2)),
        vendas: a.vendas,
        dias: a.dias ?? null,
        diminui_executado: a.diminui_executado === true,
        decisao_estatistica: d.estatistica,
        p_melhor: Number((d.r.p_melhor * 100).toFixed(1)),
        p_bate_alvo: Number((d.r.p_bate_alvo * 100).toFixed(1)),
        p_zero_no_alvo: Number((d.r.prob_zero_no_alvo * 100).toFixed(1)),
        cpa_faixa_p10_p50_p90: [Math.round(d.r.cpa_p10), Math.round(d.r.cpa_p50), Math.round(d.r.cpa_p90)],
        sensibilidade_prior: { alpha_base: d.porPrior[0], alpha_0_5: d.porPrior[1], alpha_2_0: d.porPrior[2], regra: d.regra_prior },
        nota_execucao: d.nota_execucao,
        trava,
        imaturo: imaturoItem,
      },
    };
  });

  const maduros = dados.anuncios.every((a) => !(atraso > 0) || (a.dias !== undefined && a.dias >= atraso * 2));
  const todosRuins = verificado && maduros && ehMultiplo && dec.every((d) => d.r.p_bate_alvo < 0.30) && dados.anuncios.every((a) => a.gasto >= dados.cpa_alvo * 2);
  return {
    ok: true,
    cpa_alvo: dados.cpa_alvo,
    evento_verificado: verificado,
    estrutura,
    gasto_min_por_anuncio_reais: Math.round(dados.cpa_alvo * 3),
    gasto_confortavel_por_anuncio_reais: Math.round(dados.cpa_alvo * 5),
    todos_ruins: todosRuins,
    aviso_todos_ruins: todosRuins ? "Todos os anúncios estão ruins. Corrija a oferta ou o ângulo; não aumente a verba do menos pior." : null,
    resultados,
  };
}

// ---------- Simulação ----------
/**
 * Um anúncio sozinho, com orçamento próprio, olhando todo dia.
 * Horizonte padrão: 20 dias; R$ 50/dia (= 0,5× CPA alvo de R$ 100) até haver DIMINUI;
 * depois de DIMINUI a regra nova com "reduzir antes" gasta R$ 25/dia.
 * Gasto máximo possível: R$ 1.000 (10× CPA alvo). Mesmas sementes por cenário em todas as regras.
 */
export function simular(nTestes = 2000, horizonteDias = 20) {
  const cpaAlvo = 100;
  const passoCheio = 50;
  const mults = [0.7, 1.0, 1.5, 2.5, 4.0];
  const nomes = ["antiga_1_5x_zero", "antiga_2x_zero", "nova_com_reduzir_antes", "nova_sem_exigir_reduzir_antes"];

  const rodarCenario = (mult, semente) => {
    const cpaReal = cpaAlvo * mult;
    const acc = Object.fromEntries(nomes.map((n) => [n, { cortados: 0, gasto: 0, diaCorte: 0, diminuiu: 0 }]));
    for (let t = 0; t < nTestes; t++) {
      const rng = criarRng(semente + t * 7919);
      const vendasCheio = [], vendasMetade = [];
      for (let d = 0; d < horizonteDias; d++) {
        vendasCheio.push(amostrarPoisson(passoCheio / cpaReal, rng));
        vendasMetade.push(amostrarPoisson(passoCheio / 2 / cpaReal, rng));
      }
      for (const nome of nomes) {
        let gasto = 0, vendas = 0, cortou = false, diminuiu = false, diaCorte = 0;
        for (let d = 0; d < horizonteDias; d++) {
          const metade = nome === "nova_com_reduzir_antes" && diminuiu;
          gasto += metade ? passoCheio / 2 : passoCheio;
          vendas += metade ? vendasMetade[d] : vendasCheio[d];
          const gx = gasto / cpaAlvo;
          if (nome === "antiga_1_5x_zero") { if (vendas === 0 && gx >= 1.5) { cortou = true; diaCorte = d + 1; break; } }
          else if (nome === "antiga_2x_zero") { if (vendas === 0 && gx >= 2.0) { cortou = true; diaCorte = d + 1; break; } }
          else {
            const r = julgar({ cpa_alvo: cpaAlvo, evento_verificado: true, estrutura: "separado",
              anuncios: [{ nome: "X", gasto, vendas, dias: d + 1, diminui_executado: diminuiu }] }).resultados[0];
            if (nome === "nova_com_reduzir_antes") {
              if (r.acao === "CORTA") { cortou = true; diaCorte = d + 1; break; }
              if (r.acao === "DIMINUI") diminuiu = true;
            } else if (r.tecnico.decisao_estatistica === "CORTA") { cortou = true; diaCorte = d + 1; break; }
          }
        }
        if (cortou) { acc[nome].cortados++; acc[nome].diaCorte += diaCorte; }
        if (diminuiu) acc[nome].diminuiu++;
        acc[nome].gasto += gasto;
      }
    }
    const saida = {};
    for (const nome of nomes) {
      const a = acc[nome];
      saida[nome] = {
        cortado_pct: Number(((a.cortados / nTestes) * 100).toFixed(1)),
        ainda_vivo_pct: Number((((nTestes - a.cortados) / nTestes) * 100).toFixed(1)),
        gasto_medio_reais: Math.round(a.gasto / nTestes),
        dia_medio_do_corte: a.cortados ? Number((a.diaCorte / a.cortados).toFixed(1)) : null,
        ...(nome === "nova_com_reduzir_antes" ? { teve_diminui_pct: Number(((a.diminuiu / nTestes) * 100).toFixed(1)) } : {}),
      };
    }
    return saida;
  };

  const cenarios = {};
  mults.forEach((m, k) => { cenarios[`cpa_real_${String(m).replace(".", "_")}x_alvo`] = rodarCenario(m, 1000 + k * 101); });
  return {
    testes_por_cenario: nTestes,
    premissa: `CPA alvo R$ 100; 1 anúncio com orçamento próprio; gasto R$ 50/dia (R$ 25/dia depois de DIMINUI só na regra nova com reduzir antes); olhando todo dia por ${horizonteDias} dias; mesmas sementes por cenário em todas as regras; sem atraso de conversão; evento verificado.`,
    cenarios,
  };
}

// ---------- Conferência: cauda exata × amostragem ----------
function conferirExatoContraAmostragem() {
  const casos = [[0, 150, 1.0], [0, 300, 1.0], [1, 300, 1.0], [1, 350, 1.0], [2, 500, 1.0], [3, 200, 1.0], [5, 800, 1.0], [10, 600, 1.0], [1, 300, 0.5], [3, 300, 2.0]];
  const rng = criarRng(7);
  const N = 200000;
  return casos.map(([v, g, al]) => {
    const exato = pBateAlvoExato(v, g, 100, al);
    let c = 0;
    for (let s = 0; s < N; s++) if (amostrarGamma(al + v, al * 100 + g, rng) >= 0.01) c++;
    const amos = c / N;
    return { vendas: v, gasto: g, alpha: al, exato_pct: Number((exato * 100).toFixed(2)), amostragem_pct: Number((amos * 100).toFixed(2)), diferenca_pp: Number((Math.abs(exato - amos) * 100).toFixed(2)) };
  });
}

// ---------- Casos de teste ----------
function resumo(saida) {
  if (!saida.ok) return { ok: false, erros: saida.erros };
  return saida.resultados.map((r) => ({ nome: r.nome, acao: r.acao, para_o_dono: r.para_o_dono, estat: r.tecnico.decisao_estatistica,
    priors: [r.tecnico.sensibilidade_prior.alpha_base, r.tecnico.sensibilidade_prior.alpha_0_5, r.tecnico.sensibilidade_prior.alpha_2_0].join("/"),
    p_melhor: r.tecnico.p_melhor, p_bate_alvo: r.tecnico.p_bate_alvo, p_zero: r.tecnico.p_zero_no_alvo, trava: r.tecnico.trava }));
}

export function rodarTestes() {
  const V = true;
  const casos = [
    ["3x1 mesmo gasto (esperado ~81%)", { cpa_alvo: 100, evento_verificado: V, anuncios: [{ nome: "A", gasto: 200, vendas: 3 }, { nome: "B", gasto: 200, vendas: 1 }] }],
    ["Zero venda em 1.5x, 2x e 3x (esperado 22,3% / 13,5% / 5,0%)", { cpa_alvo: 100, evento_verificado: V, anuncios: [{ nome: "Z15", gasto: 150, vendas: 0 }, { nome: "Z20", gasto: 200, vendas: 0 }, { nome: "Z30", gasto: 300, vendas: 0 }] }],
    ["Zero venda em 3x sozinho, sem redução anterior", { cpa_alvo: 100, evento_verificado: V, anuncios: [{ nome: "Z30", gasto: 300, vendas: 0 }] }],
    ["Zero venda em 3x sozinho, já reduziu antes", { cpa_alvo: 100, evento_verificado: V, anuncios: [{ nome: "Z30", gasto: 300, vendas: 0, diminui_executado: true }] }],
    ["1 venda em 3x e em 3,5x", { cpa_alvo: 100, evento_verificado: V, anuncios: [{ nome: "U30", gasto: 300, vendas: 1 }, { nome: "U35", gasto: 350, vendas: 1 }] }],
    ["1 venda em 3,5x sozinho, já reduziu antes", { cpa_alvo: 100, evento_verificado: V, anuncios: [{ nome: "U35", gasto: 350, vendas: 1, diminui_executado: true }] }],
    ["2 vendas em 5x", { cpa_alvo: 100, evento_verificado: V, anuncios: [{ nome: "D50", gasto: 500, vendas: 2 }] }],
    ["1 anúncio só, bom (6 vendas em 4x)", { cpa_alvo: 100, evento_verificado: V, anuncios: [{ nome: "Solo", gasto: 400, vendas: 6 }] }],
    ["Conjunto com vários anúncios, zero em 3x e zero em 2x", { cpa_alvo: 100, evento_verificado: V, estrutura: "conjunto_com_varios", anuncios: [{ nome: "C1", gasto: 300, vendas: 0 }, { nome: "C2", gasto: 200, vendas: 0 }, { nome: "C3", gasto: 300, vendas: 5 }] }],
    ["Erro grave", { cpa_alvo: 100, evento_verificado: V, anuncios: [{ nome: "Link", gasto: 40, vendas: 0, erro_grave: true }] }],
    ["Vencedor claro", { cpa_alvo: 100, evento_verificado: V, anuncios: [{ nome: "Bom", gasto: 600, vendas: 10 }, { nome: "Fraco", gasto: 600, vendas: 1 }] }],
    ["Atraso informado e dias ausentes", { cpa_alvo: 100, evento_verificado: V, atraso_medio_dias: 5, anuncios: [{ nome: "A", gasto: 400, vendas: 0 }] }],
    ["Dados imaturos", { cpa_alvo: 100, evento_verificado: V, atraso_medio_dias: 5, anuncios: [{ nome: "A", gasto: 400, vendas: 0, dias: 4 }] }],
    ["Evento não verificado", { cpa_alvo: 100, evento_verificado: false, anuncios: [{ nome: "A", gasto: 400, vendas: 0 }] }],
    ["Evento intermediário", { cpa_alvo: 100, evento_verificado: V, tipo_evento: "intermediario", anuncios: [{ nome: "A", gasto: 400, vendas: 0 }] }],
    ["tipo_evento desconhecido", { cpa_alvo: 100, evento_verificado: V, tipo_evento: "clique", anuncios: [{ nome: "A", gasto: 400, vendas: 0 }] }],
    ["Nomes repetidos", { cpa_alvo: 100, evento_verificado: V, anuncios: [{ nome: "A", gasto: 400, vendas: 0 }, { nome: "a ", gasto: 400, vendas: 2 }] }],
    ["Entrada inválida", { cpa_alvo: -10, evento_verificado: V, anuncios: [{ nome: "A", gasto: 100, vendas: 1.5 }] }],
  ];
  return casos.map(([nome, entrada]) => ({ caso: nome, saida: resumo(julgar(entrada)) }));
}

const souPrincipal = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href;
if (souPrincipal) {
  const argv = process.argv.slice(2);
  if (argv.includes("--simular")) {
    const i = argv.indexOf("--dias");
    const dias = i >= 0 && argv[i + 1] ? Number(argv[i + 1]) : 20;
    console.log(JSON.stringify(simular(2000, dias), null, 2));
  } else if (argv.includes("--testar")) {
    console.log(JSON.stringify({ casos: rodarTestes(), exato_contra_amostragem: conferirExatoContraAmostragem() }, null, 2));
  } else {
    const idx = argv.indexOf("--arquivo");
    if (idx >= 0 && argv[idx + 1]) {
      let raw;
      try { raw = JSON.parse(fs.readFileSync(argv[idx + 1], "utf8")); }
      catch (e) { console.log(JSON.stringify({ ok: false, erros: ["Não consegui ler o JSON: " + e.message] })); process.exit(1); }
      const r = julgar(raw);
      console.log(JSON.stringify(r, null, 2));
      process.exit(r.ok ? 0 : 1);
    } else {
      console.error("Uso: node juiz_de_testes.mjs --arquivo teste.json | --testar | --simular [--dias N]");
      process.exit(2);
    }
  }
}

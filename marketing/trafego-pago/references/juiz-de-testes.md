# Juiz de testes (decisão com chance, sem matar cedo)

Baseado no conceito de *Comparison Lift* (Geng, Li, Nair, Hao, Xiang & Fan, JD.com / Stanford, **AAAI-21**), **adaptado** de cliques (Beta-Binomial) para **vendas por real gasto (Poisson-Gamma)**. O script executável está em `scripts/juiz_de_testes.mjs` (Node.js puro, zero dependências, semente fixa).

## 1. O que o modelo mede (e por que NÃO decide por clique)

- **Entrada por anúncio:** `nome` (único), `gasto` (R$), `vendas` ou evento principal confirmado (inteiro), `dias` rodando, e opcionais `diminui_executado` (true se a redução de verba já foi feita) e `erro_grave` (true para link quebrado, página fora do ar, evento errado ou duplicado, anúncio irregular).
- **Entrada geral:** `cpa_alvo` (R$), `evento_verificado` (true/false, obrigatório), `atraso_medio_dias`, `tipo_evento` (`principal` ou `intermediario`), `estrutura` (`separado` ou `conjunto_com_varios`).
- **Métrica comparada:** taxa de conversão **por real gasto** (`λ = vendas ÷ R$`), não CTR nem CPC. Um anúncio barato no clique pode vender menos por real.
- **Modelo:** *Poisson-Gamma* conjugado com prior fraco declarado (`α₀ = 1,0`, `β₀ = α₀ × CPA_alvo`). Posteriori: `λᵢ ~ Gamma(α₀ + vendasᵢ, β₀ + gastoᵢ)`.
- **Saídas por anúncio:**
  - `p_melhor`: chance de aquele anúncio ter a maior taxa de vendas/R$ do grupo (amostragem com semente fixa, 20.000 amostras). Com 1 anúncio só, vale 100% e não entra na decisão.
  - `p_bate_alvo`: chance de o CPA real ser `≤ CPA_alvo`, calculada pela **cauda exata da Gamma**: `Q(α₀ + vendas, α₀ + gasto / CPA_alvo)`. Em `--testar`, o valor exato é conferido contra 200.000 amostras; a maior diferença vista foi 0,13 ponto percentual.
  - `cpa_faixa_p10_p50_p90`: faixa plausível do CPA (percentis exatos).
  - `p_zero_no_alvo`: chance de ter zero venda por puro azar se o CPA verdadeiro fosse igual ao alvo (`exp(-gasto / CPA_alvo)`).
- **Saída em duas partes:** `acao` + `para_o_dono` (frase simples, sem "prior", "CPA", "x" de gasto nem percentual) e `tecnico` (todos os números, decisão estatística antes do histórico, priors e travas).

## 2. Validação da entrada (o script recusa)

- `cpa_alvo` ausente ou ≤ 0; `evento_verificado` ausente.
- **Nomes repetidos** (ignora maiúsculas e espaços nas pontas).
- **`tipo_evento` desconhecido** (só `principal` ou `intermediario`) e `estrutura` desconhecida.
- gasto ou vendas inválidos.

**Atraso:** se `atraso_medio_dias > 0` e um anúncio não informa `dias`, esse anúncio é tratado como **imaturo** e sai `ESPERA` (antes era tratado como maduro). Dados imaturos = `dias < 2 × atraso médio`.

## 3. Por que NÃO matar anúncio em 1,5× a 2× o CPA alvo

Se o anúncio tiver um CPA verdadeiro **exatamente igual ao alvo**, a chance de ter **zero vendas** por puro azar é `exp(-gasto / CPA_alvo)`:

| Gasto acumulado | Chance de 0 venda por puro azar | Ação certa |
|---|---|---|
| **1,0× CPA alvo** | **36,8%** | `ESPERA` |
| **1,5× CPA alvo** | **22,3%** | `DIMINUI` ou `ESPERA` (não corta) |
| **2,0× CPA alvo** | **13,5%** | `DIMINUI` ou `ESPERA` (não corta) |
| **3,0× CPA alvo** | **5,0%** | limite de corte (só corta depois de reduzir a verba, ver seção 4) |

## 4. Quatro saídas e limites

| Saída | Regra estatística | Origem do limite |
|---|---|---|
| **`AUMENTA`** | `p_melhor ≥ 90%` **E** `p_bate_alvo ≥ 70%`. Com 1 anúncio só: `p_bate_alvo ≥ 70%` e `gasto ≥ 2× CPA_alvo`. | `90%` é o aviso de vencedor do artigo **AAAI-21**. `70%` e `2×` são **escolha nossa**. |
| **`CORTA`** | Zero vendas com `gasto ≥ 3,0× CPA_alvo` **OU** `p_bate_alvo ≤ 10%` com `gasto ≥ 3,0× CPA_alvo`. | **Escolha nossa.** |
| **`DIMINUI`** | `p_bate_alvo ≤ 25%` com `gasto ≥ 1,5× CPA_alvo` **OU** zero vendas entre `1,5×` e `< 3,0× CPA_alvo`. | **Escolha nossa.** |
| **`ESPERA`** | Qualquer outro caso. | **Escolha nossa.** |

Os limites não foram ajustados depois de ver a simulação.

**Priors (sensibilidade):** o script repete a decisão com `α₀ = 0,5` e `α₀ = 2,0`.
- Se os três concordam, vale essa ação.
- Se os três dizem que o anúncio está ruim e só discordam da força (`CORTA` × `DIMINUI`), vale a **mais branda: `DIMINUI`**.
- `ESPERA` só quando a **direção** muda (bom × ruim, ou ruim × neutro).

**Reduzir primeiro, cortar depois (regra de execução):**
- `CORTA` estatístico só vira `CORTA` na saída se o anúncio tiver `diminui_executado: true` **e** a leitura for nova, feita depois da redução. Sem redução anterior, a saída é `DIMINUI`.
- **Exceção 1, erro grave** (`erro_grave: true`): `CORTA` na hora, mesmo sem redução e mesmo com evento não verificado.
- **Exceção 2, quando não dá para diminuir** (`estrutura: "conjunto_com_varios"`): não existe como baixar a verba de um anúncio só dentro do conjunto. Aí `DIMINUI` vira `ESPERA` (espere ou separe o teste) e `CORTA` no limite de corte sai como `CORTA` (pausar esse anúncio ou separar o teste).
- Sugestão de redução: metade da verba diária. Mudança grande de orçamento pode reiniciar o aprendizado na Meta; faça em lote planejado e só com ok do dono.

**Travas que vencem a estatística:** evento principal não verificado, dados imaturos (ou `dias` ausente com atraso informado) e evento intermediário levam a `ESPERA`.

**Todos ruins:** quando todos têm `p_bate_alvo < 30%` após `≥ 2× CPA_alvo` cada, sai `todos_ruins: true`: corrija oferta ou ângulo, não aumente o menos pior.

## 5. Simulação (`--simular`)

A simulação chama a **mesma função `julgar()`** da produção, dia a dia. Não há atalho de regra.

Premissa: CPA alvo R$ 100; 1 anúncio com orçamento próprio; R$ 50/dia, caindo para R$ 25/dia depois de `DIMINUI` na regra nova; olhando todo dia; mesmas sementes por cenário em todas as regras; sem atraso de conversão; 2.000 testes por cenário. `--dias N` muda o horizonte (padrão 20).

**Horizonte de 20 dias** (gasto máximo R$ 1.000 = 10× o alvo):

| CPA real | Regra | Cortado | Ainda vivo | Gasto médio |
|---|---|---|---|---|
| 0,7× alvo | antiga, zero em 1,5× | 12,1% | 87,9% | R$ 897 |
| | antiga, zero em 2× | 6,2% | 93,8% | R$ 951 |
| | nova, reduz antes | 6,6% | 93,4% | R$ 868 |
| 1× alvo | antiga, zero em 1,5× | 22,1% | 77,8% | R$ 812 |
| | antiga, zero em 2× | 13,5% | 86,6% | R$ 892 |
| | nova, reduz antes | 23,2% | 76,8% | R$ 731 |
| 1,5× alvo | antiga, zero em 1,5× | 37,5% | 62,5% | R$ 681 |
| | antiga, zero em 2× | 26,2% | 73,8% | R$ 790 |
| | nova, reduz antes | 52,2% | 47,8% | R$ 572 |
| 2,5× alvo | antiga, zero em 1,5× | 56,2% | 43,8% | R$ 522 |
| | antiga, zero em 2× | 46,3% | 53,7% | R$ 630 |
| | nova, reduz antes | 81,7% | 18,3% | R$ 435 |
| 4× alvo | antiga, zero em 1,5× | 70,5% | 29,5% | R$ 401 |
| | antiga, zero em 2× | 61,2% | 38,8% | R$ 510 |
| | nova, reduz antes | 94,8% | 5,3% | R$ 367 |

**Horizonte de 10 dias** (gasto máximo R$ 500 = 5× o alvo, igual ao horizonte antigo):

| CPA real | Regra | Cortado | Ainda vivo | Gasto médio |
|---|---|---|---|---|
| 0,7× alvo | antiga 1,5× / antiga 2× / nova | 12,1% / 6,2% / 3,1% | 87,9% / 93,8% / 96,9% | R$ 458 / 482 / 458 |
| 1× alvo | antiga 1,5× / antiga 2× / nova | 22,1% / 13,5% / 10,4% | 77,8% / 86,6% / 89,5% | R$ 422 / 460 / 423 |
| 1,5× alvo | antiga 1,5× / antiga 2× / nova | 37,5% / 26,2% / 24,3% | 62,5% / 73,8% / 75,8% | R$ 369 / 421 / 385 |
| 2,5× alvo | antiga 1,5× / antiga 2× / nova | 56,2% / 46,3% / 45,2% | 43,8% / 53,7% / 54,8% | R$ 303 / 361 / 348 |
| 4× alvo | antiga 1,5× / antiga 2× / nova | 70,5% / 61,2% / 64,1% | 29,5% / 38,8% / 35,9% | R$ 253 / 316 / 328 |

**Leitura honesta (em linguagem simples):**
- **A regra nova não ganha em tudo.** Ela evita cortar anúncio bom cedo demais, mas cobra esse cuidado em outro lugar conforme a duração do teste.
- **Teste curto (10 dias):** corta menos anúncio no alvo (10,4%, contra 13,5% e 22,1% das antigas), mas corta menos anúncio ruim de 2,5× (45,2% vs 56,2%) e de 4× (64,1% vs 70,5%), gastando mais no anúncio muito ruim (R$ 328 vs R$ 253 e R$ 316), porque espera a redução antes de cortar.
- **Teste longo (20 dias):** corta mais anúncio muito ruim de 4× (94,8% vs 70,5% e 61,2%) e gasta menos com ele, mas corta mais anúncio no alvo (23,2% vs 13,5% da antiga de 2×), porque olhar todo dia por mais tempo aumenta a chance de cortar por azar.

## 6. Aprender o motivo (compatível com ângulos opostos primeiro)

- **Fase 1, achar direção:** compare **conceitos inteiros opostos** (dor, prova, mecanismo, objeção).
- **Fase 2, isolar uma variável no vencedor:** mude **só uma coisa por vez** (gancho OU imagem OU oferta OU público). Mudou público = novo teste.
- **Registro obrigatório de cada teste:** hipótese · o que mudou · gasto e vendas · `p_melhor` e `p_bate_alvo` · o que aprendemos · próximo teste.

## 7. Limites honestos

- **Meta e Google não entregam anúncios a grupos iguais fora de teste A/B formal.** A conta Poisson-Gamma é um **guia prático de decisão**, não prova causal.
- **O artigo AAAI-21 mediu CTR (cliques)** no JD.com, com mesmo lance para todos e lance inteligente desligado. Os ganhos relatados lá **não devem ser prometidos** para vendas em Meta/Google.
- **A simulação** usa um anúncio só, sem atraso de conversão, vendas sorteadas por dia e redução para metade. Não representa conjunto com vários anúncios nem leilão real.
- **Verba pequena:** teste menos variações (2 ou 3). O script informa `gasto_min_por_anuncio_reais = 3× CPA_alvo` e `gasto_confortavel_por_anuncio_reais = 5× CPA_alvo`.

## 8. Como rodar

```bash
node scripts/juiz_de_testes.mjs --arquivo dados.json
node scripts/juiz_de_testes.mjs --testar
node scripts/juiz_de_testes.mjs --simular
node scripts/juiz_de_testes.mjs --simular --dias 10
```

Exemplo de entrada:

```json
{
  "cpa_alvo": 100,
  "evento_verificado": true,
  "tipo_evento": "principal",
  "estrutura": "separado",
  "atraso_medio_dias": 2,
  "anuncios": [
    { "nome": "Anúncio A", "gasto": 320, "vendas": 0, "dias": 7, "diminui_executado": true },
    { "nome": "Anúncio B", "gasto": 300, "vendas": 4, "dias": 7 }
  ]
}
```

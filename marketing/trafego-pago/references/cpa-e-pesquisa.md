# CPA e pesquisa de referências (benchmarks)

Nunca chute CPA. Calcule primeiro o **teto matemático do negócio**; depois pesquise se o mercado entrega abaixo desse teto.

## 1. Fórmulas oficiais (em reais)

Use sempre valores **líquidos** (o que sobra no bolso do dono, nunca faturamento bruto):

```text
Margem líquida/venda = Preço
                     - Taxa da plataforma (% + fixo)
                     - Imposto sobre a venda (NF / Simples / etc.)
                     - Custo variável de entrega (frete, suporte, produto, comissão)
                     - Perda esperada com reembolso

Perda esperada com reembolso (conservadora):
  (Preço - Imposto recuperável) × Taxa de reembolso
  (Nota: muitas plataformas não devolvem integralmente a taxa de processamento;
   na dúvida, mantenha a taxa integral como custo para ser conservador.)

CPA máximo (antes do imposto de anúncio) = Margem líquida/venda

CPA máximo no Gerenciador (Meta BR 2026, pós-pago):
  = CPA máximo × (1 - 0,1215)   →   multiplica por 0,8785
  (Motivo: cada R$ 100 de orçamento exibido no Gerenciador vira R$ 113,83 na fatura!)

CPA máximo no Gerenciador (Google Ads BR em 2027, após Ajuste Local 2,9%):
  = CPA máximo ÷ 1,029   (até 31/12/2026, confira fatura vigente antes de aplicar)

CPA alvo (com lucro) = CPA máximo no Gerenciador × (1 - margem de lucro desejada pós-ads)
  Exemplo: quer reter 30% da margem como lucro → multiplica por 0,70.

CPA de teste = CPA alvo × 1,25
  (Folga temporária para descobrir ângulo vencedor; não escale nesse número.)

CPC máximo (venda direta na página) = CPA alvo × Taxa de conversão da página
CPL máximo (conversa no WhatsApp)   = CPA alvo × Taxa de fechamento no WhatsApp
CPC estimado a partir de leilão     = CPM ÷ (1.000 × CTR de link)
CPA estimado de mercado             = CPC estimado ÷ Taxa de conversão da página
```

### Regra para assinatura / recorrência (LTV)

- **Permanência média (meses):** `1 ÷ Churn mensal` (ex.: se 15% cancelam/mês → `1 ÷ 0,15 = 6,67 meses`).
- **LTV de margem:** `Margem líquida mensal × Permanência média`.
- **Trava de caixa (recomendado para quem está começando):** **não** pague tráfego olhando o LTV cheio de 6–12 meses sem ter caixa para esperar. Use **mês 1** (payback imediato) ou no máximo **3 meses** (LTV conservador de 3 meses).

## 2. Exemplo numérico conferido — Produto único FICTÍCIO (R$ 197)

*Exemplo fictício: planilha e aulas de controle de caixa para pequenos comércios.*
- Preço: **R$ 197,00**
- Taxa plataforma (referência pública de plataforma de infoproduto em 2026 — 8,99% + R$ 2,49): **R$ 20,20**
- Imposto sobre venda (`[SUPOSIÇÃO]` 6%): **R$ 11,82**
- Custo variável de entrega/suporte (`[SUPOSIÇÃO]`): **R$ 5,00**
- Reembolso (`[SUPOSIÇÃO]` 7% em infoproduto): `(197,00 - 11,82) × 0,07 = R$ 12,96`
- **Margem líquida antes do anúncio:** `197,00 - 20,20 - 11,82 - 5,00 - 12,96 = R$ 147,02`
- **CPA máximo no Gerenciador Meta 2026:** `147,02 × 0,8785 = R$ 129,16`
- **CPA alvo (retendo 30% da margem):** `129,16 × 0,70 = R$ 90,41`
- **CPA de teste (1,25× alvo):** `90,41 × 1,25 = R$ 113,01`
- Se a página converter **2%** (`[SUPOSIÇÃO]`): **CPC máximo** = `90,41 × 0,02 = R$ 1,81`
- Se o funil for WhatsApp e fechar **15%** (`[SUPOSIÇÃO]`): **CPL máximo** = `90,41 × 0,15 = R$ 13,56`
- Checagem rápida de viabilidade: com CPM **R$ 25,00** e CTR de link **1,5%**, `CPC estimado = 25 ÷ (1.000 × 0,015) = R$ 1,67` → `CPA estimado = 1,67 ÷ 0,02 = R$ 83,33` (cabe abaixo do alvo de R$ 90,41!).

## 3. Exemplo numérico conferido — Assinatura FICTÍCIA (R$ 49,90/mês)

*Exemplo fictício: clube mensal de receitas práticas.*
- Preço mensal: **R$ 49,90**
- Taxa plataforma (8,99% + R$ 2,49): **R$ 6,98**
- Imposto (`[SUPOSIÇÃO]` 6%): **R$ 2,99**
- Custo entrega (`[SUPOSIÇÃO]`): **R$ 3,00**
- **Margem líquida mês 1:** `49,90 - 6,98 - 2,99 - 3,00 = R$ 36,93`
- **CPA máx. payback mês 1 (Meta 2026):** `36,93 × 0,8785 = R$ 32,44`
- Se churn = **15%/mês** (`[SUPOSIÇÃO]`): permanência média = **6,67 meses** → LTV de margem = **R$ 246,20**; LTV conservador (3 meses) = **R$ 110,79**
- **CPA máx. payback 3 meses (Meta 2026):** `110,79 × 0,8785 = R$ 97,33`
- **CPA alvo payback 3 meses (70%):** **R$ 68,13**

> **Atenção prática para ticket muito baixo:**
> - **Produto único abaixo de ~R$ 30:** a taxa fixa da plataforma (ex.: R$ 2,49) somada à taxa percentual e aos 12,15% de imposto da Meta comprime demais o CPA alvo (muitas vezes para menos de R$ 10). Avise o dono com honestidade e sugira elevar o valor médio por pedido com **order bump de custo zero**, **kit** ou **upsell** antes de tentar escalar em público frio.
> - **Assinatura barata (R$ 20 a R$ 50/mês):** raramente fecha conta em venda fria olhando só o mês 1. Saídas: (a) **plano trimestral/anual** (Etapa 3), (b) **order bump / upsell**, (c) **orgânico + remarketing**, ou (d) **caixa declarado para payback de 2 a 3 meses**.

## 4. Passo a passo para pesquisar benchmarks do nicho

Siga exatamente esta **ordem de confiança** — pare quando tiver base suficiente e **sempre registre fonte, país e data**:

| Prioridade | Fonte | O que tirar de lá | Limite |
|---|---|---|---|
| **1ª (mais confiável)** | **Histórico da própria conta** (Meta/Google + checkout) | CPC, CPM, CTR, taxa da página, taxa de fechamento no WhatsApp e CPA real dos últimos 30–90 dias | Conferir se o período cruza mudança de janela de atribuição (12/01/2026 na Meta!) |
| **2ª** | **Planejador de Palavras-Chave (Google Ads)** | CPC topo de página (baixo/alto) e volume mensal exato no Brasil | Só serve para Google Pesquisa; conta nova pode mostrar faixa larga |
| **3ª** | **Biblioteca de Anúncios da Meta** e **Central de Transparência do Google** | Anúncios ativos há **60+ dias** no mesmo nicho (sinal indireto de que dá retorno), ganchos, ofertas, formatos e destino | **Não mostra** CPA nem verba; serve para inteligência de oferta e criativo |
| **4ª** | **Páginas e estudos públicos** (busca web / Firecrawl se disponível): WordStream/LocaliQ, Sebrae, blogs oficiais de plataformas, relatórios de agências com amostra clara | Faixas de CPC, CTR e CVR por indústria | Muito estudo é dos EUA (em USD) — **nunca converta dólar direto para real sem avisar que é referência externa**; tráfego no Brasil costuma ter leilão diferente |
| **5ª (fallback honesto)** | **Nenhuma fonte confiável encontrada** | Não invente número! Diga: *"Não achei referência confiável para este nicho no Brasil em [mês/ano]."* | Use apenas o **CPA teto da sua conta** e proponha um **teste exploratório pequeno** (ex.: R$ 300–R$ 600) para descobrir CPM, CTR e CPC reais em 5–7 dias |

## 5. Como apresentar ao dono (arredonde!)

> Ao dono, **arredonde para reais inteiros** (ex.: *"~R$ 150"*, não *"R$ 146,11"*). Centavos ficam apenas nas tabelas do detalhe técnico para não passar falsa precisão.


Mostre em uma tabela curta de 4 linhas:
- **Se pagar até R$ X** (CPA alvo): sobra lucro.
- **Se pagar até R$ Y** (CPA máximo no Gerenciador, já com imposto): empata.
- **Na semana de teste, aceito até R$ Z** (CPA de teste).
- **Base da referência:** fonte, país e data — ou *"sem benchmark confiável; vamos medir com R$ W"*.

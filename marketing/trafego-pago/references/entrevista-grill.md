# Entrevista estilo `grill-me` (baixo atrito)

> **Crédito e licença:** a estrutura de entrevista em árvore de decisões, com pergunta recomendada e descoberta de fatos antes de perguntar, é adaptada das skills `grill-me` / `grilling` de **Matt Pocock** (`https://github.com/mattpocock/skills`, licença **MIT**, Copyright (c) 2026 Matt Pocock). Aqui o formato foi enxugado para o papel de gestor de tráfego com atrito mínimo para leigos.

## Regra de ouro

**Fato é trabalho da IA. Decisão é trabalho do dono.**

Antes de perguntar qualquer coisa:
1. Leia a página do produto, o checkout, arquivos enviados e anúncios públicos.
2. Extraia preço, recorrência, taxa da plataforma (se visível), garantia, entregáveis, promessa atual, canais de contato e objeções.
3. Mostre em 3–5 linhas o que você já descobriu e peça só confirmação rápida se houver ambiguidade.

## Como perguntar

- **Uma pergunta por vez** (padrão). Se o dono tiver pressa e pedir para acelerar, faça no máximo 1 rodada com 2–3 decisões **independentes** (cuja resposta não depende uma da outra).
- **Redija para que "sim" aceite sua recomendação.**
- **Linguagem de leigo:** nunca pergunte *"qual seu evento CAPI de otimização?"*. Pergunte *"você quer medir quem comprou de verdade (recomendado) ou quem só clicou para chamar no WhatsApp?"*.
- **Válvula "não sei":** se o dono responder "não sei" ou pular, assuma a opção conservadora, escreva `[SUPOSIÇÃO: ...]` e siga. Você revisa na entrega final.
- **Nunca despeje formulário** com 10 campos de uma vez.

Formato padrão de cada pergunta:

```text
❓ **Pergunta X — [tema curto]**
[Frase simples explicando só o que muda na campanha, com 2–3 opções claras.]

➡️ Recomendado: [sua escolha + motivo em 1 linha]. Responde "sim" que eu sigo assim.
```

## Árvore de decisão (pergunte só os nós abertos)

| Ordem | Nó (só pergunte se não descobriu) | Impacto direto | Padrão quando o dono diz "não sei" |
|---|---|---|---|
| 1 | **Meta principal (KPI):** vender direto, gerar conversa no WhatsApp, captar cadastro ou lotar agenda? | Define objetivo, evento e tipo de campanha | Venda direta se tiver checkout claro; WhatsApp se ticket alto/consultivo |
| 2 | **Para onde vai quem clicar:** página do produto, direto para o pagamento ou conversa no WhatsApp? Você já instalou algum código de medição na página? | Define o caminho do cliente e se precisa configurar medição antes de ligar | Página do produto (ou WhatsApp se não tiver página) com aviso de instalar medição antes de ligar |
| 3 | **Quanto quer investir por dia ou por mês:** qual é o valor total que cabe no seu bolso? *(Não pergunte sobre imposto antes de explicar; avise depois na conta que a Meta cobra 12,15% no Brasil.)* | Define quantos testes cabem e o valor real no Gerenciador | Planejar cenário conservador de R$ 1.000 a R$ 1.500/mês de caixa total como exemplo, marcado como `[SUPOSIÇÃO]` |
| 4 | **O que sobra por venda:** além da taxa da plataforma, você tem algum custo para entregar cada venda (como frete, produto físico ou comissão)? *(Pergunte simples; se o dono disser "não sei" sobre imposto ou reembolso, não insista.)* | Trava o teto do que dá para pagar por venda | Assumir Simples 6% (ou MEI fixo quando citado), taxa padrão da plataforma e reembolso de **7% em infoproduto/assinatura** ou **5% nos demais** (`[SUPOSIÇÃO]`) |
| 5 | **Quanto aceita pagar por cada venda:** já tem um valor em mente ou prefere que eu faça a conta? *(Se o dono disse que nunca anunciou ou não sabe o que é CPA, pule esta pergunta e calcule direto na Etapa 6.)* | Define cortes e orçamento mínimo | Ir direto para a Etapa 6 e sugerir o cálculo completo |
| 6 | **Permanência (só se for assinatura):** em média, quantos meses cada cliente fica pagando? | Decide se a conta olha só o mês 1 ou 2 a 3 meses | Usar retorno **conservador no mês 1** (ou máx. 3 meses só se houver caixa declarado), marcado como `[SUPOSIÇÃO]` |
| 7 | **Capacidade, provas e prazo:** tem limite real de atendimento por semana, fotos ou depoimentos autorizados de clientes, e existe data real de fim de lote? | Alimenta a Etapa 3 (Turbinar a Oferta) sem inventar escassez | Sem limite de vaga, sem depoimento (aciona pedido de prova real na Etapa 3) |
| 8 | **Restrição ou categoria especial:** saúde, crédito/empréstimo, imóvel, emprego, investimento ou promessa sensível? | Evita bloqueio de conta e ativa categoria especial/regras | Checar automaticamente pelo texto do produto |

## Quando parar de perguntar

Assim que os nós 1 a 5 (e 6 se assinatura; 7 se houver limite/prova; 8 se tema sensível) estiverem respondidos **ou** preenchidos com `[SUPOSIÇÃO]`, encerre a entrevista e execute as Etapas 2 a 9 de uma vez. Nunca estique a entrevista para parecer profundo.

## Perguntas para a etapa de valor irresistível

Quando chegar a `references/valor-irresistivel.md`, se ainda faltar:
- "Quando um cliente fica satisfeito, o que ele fala que mudou pra ele?"
- "O que você entrega de fato, com prazo e resultado? Tem prova?"
- "Além dos 7 dias da lei (se for compra online), existe alguma garantia ou entrega extra que você topa cumprir sem prejudicar sua margem?"

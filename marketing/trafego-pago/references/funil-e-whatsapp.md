# Funil completo, WhatsApp, rastreamento e leitura dos primeiros dias

Anúncio bom mandando para página desalinhada ou WhatsApp lento joga dinheiro fora.

## 1. Coerência anúncio → página → WhatsApp → checkout

| Etapa | O que PRECISA bater exatamente | Erro clássico que mata conversão |
|---|---|---|
| **Anúncio → Página** | Mesma promessa, mesmo número, mesmo bônus, mesmo prazo/preço e mesmo visual | Anúncio promete *"R$ 39,90 com aula bônus"* e a página pede senha ou não mostra preço |
| **Anúncio → WhatsApp** | Mensagem pré-preenchida cita exatamente o que a pessoa viu (*"Vi o vídeo da planilha de caixa..."*) | Anúncio diz *"baixe agora"* e cai num *"Oi, em que posso ajudar?"* robótico |
| **Página → Checkout** | Mesmo preço total, parcelamento, garantia e taxa/frete (CDC art. 31) | Preço só aparece depois de preencher CPF e e-mail |
| **Entrega** | Tudo o que foi prometido aparece no minuto 1 após o pagamento | Bônus atrasa ou precisa cobrar suporte |

## 2. Mapa de eventos por etapa

| Etapa | Meta Ads | Google Ads | Onde dispara |
|---|---|---|---|
| Visita na página | `PageView` | Tag do Google (AW-) | Carregamento da página |
| Interesse claro | `ViewContent` | Evento secundário | Página de oferta/vídeo |
| Clique para WhatsApp | `Contact` ou evento de conversa | Conversão clique WhatsApp (secundária!) | Botão do WhatsApp |
| Início do pagamento | `InitiateCheckout` | `begin_checkout` (secundária) | Abertura do checkout |
| **Venda confirmada (principal)** | **`Purchase`** (com valor em R$ + `event_id`) | **`purchase`** (com valor + **Conversões Otimizadas**) | Página de obrigado / webhook da plataforma via **CAPI** |
| **Venda fechada no WhatsApp** | **API de Conversões para Mensagens** (ou rótulos no WhatsApp Business) | Conversão offline importada (GCLID) | CRM / WhatsApp Business / servidor |

**Regra técnica obrigatória:**
- **Meta:** use **Pixel + API de Conversões (CAPI)** juntos, com o **mesmo `event_id`** para deduplicar (sem contar 1 venda como 2!). Em WhatsApp, para otimizar por **compra via mensagens**, confirme o requisito de **10+ compras nos últimos 30 dias** vindas de anúncios clique-para-WhatsApp e atribuídas em até **7 dias do clique**.
- **Google:** ative **Conversões Otimizadas (*Enhanced Conversions*)** e garanta que **só a ação principal** (venda ou lead realmente qualificado) esteja marcada como *Principal* para o lance inteligente não otimizar por clique curioso.

## 3. Remarketing (só quando faz sentido)

- **Quando ligar:** quando já houver pelo menos **~1.000+ visitantes/mês** na página ou **300+ inícios de checkout/conversas**. Com menos que isso, a campanha vira spam caro e trava frequência alta.
- **Orçamento:** 10% a 20% da verba total (em ABO separado na Meta, para não engolir prospecção fria).
- **O que mostrar:** **quebra de objeção específica** (ex.: dúvida de preço, *"funciona no celular?"*, garantia de 7 dias, demonstração rápida de 20 s) — nunca repetir exatamente o mesmo anúncio frio.
- **Frequência alerta:** acima de **4–6 por semana** no público quente, troque o criativo ou reduza verba.
- **Exclusão obrigatória:** exclua **quem já comprou** nos últimos 30–180 dias (exceto oferta de upgrade/renovação).

## 4. Roteiro da 1ª conversa no WhatsApp (simples e rápido)

> **Regra de ouro:** responda em **até 5 minutos** no horário comercial. Se não responder rápido, configure uma 1ª mensagem automática curta que faz 1 pergunta fácil — nunca um menu gigante.

1. **Abertura (em até 10 segundos / 2 linhas):**
   *"Oi, [Nome]! Tudo bem? Vi que você veio pelo anúncio sobre [promessa exata]. Para eu te mostrar o que faz sentido: hoje você já usa [alternativa] ou está começando do zero?"*
2. **Diagnóstico curto (1 pergunta por vez):**
   Descubra (a) qual dor está doendo mais agora e (b) o que já tentou antes.
3. **Ponte para a oferta (em até 3 linhas + prova real se houver):**
   *"Entendi! É exatamente esse ponto que [produto] resolve porque [mecanismo simples]. Ele custa [preço total + condição] e tem [garantia real]. Quer ver um print/vídeo de 20s de como funciona por dentro?"*
4. **Quebra das 3 objeções mais comuns:**
   - *"Está caro / sem dinheiro agora":* *"Justo! Só para ter certeza: o valor não cabe hoje ou você não viu ainda se isso paga o próprio custo?"* (Se não couber, ofereça condição real existente ou siga em contato — nunca pressione.)
   - *"Funciona para mim?":* responda com honestidade. Se não servir para o caso dele, **diga não** (gera confiança e evita reembolso).
   - *"Vou pensar / depois eu vejo":* *"Tranquilo! Qual dúvida ficou aberta para eu te responder em 1 minuto agora?"*
5. **Follow-up humano (máximo 2 toques, sem encher o saco):**
   - **+24h:** mande 1 detalhe útil (print, dúvida respondida ou resumo em 2 linhas).
   - **+72h (último):** *"Oi, [Nome]! Vou encerrar seu atendimento aqui para não te incomodar. Se quiser retomar depois, é só chamar que eu te mando o link."*

## 5. Checklist de rastreamento ANTES de ligar

- [ ] URL com **UTM padrão** (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`). Na Meta, use parâmetros dinâmicos (`{{campaign.name}}`, `{{adset.name}}`, `{{ad.name}}`).
- [ ] Testar uma ação real (clique, início de checkout, compra de teste ou evento de teste) no **Gerenciador de Eventos da Meta** / **Tag Assistant do Google**.
- [ ] **Deduplicação ativa** (Pixel + CAPI com mesmo `event_id`). Sem contagem dupla!
- [ ] **Valor em BRL** chegando certo no evento de compra.
- [ ] **Página abre rápido no 4G/celular**, botão visível sem rolar muito, preço e garantia claros, checkout sem erro.
- [ ] **WhatsApp:** link `wa.me/55...` com mensagem pré-preenchida testado em celular real.
- [ ] **Orçamento com imposto:** confirmado se é **pós-pago** (fatura Meta sobe ~13,83% em 2026) ou **pré-pago** (R$ 100 vira R$ 87,85 de mídia).
- [ ] **Campanha criada PAUSADA** se estiver via conector — aguardando **1 ok único** do dono para ligar.

## 6. Plano de leitura dos primeiros dias

| Janela | O que olhar | O que fazer |
|---|---|---|
| **Dia 1 (primeiras 4–6h)** | Só saúde técnica: gastou? clique caiu? página abriu? evento disparou? | **Não julgue CPA ainda.** Só pause se link quebrar, página cair ou evento disparar errado. |
| **Dias 2–3 (até 72h / < 1× CPA por anúncio)** | CPM, CTR de link, custo por visualização de página (conectividade = cliques ÷ views; meta saudável ≥ 70%), início de checkout/conversas | Se conectividade < 60%, o problema é **velocidade da página**, não o anúncio! Não mexa na campanha. |
| **Dias 4–7 (≥ 1,5× CPA alvo por anúncio)** | Rodar `scripts/juiz_de_testes.mjs` com evento verificado e atraso médio de conversão | Em **1,5× a 2×** sem venda: **DIMINUI ou ESPERA**. No limite de corte (≥ 3× sem venda ou evidência forte), primeiro **DIMINUI**; **CORTA** só depois de uma redução já feita e uma leitura nova, exceto erro grave ou conjunto com vários anúncios (veja `references/juiz-de-testes.md`). |
| **Semana 2+ (dados estáveis)** | CPA real × CPA alvo, comparação com **7-day click** ao cruzar com GA4/checkout (lembrando que 7d/28d view saíram em 12/01/2026!) | Se CPA ≤ alvo por 5–7 dias seguidos: suba verba **20–30% a cada 3–4 dias** ou abra nova rodada de ângulos criativos. |

# Fatos mutáveis das plataformas e normas (conferidos em 23/12/2026)

> **Validade:** se passar de **60 dias** após `23/12/2026`, revalide nas fontes oficiais antes de entregar.

## 1. Impostos e ajustes no Brasil
| Plataforma | Regra vigente | Fonte oficial | Data |
|---|---|---|---|
| **Meta Ads (BR)** | Desde **01/01/2026**: **PIS/COFINS 9,25% + ISS 2,9% = 12,15%**. Pós-pago: `Orçamento ÷ (1 - 0,1215)` → R$ 100 mídia = **R$ 113,83** (+13,83%). Pré-pago: R$ 100 pago = **R$ 87,85** mídia. CBS 0,9% + IBS 0,1% só teste em 2026 (sem repasse). | [Meta Help BR 471651647527469](https://pt-br.facebook.com/business/help/471651647527469) | 23/12/2026 |
| **Google Ads (BR)** | A partir de **01/01/2027**: **Ajuste Local de 2,9%** (+ tributos locais aplicáveis na NF). R$ 100 mídia = **R$ 102,90**. | [Google Ads 18857390](https://support.google.com/google-ads/answer/18857390?hl=pt-BR) | 23/12/2026 |

## 2. Meta Ads — estrutura, aprendizado, atribuição, públicos e WhatsApp
| Tema | Fato atual (2026) | Fonte | Data |
|---|---|---|---|
| **Nome do CBO** | **Advantage+ campaign budget** (*Orçamento de campanha Advantage+*). Melhor com ≥ 2 conjuntos; analisar no nível da campanha. | [Meta Help 153514848493595](https://www.facebook.com/business/help/153514848493595) | 23/12/2026 |
| **Unificação Advantage+ (ASC/AAC)** | Descontinuadas na MAPI v25.0 (fev/2026; todas versões até 19/05/2026); legadas pausadas em v26.0 (~set/2026). | [Meta Developers Blog 13/02/2026](https://developers.facebook.com/blog/post/2026/02/13/asc-and-aac-deprecation-mapi-v25/) | 23/12/2026 |
| **Fase de aprendizado** | ~**50 eventos/7 dias** após edição significativa (≈ 7,14× CPA alvo/dia antes de imposto). *Aprendizado limitado* não é punição. | [Meta Help 112167992830700](https://www.facebook.com/business/help/112167992830700) / [Theory Road](https://www.theoryroad.com/insights/meta-ads-learning-phase) | 23/12/2026 |
| **Atribuição** | **`7d_view` e `28d_view` removidas em 12/01/2026** na Ads Insights API. Comparar com GA4 via `7-day click`. | [Meta Developers Blog 16/10/2025](https://developers.facebook.com/blog/post/2025/10/16/ads-insights-api-metric-availability-updates/) | 23/12/2026 |
| **Segmentação detalhada** | Remoções parciais em **31/03/2025** e **15/01/2026**. Interesses não acabaram por completo, mas ficaram restritos. | [AdLibrary Timeline (nov/2026)](https://adlibrary.com/posts/meta-interest-targeting-removed) | 23/12/2026 |
| **Compra via WhatsApp** | Meta **Maximizar compras por mensagens**: exige **10+ compras em 30 dias** atribuídas em até 7 dias do clique. | [Meta Help 1214599109289826](https://www.facebook.com/business/help/1214599109289826) | 23/12/2026 |
| **Texto principal (prévia × máximo)** | **~125 chars** é a **prévia visível no mobile antes de 'Ver mais'**, NÃO o limite máximo! O campo aceita texto longo (**AdPlus** cita `3.000` chars documentados; **Showfolk** nota ausência de teto rígido publicado / limite `63.206` do post). | [AdPlus](https://adplus.com/tools/ad-specs-validator/facebook-125-character-primary-text) / [Showfolk (out/2026)](https://www.showfolk.ai/blog/facebook-ad-character-limits-by-placement) | 23/12/2026 |
| **Público semelhante (mínimo)** | Mínimo de **100 pessoas de um único país** (recomendado 1.000+). Fonte secundária — Help oficial deu timeout. | [Sprites](https://www.sprites.ai/guides/facebook-lookalike-audience) | 23/12/2026 |

## 3. Google Ads — limites, semelhantes e Demand Gen
| Tema | Fato atual (2026) | Fonte | Data |
|---|---|---|---|
| **Públicos semelhantes** | Antigos *Similar Audiences* encerrados e substituídos por **Segmentação Otimizada**. No **Demand Gen**, existem **Segmentos semelhantes**, que **ao longo de 2026 passam a modo de sugestão**. | [Google 12929853](https://support.google.com/google-ads/answer/12929853) / [Google 13541369](https://support.google.com/google-ads/answer/13541369?hl=pt-BR) | 23/12/2026 |
| **Performance Max** | Títulos: 3–15 (rec. ≥ 11) × **30 chars** (≥ 1 ≤ 15). Longo: 1–5 × **90**. Desc: 2–5 × **90**. Empresa: **25**. | [Google 17091269](https://support.google.com/google-ads/answer/17091269?hl=pt-BR) | 23/12/2026 |
| **Demand Gen** | Títulos: 1–5 × **40 chars** (≥ 1 ≤ 30). Desc: 1–5 × **90**. Empresa: **25**. | [Google 17091672](https://support.google.com/google-ads/answer/17091672?hl=en-GB) | 23/12/2026 |
| **RSA (Pesquisa)** | Recomendação: 2–3 RSAs por grupo + pinagem; padrão histórico 15×30 / 4×90 (conferir na conta). | [Google 7684791](https://support.google.com/google-ads/answer/7684791) | 23/12/2026 |

## 4. Checkouts externos no Brasil (doc oficial)
- **Hotmart:** [Pixel avançado (Web + API, imediato × não imediato)](https://help.hotmart.com/pt-br/article/6565866201741/conheca-as-configurac-es-avancadas-do-pixel-de-rastreamento)
- **Kiwify:** [Pixel Meta](https://ajuda.kiwify.com.br/pt-br/article/como-configurar-o-pixel-do-facebook-1rb2xtr/) | [API de Conversões Meta (ID único)](https://ajuda.kiwify.com.br/pt-br/article/como-configurar-a-api-de-conversao-do-facebook-194ipi9/)
- **Eduzz (MyEduzz):** [Pixel Google Ads (18/08/2026)](https://ajuda.eduzz.com/hc/pt-br/articles/4403266289307-como-fa%C3%A7o-para-configurar-o-pixel-do-google-ads-myeduzz)

## 5. Profissões regulamentadas e leis brasileiras
- **CAU/BR:** [Guia Mídias Sociais — Pessoa Física](https://caubr.gov.br/guiamidiassociais/?page_id=83) (registro + nome + atividade técnica; proibido divulgar preço nas redes sem solicitação prévia — Regra 5.2.3 CED-CAU/BR).
- **OAB:** Provimento 205/2021 ([resumo atualizado 27/10/2026](https://oab.estrategia.com/portal/publicidade-advocacia-provimento-205-2021-v2/)).
- **CFM:** Resolução 2.336/2023 ([guia revisado 04/08/2026](https://www.sobrero.com.br/artigos/resolucao-cfm-2336-2023-guia-completo)).
- **Decreto 7.962/2013 (e-commerce):** [Planalto](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2013/decreto/d7962.htm).

## 6. Pontos NÃO confirmados em fonte primária (23/12/2026)
- **Piso técnico diário em BRL** na Meta/Google (conferir no painel).
- **Mínimo de 100 pessoas no Lookalike Meta:** página oficial `465262276878947` deu timeout; citado via fonte secundária (Sprites).
- **Teto rígido exato do texto principal na Meta:** divergência entre fontes secundárias (`3.000` chars vs sem teto/limite `63.206` do post); o ponto operacional seguro é: gancho nos **~125 chars** visíveis e texto completo natural (ideal 200–700 chars para feed/anúncio).
- **API de Conversões Meta na Eduzz:** não confirmada nesta coleta — verificar no painel atual da Eduzz.
- **LGPD (art. 6º III e art. 7º) no texto oficial `normas.leg.br`:** deu timeout no fetch; princípios de necessidade e consentimento/base legal citados como resumo jurídico e recomenda-se conferir o texto integral no Planalto.
- **Mudança mar/2026 da Meta ('só clique de link conta'):** não confirmada em doc oficial.
- **Alíquota final IBS/CBS em 2027:** confirmar na fatura de janeiro/2027.

## 7. Experimentação estatística
- **Comparison Lift (AAAI-21, JD.com / Stanford):** *Tong Geng, Xiliang Li, Harikesh S. Nair, Jun Hao, Bin Xiang, Shurui Fan — "Comparison Lift: Bandit-based Experimentation System for Online Advertising"*, AAAI-21, pp. 15117+. Mede **CTR (cliques)** com mesmo lance para todas as opções e lance inteligente desligado; limiar de aviso **90%** de probabilidade posterior de ser o melhor; **46% de aumento médio em CTR** e **27% mais cliques durante o teste** vs A/B fixo (estimativas em 1.500+ experimentos). **Não** é prova de ganho de vendas em leilão automático da Meta/Google.

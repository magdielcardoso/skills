# Auditoria de dados e públicos (obrigatória antes de subir campanha)

Não adianta mandar mil pessoas para checkout externo, WhatsApp ou formulário sem coletar dados certos desde o dia 1. **Faça esta auditoria depois de definir oferta e caminho (Etapas 3–4) e antes de definir estrutura e execução (Etapas 7–10).**

## 1. Mapa completo do caminho (onde o dado nasce e onde se perde)

Mapeie cada ponto antes de ligar:

| Etapa | O que medir | Onde o dado costuma se perder | Quem tem acesso |
|---|---|---|---|
| **Anúncio** | Clique, UTM, `fbclid` / `gclid` | Link encurtado/redirecionador apaga parâmetros | Dono / conta anúncios |
| **Página de destino** | `PageView`, `ViewContent`, rolagem/tempo | Script no GTM nunca disparado ou bloqueador de cookie | Dono / site |
| **Formulário / quiz / isca** | `Lead` (só após envio válido!), perfil/resposta | Dispara no clique do botão mesmo com campo vazio | Ferramenta de form |
| **WhatsApp** | Clique no botão + conversa real + venda fechada | Não volta o fechamento do WhatsApp para Meta/Google | Equipe / CRM / API |
| **Checkout externo** | `InitiateCheckout` + `Purchase` **só aprovado** | Domínio diferente perde UTM/cookie; Pix/boleto gerado conta como venda | Plataforma checkout |
| **Página de obrigado** | Confirmação + upsell | Usuário fecha aba após pagar Pix antes de carregar obrigado | Site / checkout |
| **CRM / planilha de vendas** | `MQL`, `Oportunidade`, `Venda fechada` (valor real) | Fica na cabeça do vendedor e nunca volta ao algoritmo | Dono / comercial |

## 2. Como auditar (só leitura!) e os 4 estados honestos

Use o que estiver disponível em modo **somente leitura**: HTML/rede no navegador (quando o agente tiver), containers GTM/GA4/tag Google/Pixel no código, e painéis das plataformas (se conectados). **Nunca envie formulário nem faça compra real sem ok.**

**Regra de ouro:** *script no HTML não prova que está disparando, nem que chegou na plataforma.* Classifique **cada item** com um destes 4 estados:
- **`INSTALADO`** — código/container apareceu no HTML ou painel.
- **`DISPARANDO`** — confirmado em evento de teste, rede do navegador ou Tag Assistant.
- **`RECEBIDO NA PLATAFORMA`** — apareceu no Gerenciador de Eventos (Meta) / Conversões (Google) com contagem e valor.
- **`NÃO DEU PARA VERIFICAR`** — exige login, navegador real ou execução em servidor (CAPI/webhook).

## 3. Checklist de qualidade dos dados

- [ ] **Evento certo em cada etapa** (nada de disparar `Purchase` ao visitar página!).
- [ ] **Deduplicação navegador + servidor:** Pixel + CAPI com o **mesmo `event_id`** (evita contar 1 venda como 2).
- [ ] **Valor em BRL e ID do pedido** enviados na compra.
- [ ] **Compra SÓ com pagamento confirmado** — Pix gerado e boleto emitido **não são compra** (devem ser evento separado, se tanto!).
- [ ] **Qualidade de correspondência (EMQ na Meta / Conversões Otimizadas no Google):** enviar e-mail/telefone/nome com *hash* (SHA-256) quando permitido por lei e pela plataforma.
- [ ] **UTMs e `fbclid`/`gclid` preservados até o checkout externo** (script de repasse de parâmetros no link + vinculação de domínios cruzados no GA4).
- [ ] **Conversão principal × secundária (Google):** só a ação de negócio real (compra ou lead realmente qualificado) como *Principal*. Clique em botão = *Secundária*.
- [ ] **Venda do WhatsApp / offline devolvida:** via **API de Conversões para Mensagens** / rótulos no WhatsApp Business (Meta) ou importação offline por GCLID (Google).

## 4. Checkouts externos no Brasil (doc oficial conferida em 23/12/2026)

| Plataforma | O que permite (conferido em doc oficial) | Atenção / onde conferir |
|---|---|---|
| **Hotmart** | Opções avançadas de pixel Web + **API**; eventos `Purchase` (vendas realizadas), `InitiateCheckout` (visitas no checkout) e `PageView` (página do produto). Permite **separar pagamentos imediatos (cartão) de não imediatos (Pix/boleto/PayPal)**. | [Central Hotmart — Pixel avançado](https://help.hotmart.com/pt-br/article/6565866201741/conheca-as-configurac-es-avancadas-do-pixel-de-rastreamento). **Configure para não disparar `Purchase` em Pix/boleto apenas gerado.** |
| **Kiwify** | Até **50 Pixels Meta** por produto + **API de Conversões** (token no painel, com **ID único** para deduplicação automática) + tag **Google Ads** + opção de **página de obrigado própria**. Permite % personalizada para Pix/boleto gerado. | [Pixel Meta](https://ajuda.kiwify.com.br/pt-br/article/como-configurar-o-pixel-do-facebook-1rb2xtr/) e [CAPI Meta](https://ajuda.kiwify.com.br/pt-br/article/como-configurar-a-api-de-conversao-do-facebook-194ipi9/). Prefira domínio próprio verificado. Evite usar % em Pix/boleto gerado como se fosse compra real! |
| **Eduzz (MyEduzz)** | Pixel **Google Ads** no link de checkout + integração com **Google Analytics (GA4)**. *(Para detalhes exatos de CAPI Meta na Eduzz, confirmar no painel atual — não confirmado na leitura de 23/12/2026.)* | [MyEduzz — Pixel Google Ads (18/08/2026)](https://ajuda.eduzz.com/hc/pt-br/articles/4403266289307-como-fa%C3%A7o-para-configurar-o-pixel-do-google-ads-myeduzz). |

*Se o checkout escolhido não permitir medir direito (ex.: link de pagamento simples sem pixel nem webhook):* (a) meça em página intermediária própria + confirme venda via **webhook/planilha devolvida por CAPI/Google Offline**, ou (b) avalie migrar para um checkout com suporte a CAPI + deduplicação.

## 4.1 Trilha para quem nunca instalou pixel (linguagem simples)

**Divisão de trabalho:** quem tiver acesso ao painel (gestor ou agente autorizado) faz toda a configuração. O dono só executa o que exigir o próprio login ou aprovação de conta.

Passo a passo conferido na documentação oficial em **23/12/2026** (qualquer nome de menu não confirmado na doc lida está marcado claramente):

1. **Criar o pixel (conjunto de dados) na Meta:**
   - No **Meta Business Suite**, abra **Configurações** do seu portfólio empresarial, vá em **Fontes de dados** > **Conjuntos de dados** > **Adicionar**, dê um nome e salve ([Ajuda Meta 314143995668266](https://pt-br.facebook.com/business/help/314143995668266)).
   - Caminho alternativo: no **Gerenciador de Eventos da Meta**, clique em **Conectar dados** > **Web** > **Conectar**, digite o nome e clique em **Criar pixel** ([Ajuda Meta 952192354843755](https://pt-br.facebook.com/business/help/952192354843755)).
2. **Copiar o ID do pixel:**
   - No **Gerenciador de Eventos da Meta**, abra **Conjuntos de dados** (ou **Fontes de dados**) no menu esquerdo, selecione seu conjunto de dados e copie o número de identificação (Pixel ID) ([Ajuda Meta 750785952855662](https://pt-br.facebook.com/business/help/750785952855662)).
3. **Colar o ID na plataforma de venda e ligar a API de Conversões (servidor):**
   - **Kiwify** (doc oficial atualizada em 03/12/2026): no menu principal, clique em **Produtos**, escolha o produto, abra a aba **Configurações**, desça até **Pixels de conversão** e cole o **Pixel ID** escolhendo o domínio (de preferência seu domínio próprio verificado na Meta) ([Ajuda Kiwify: Pixel](https://ajuda.kiwify.com.br/pt-br/article/como-configurar-o-pixel-do-facebook-1rb2xtr/)).
     - **API de Conversões na Kiwify:** gere o token na Meta (na doc da Kiwify de 30/09/2021 aparece como **Fontes de dados** > **Configurações** > **API de Conversões** > **Gerar token de acesso**; *nome exato do botão na interface atual da Meta não confirmado em doc oficial de 2026*) e cole na Kiwify em **Configurações** > **Pixels do Facebook** > ícone de configurações > **Token da API** ([Ajuda Kiwify: CAPI](https://ajuda.kiwify.com.br/pt-br/article/como-configurar-a-api-de-conversao-do-facebook-194ipi9/) (*artigo de 2021; nome exato do ícone/subseção atual não confirmado*).)
     - **Atenção Kiwify (03/12/2026):** o valor enviado no `Purchase` é o valor líquido da sua comissão (após taxas), e order bump não soma nesse evento. Se o comprador fechar o checkout antes de pagar o Pix, só a API de Conversões registra a venda.
   - **Hotmart** (doc oficial conferida em 23/12/2026): abra a tela de configuração do pixel do produto (*caminho exato de menus iniciais até essa tela no painel atual não confirmado neste artigo*). Ative **Vendas realizadas** (`Purchase`), **Visitas na Página de pagamento** (`InitiateCheckout`) e **Visitas na Página de produto Hotmart** (`PageView`). Na seção **"Configure as formas que deseja enviar os eventos"**, ligue **Configurar envio via WEB** e **Configurar envio via API** (com token) ([Ajuda Hotmart 6565866201741](https://help.hotmart.com/pt-br/article/6565866201741/conheca-as-configurac-es-avancadas-do-pixel-de-rastreamento)).
   - **Página de vendas própria:** instale o código base do pixel no cabeçalho (antes de `</head>`) ou pela integração de parceiros ([Ajuda Meta 314143995668266](https://pt-br.facebook.com/business/help/314143995668266)).
4. **Evitar contar Pix ou boleto gerado como compra paga:**
   - **Kiwify:** por padrão ela não envia `Purchase` para boleto gerado. Deixe **desativada** a opção de habilitar `Purchase` com porcentagem personalizada ao gerar Pix ou boleto ([Ajuda Kiwify: Pixel](https://ajuda.kiwify.com.br/pt-br/article/como-configurar-o-pixel-do-facebook-1rb2xtr/)).
   - **Hotmart:** dentro de **Vendas realizadas**, marque **Sim** na pergunta **"Quer diferenciar eventos de pagamento imediato e não imediato?"**. Assim, boleto ou Pix apenas gerado vira `Payment Generated` e não infla suas vendas ([Ajuda Hotmart 6565866201741](https://help.hotmart.com/pt-br/article/6565866201741/conheca-as-configurac-es-avancadas-do-pixel-de-rastreamento)).
5. **Testar o evento antes de gastar R$ 1:**
   - No **Gerenciador de Eventos da Meta**, abra **Fontes de dados** (ou **Conjuntos de dados**), selecione seu pixel e clique na aba **Eventos de Teste** ([Ajuda Meta 1624255387706033](https://pt-br.facebook.com/business/help/1624255387706033)).
   - Para conferência rápida no navegador (eventos Web), abra seu checkout no Chrome com a extensão **Meta Pixel Helper** (observação: eventos enviados só por API de servidor não aparecem na extensão, apenas no Gerenciador de Eventos).

## 5. Públicos desde o dia 1 (para alimentar remarketing e escala)

Crie **mesmo antes** de ter volume para rodar campanha neles — o acúmulo começa quando o pixel/tag liga:

| Público | Janela sugerida | Uso |
|---|---|---|
| Visitantes da página (alta intenção / produto) | 30 d (rápida) / 90–180 d (longa) | Remarketing de quebra de objeção |
| Checkout iniciado / formulário aberto sem enviar | 7–14 d (rápida) / 30 d (média) | Remarketing mais direto |
| Leads / concluíram isca | 30–90 d (ou 180 d em venda longa) | Sequência de valor + oferta paga |
| Conversas WhatsApp / engajamento IG / vídeo 50–75% | 30–90 d | Alternativa quando o site tem pouco tráfego |
| **Compradores / clientes atuais** | 30–180 d (ou lista viva) | **Excluir** de anúncio de aquisição; usar para recompra/upgrade |

### Semelhantes (Lookalike) e a mudança do Google em 2026
- **Meta Ads:** **Público semelhante** precisa de **pelo menos 100 pessoas de um único país** na origem (*1.000+ recomendado para qualidade*; origem ideal: compradores > leads qualificados > checkout > visitantes). Compare sempre **Semelhante** × **sugestão de público Advantage+** × **público amplo**. Com pouco dado (< 100 compradores), **alimente primeiro** — não finja escala com semelhante de curioso.
- **Google Ads:** os antigos **Públicos Semelhantes (*Similar Audiences*) foram encerrados** em Pesquisa/Display/etc. e substituídos por **Segmentação Otimizada (*Optimized Targeting*)** / Expansão de público ([Ajuda Google 12929853](https://support.google.com/google-ads/answer/12929853)). Nas campanhas **Geração de Demanda (*Demand Gen*)**, existem **Segmentos semelhantes (*Lookalike segments*)** — e **ao longo de 2026 o Google está mudando esses segmentos de limite rígido para modo de sugestão de público-alvo** ([Ajuda Google 13541369](https://support.google.com/google-ads/answer/13541369?hl=pt-BR)).
- **Loja física / WhatsApp sem site:** crie públicos com **engajamento no Instagram/Facebook**, **visualizações de vídeo**, **pessoas que mandaram mensagem** e **lista de clientes** (com base legal LGPD!). Não exija site só para começar.
- **Temas sensíveis:** saúde, finanças pessoais e categorias especiais restringem remarketing personalizado e semelhantes (confira `references/politicas-e-cdc.md`).

## 6. Veredito objetivo da auditoria

| Veredito | Critério | O que acontece |
|---|---|---|
| **`BLOQUEADO`** | **Sem** evento principal confiável, **OU** evento principal ficou como **`NÃO DEU PARA VERIFICAR`**, **OU** sem forma de ligar venda/lead qualificado à campanha, **OU** envio de lista/dado pessoal **sem consentimento/base legal (LGPD)**. | **Não ligue mídia.** `NÃO DEU PARA VERIFICAR` nunca vira `LIBERADO` nem `LIBERADO COM MELHORIAS`: primeiro traga evidência ou corrija o bloqueio. |
| **`LIBERADO COM MELHORIAS`** | Medição principal funciona, mas faltam otimizações (ex.: falta CAPI para reforçar Pixel, falta Conversões Otimizadas, falta público de vídeo/engajamento, falta devolver venda offline do WhatsApp). | Pode rodar com cuidado e **aplicar as melhorias em paralelo** — priorize do que mais perde dinheiro ao que menos perde. |
| **`LIBERADO`** | Evento principal verificado, deduplicado e recebido, valor/moeda certos, UTMs íntegras, públicos criados e consentimento/base legal (LGPD) atendidos. | Seguir para estrutura e escala **sempre listando otimizações** (ex.: CAPI, conversão offline, qualidade de correspondência, novos públicos). |

### Como testar com navegador real (quando o agente tiver navegador)
1. Abra o site/anúncio de destino com DevTools → aba **Network/Rede**.
2. Filtre por `facebook.com/tr`, `google-analytics.com/g/collect`, `googleadservices.com` e `utm_`.
3. Percorra o clique até o checkout (sem finalizar compra) e confirme se `PageView`, `ViewContent`, `Lead` ou `InitiateCheckout` disparam **uma única vez**, com valor/moeda corretos e UTMs preservadas após redirecionamento.
4. Registre o que viu (status HTTP, evento, parâmetros). Se não houver navegador ou o checkout bloquear inspeção, marque **`NÃO DEU PARA VERIFICAR`** e mantenha o veredito em **`BLOQUEADO`** até haver evidência.

### Como falar com o dono (linguagem simples)
Entregue **lista curta ordenada do que mais perde dinheiro ao que menos perde** (ex.: *"1. Seu Pix gerado está contando como compra paga — o anúncio acha que vendeu sem entrar dinheiro. 2. Falta ligar a API do servidor para não perder venda de quem usa iPhone."*). Com ok do dono, prepare/aplique a correção e **teste com evento de teste** registrando evidência.

## 7. LGPD em dados, públicos e listas
- Banner/consentimento de cookies **quando aplicável** e política de privacidade visível.
- **Lista de clientes** enviada para Meta/Google (Custom Audience / Customer Match): **só com base legal válida** (consentimento ou legítimo interesse documentado conforme LGPD — Lei 13.709/2018) e *hash*.
- **Nunca** envie dado sensível (condição médica, religião, CPF em URL, diagnóstico, dado de menor) em parâmetros de evento ou UTM.

# Estrutura de campanha (Meta e Google)

Nomes e regras conferidos em **23/12/2026** (fontes em `references/fatos-plataformas-2026.md`).

## 1. Meta Ads — tipos de campanha e orçamento

### Nomes atuais (2026)
- **Orçamento de campanha Advantage+** (*Advantage+ campaign budget*, antigo **CBO**): um orçamento único na campanha que o algoritmo distribui em tempo real entre conjuntos. Recomendado quando há **2 ou mais conjuntos**.
- **Orçamento por conjunto de anúncios** (antigo **ABO**): você trava quanto cada conjunto gasta. Recomendado para teste controlado com verba curta ou audiências que não podem competir pela mesma verba (ex.: remarketing separado de público frio).
- **Configuração unificada Advantage+** (*Automation Unification*): desde a Marketing API v25.0 (fev/2026), as antigas campanhas isoladas ASC (*Advantage+ Shopping*) e AAC (*Advantage+ App*) foram descontinuadas e migradas para o fluxo unificado Advantage+ em **Vendas**, **Cadastros** e **App** (antigas foram pausadas em v26.0, ~set/2026).

### Regra de decisão na Meta

| Situação | Estrutura recomendada | Por quê |
|---|---|---|
| **Orçamento apertado** (menos de 50 eventos/sem por conjunto) | **1 campanha, 1 conjunto aberto**, 3–4 anúncios bem diferentes (ângulos distintos) | Evita fatiar verba; concentra aprendizado em um único lugar |
| **Teste de ângulos com verba média** (ex.: 2–3× CPA/dia por grupo) | **Orçamento por conjunto (ABO)** — 2 a 3 conjuntos (1 hipótese/público ou pacote criativo por conjunto), 2–4 anúncios cada | Garante gasto mínimo em cada hipótese antes do algoritmo matar uma cedo demais |
| **Escala de vencedores** (já tem 2+ conjuntos/públicos validados) | **Orçamento de campanha Advantage+ (ex-CBO)** — 2 a 4 conjuntos consolidados | Deixa o leilão jogar mais dinheiro onde o custo por resultado está menor; **avalie sempre no nível da campanha**, não do conjunto |
| **Remarketing pequeno** (tráfego orgânico ou lista < 5.000 pessoas) | **Não** separe em CBO (ou não faça campanha isolada se a frequência passar de 4–6/sem). Se separar, use **ABO** com teto baixo (10–15% da verba) | Em público minúsculo, remarketing encarece e trava frequência rápido |
| **Vendas via WhatsApp** | Objetivo **Engajamento** ou **Vendas** → meta **Maximizar número de compras por mensagens** (*se* já enviou **10+ compras nos últimos 30 dias** via WhatsApp Business ou API de Conversões para Mensagens). Sem 10 compras: **Maximizar número de conversas** + qualificação no roteiro | Evita otimizar só para "oi, qual o preço?" assim que houver sinal suficiente |

### Orçamento mínimo calculado na Meta (regra real)

- **Fase de aprendizado:** ~**50 eventos de otimização em 7 dias** por conjunto após a última edição significativa.
  - Fórmula do orçamento diário de mídia para sair do aprendizado: `(50 × CPA_alvo) ÷ 7 ≈ 7,14 × CPA_alvo` por dia **por conjunto**.
  - **Exemplo conferido:** se CPA alvo = **R$ 60,00**, mídia diária ideal = `(50 × 60) / 7 = R$ 428,57/dia`. Em conta **pós-paga no Brasil (2026)**, a fatura real sobe com imposto: `428,57 ÷ (1 - 0,1215) = R$ 487,84/dia`.
- **O que fazer quando a verba não chega lá** (realidade da maioria dos pequenos negócios):
  1. **Não finja que vai sair do aprendizado** — avise que o conjunto ficará em *Aprendizado limitado* (não é punição da Meta, mas oscila mais).
  2. **Consolide** em **1 único conjunto** (nunca crie 5 conjuntos de R$ 15/dia).
  3. **Se tiver < 10 compras/semana**, avalie otimizar temporariamente para evento de meio de funil de **alta intenção** (ex.: *Iniciar checkout* ou *Conversa iniciada*, nunca *Clique no link* puro se o destino é venda), **com meta explícita de voltar para Compra** ao bater ~25–50 eventos/mês.
  4. **Evite edições significativas** (trocar público, criativo, evento, lance, adicionar anúncio novo, pausar 7+ dias ou mexer muito no orçamento de uma vez) antes de completar o ciclo de leitura.
- **Mínimo técnico por conjunto na plataforma:** varia por moeda/país e objetivo (na Meta, para otimização de conversão/impressão há piso diário equivalente na faixa de alguns dólares). Sempre confirme o piso exigido no próprio Gerenciador no dia de subir — **não chute piso fixo em reais**.

## 2. Google Ads — tipos de campanha e decisão

| Tipo de campanha | Melhor uso | Quando NÃO usar | Estrutura inicial |
|---|---|---|---|
| **Pesquisa (Search)** | **Demanda existente:** gente já procura o problema/solução no Google (ex.: *"sistema para clínica"*, *"curso de excel"*) | Produto totalmente novo que ninguém pesquisa pelo nome/problema | 1 campanha, 2–4 grupos por intenção (alta compra, problema, marca se fizer sentido), 2–3 anúncios responsivos (RSA) por grupo, correspondência de frase/exata + negativas |
| **Performance Max (PMax)** | E-commerce com feed (Merchant Center) ou negócio com histórico sólido de **conversões offline/reais** querendo cobrir todo inventário | Conta **zerada sem histórico** ou geração de leads sem importação de conversão qualificada (atrai spam/display barato!) | 1–2 grupos de recursos por oferta/categoria, sinais de público claros, **desligar expansão de URL** se mandar para páginas erradas, exclusão de marca avaliada à parte |
| **Demand Gen** | Descoberta visual em **YouTube, Discover e Gmail** (público parecido com Meta, para meio/topo de funil ou remarketing visual) | Verba minúscula sem vídeo/imagem boa ou esperando intenção de busca | 1 campanha, 2 grupos (público semelhante/intenção personalizada × remarketing), imagens 1:1 / 1,91:1 / 4:5 e vídeos curtos |
| **Vídeo (YouTube)** | Demonstração longa ou branding quando há vídeo forte (> 30s) | Sem roteiro de gancho nos primeiros 5 segundos | Priorize testar o vídeo em Demand Gen antes de abrir campanha isolada de vídeo com verba curta |

### Notas práticas do Google Ads (2026)
- **Conversões Otimizadas (*Enhanced Conversions*)** ligadas desde o dia 1 quando houver formulário/checkout.
- **Lances Inteligentes (Smart Bidding):** status de aprendizado dura até **7 dias**; mudanças pequenas de orçamento/criativo/público não reiniciam da mesma forma rígida que na Meta, mas evite sacudir meta/tCPA todo dia.
- **Orçamento mínimo prático:** em Pesquisa, calcule `10 a 20 cliques/dia × CPC médio` (pelo Planejador de Palavras-Chave). Com menos de 5 cliques/dia, o aprendizado e a leitura ficam lentos demais.
- **Brasil — imposto/ajuste (atenção à data!):** a partir de **1º de janeiro de 2027**, contas Google Ads faturadas no Brasil terão **Ajuste Local de Preços de Anúncios de 2,9%** (+ tributos locais aplicáveis na NF). Confira em `references/fatos-plataformas-2026.md`.

## 3. Meta ou Google primeiro?

- **Alguém já digita isso no Google com dor clara?** Comece em **Google Pesquisa** (intenção mais quente) e adicione Meta para escalar e fazer remarketing.
- **Produto novo, desejo por descoberta, visual ou ticket baixo por impulso?** Comece na **Meta** (alcance barato e criação de demanda).
- **Verba total < R$ 1.500/mês:** escolha **uma única plataforma**. Dividir em duas mata o sinal de ambas.

## 4. Quando migrar, cortar e escalar

| Ação | Gatilho prático (ajuste ao ticket e ciclo) | Regra |
|---|---|---|
| **Não mexer** | Meta: primeiras 72h (ou < 1× CPA gasto por criativo). Google Pesquisa: primeiros 7 dias sem erro grave de rastreamento | Espere o leilão estabilizar; checar só se gastou zero, caiu link ou disparou evento errado |
| **Diminuir ou esperar** | Gastou **1,5× a 2× o CPA alvo** sem venda (chance de zero por azar no alvo: 22,3% e 13,5%) | **Não corte cedo.** Rode `scripts/juiz_de_testes.mjs`. Em conjunto com vários anúncios, não há como reduzir só um: espere ou separe em ABO |
| **Cortar anúncio** | **≥ 3× o CPA alvo** sem venda (5% de chance por azar), **OU** `p_bate_alvo ≤ 10%` em ≥ 3× o alvo (maturado e evento verificado) | **Reduza a verba primeiro e corte só depois de uma redução já feita e uma leitura nova** (informe `diminui_executado: true` ao juiz). Em conjunto com vários anúncios, pause no limite de corte ou separe o teste. Erro grave (link quebrado, evento errado, política) para na hora. Veja `references/juiz-de-testes.md` |
| **Cortar conjunto / palavra-chave** | Gastou **3× o CPA alvo** sem venda, ou CTR/taxa de página muito abaixo do mínimo necessário para empatar | Na Pesquisa, primeiro negative termos ruins antes de matar o grupo |
| **Migrar ABO → Advantage+ (ex-CBO)** | Quando houver **2+ conjuntos/ângulos vencedores** e volume suficiente (~20–30+ conversões/semana somadas) | Duplique os IDs de anúncios vencedores numa nova campanha Advantage+ sem matar a antiga até a nova estabilizar |
| **Escalar orçamento** | CPA real **≤ CPA alvo** por pelo menos **5–7 dias seguidos** (estável, sem ser 1 dia de sorte) | Suba **20% a 30% a cada 3–4 dias** (vertical). Se o CPA subir acima do alvo, volte um degrau. Para escalar mais rápido, adicione **novos ângulos criativos** (horizontal) |

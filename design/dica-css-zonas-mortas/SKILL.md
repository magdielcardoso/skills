---
name: dica-css-zonas-mortas
description: Produz o vídeo de dica de CSS/HTML no formato aprovado — fundo escuro com grade de pontos, cartão de interface, contador de zonas mortas, medidor de vãos, cartão de código e cursor do macOS — em pt-BR, 1080×1350 a 60 fps, para o X. Use sempre que a peça for dica, correção ou demonstração de CSS ou HTML.
example-prompt: Faz um vídeo mostrando por que o gap entre links não recebe clique e como o ::before resolve.
---

# Dica de CSS ou HTML — formato zonas mortas

## Resultado

Um vídeo curto (25–35 s) que **mede um defeito de interface em pixels** e mostra o CSS que resolve. O número é o arco: começa alto em vermelho, desce até zero em amarelo. Sem narração; o texto na tela explica.

Serve para dica, correção ou demonstração de CSS/HTML. Não é para videoaula longa (para isso existe o framework de aulas) nem para lançamento de produto.

## Estrutura fixa (30 s)

| tempo | cena | o que acontece |
|---|---|---|
| 0–2 s | gancho | o estado resolvido pisca rápido: contador em 0 e volta |
| 2–14 s | problema | contador vermelho no valor cheio; cursor percorre a interface e para nos vãos com o aviso "Sem clique" |
| 14,6–15,3 s | respiro | o cartão sobe ~130 px para abrir espaço |
| 15,3–20,5 s | código | cartão de código entra; faixas no vão, etiqueta `::before` e linha-guia ligando os dois |
| 20,5–27 s | correção | contador desce 16 → 12 → 8 → 4 → 0; os vãos do medidor fecham |
| 27–30 s | fecho | contador em 0 no amarelo, cursor parado |

Ajuste o número de vãos (2 a 6) e o valor total em px ao caso, mantendo a proporção de tempo.

## Sistema visual

**Paleta (marca IA na Prática, só cores — sem logo nem fonte da marca):**

| papel | cor |
|---|---|
| fundo | `#16110F` |
| pontos da grade | `rgba(244,236,221,0.05)` a cada 47 px |
| cartão | `#211B18`, borda `rgba(244,236,221,0.09)` |
| pílula do item ativo | `#2C2521` |
| texto | `#F4ECDD`, secundário `#C9BCA9` |
| problema | `#D92B21` (selo, avisos, hachuras) |
| solução | `#F2C23A` (faixas, linha-guia, etiqueta `::before`, selo de zero) |
| medidor | creme `#F4ECDD` → palha `#E8C77A` → amarelo `#F2C23A` → laranja `#D97A3A` → vermelho `#D92B21` |
| código | palavra-chave `#E8564A`, texto `#F4ECDD`, string `#E8C77A`, valor `#F2C23A` |

Existe a variante original em azul (`#101418`, `#2f81f7`) na mesma composição; use a da marca por padrão.

**Medidas (canvas 1080×1350):**

- Cartão: 678×668, em x 166, topo em 338 (76 na fase do código), raio 40.
- Linhas: 133,6 px de altura; pílula com 18 px de recuo no topo e 26 px nas laterais, raio 26.
- Selo do contador: 92 px acima do cartão, 50 px de altura, texto 27 px.
- Medidor: 28×648, em x 880, topo 355, raio 14, 5 segmentos com vãos de 4 px hachurados.
- Etiquetas "4px": 50 px à direita do medidor, mono 22 px.
- Cartão de código: 594 de largura em x 249, topo 798, raio 24, mono 27 px, linha de 1,52.
- Tipografia: Inter na interface, JetBrains Mono no código.

**Cursores:** PNGs reais do macOS, versão clara para fundo escuro — os dois arquivos estão em `assets/` desta skill (`macos-arrow-white.png`, `macos-hand-white.png`) e são copiados para `public/cursors/` no projeto. Ponta da seta e do indicador cravadas no ponto de clique, com sombra curta.

## Movimento

Mola em tudo, com passada curta além do ponto — nada de `linear` ou `ease`:

- Cursor: mola por trecho (`damping 13`, `stiffness 170`, `mass 0.55`), assentando em 0,4–1,4 s.
- Cartão: `damping 15`, `stiffness 130`; sobe e desce sem parar seco.
- Código: entra com mola e escala 0,96 → 1; faixas crescem em `scaleX` escalonadas 3 quadros.
- Contador: pulso de 1,14 → 1 a cada mudança.
- Medidor: cada vão fecha com mola, não em salto.

Sem zoom de câmera: o movimento é do conteúdo e do cursor.

## Como montar

1. Projeto base: `/Volumes/MAGDIEL/Magdiel/estudo-formato-video-x/recreacao-ptbr` (Remotion 4). Composições `ZonasMortas` (original) e `ZonasMortasMarca` (marca). Renderize para o pendrive em `estudo-formato-video-x/`.
2. Copie a composição e troque só os dados: itens da lista, rótulos, código do cartão, valor total em px, quantidade de vãos e a posição/estado do cursor.
3. **Meça o número de verdade.** O total e o valor por vão têm que sair da interface real (por exemplo: 6 links × 1 vão de 4 px × largura de 900 px). Número inventado destrói a credibilidade do formato.
4. Rode stills de 4 quadros (gancho, problema, código, fecho) e confira antes do render: corte de texto, alinhamento das faixas com os vãos e cursor no ponto certo.
5. Renderize a 1080×1350, 60 fps, H.264, CRF 18. Confira o MP4 com `ffprobe` (resolução, fps, duração).

## Regras

- Texto em pt-BR, curto e concreto; código CSS não se traduz.
- O contador sempre diz "Zonas mortas: N de TOTAL px".
- Vermelho é problema, amarelo é solução. Não use verde.
- Nada de logo, marca d'água ou fonte da marca: só a paleta.
- Áudio é opcional; se entrar trilha, ela não pode competir com a leitura.
- Preserve a versão original da composição ao criar uma variante de marca.
- Publicar no X só com autorização explícita.

## Verificação

O vídeo está pronto quando: o contador começa cheio e termina em zero; o medidor fecha todos os vãos; o cartão de código aparece ligado ao vão por faixa e linha-guia; o cursor nunca fica cortado pela borda; e o MP4 tem 1080×1350, 60 fps e a duração prevista.

---
name: storyboard-vivo
description: Clona o formato "storyboard vira motion design" — storyboard fixo no topo, legenda em pílula e o vídeo final tocando embaixo em 1080×1350. Use ao clonar um vídeo de referência do X ou ao transformar uma grade de storyboard num vídeo de motion design, em pt-BR, com Remotion.
example-prompt: Pega esse vídeo do X e refaz em português nesse formato de storyboard.
---

# Storyboard vivo

Um vídeo vertical de 1080×1350 que mostra **a prova do processo**: o storyboard fica parado no topo, uma pílula explica a conversão e, embaixo, o resultado roda como peça de motion design. Serve para clonar formatos de referência e para demonstrar um app ou fluxo em poucos segundos.

## Resultado

Três zonas fixas na tela, do primeiro ao último quadro:

1. **Storyboard** — mosaico 4 colunas com 16 cartões de interface, dentro de um painel cinza.
2. **Legenda** — pílula escura: "Transforme este storyboard em um vídeo em motion design."
3. **Vídeo** — painel arredondado onde as cenas correm, com cursor e cliques.

## Medidas (canvas 1080×1350)

| elemento | posição e tamanho |
|---|---|
| fundo | `#202020` |
| painel do storyboard | x148 y65, 870×518, raio 12, fundo `#353535`, padding 14 |
| grade do storyboard | 4 colunas de 206 px, gap 6, alturas somando 490 |
| pílula da legenda | x181 y608, 836×84, raio 42, fundo `#373737`, texto 28 px |
| painel de vídeo | x60 y744, 960×543, raio 24, overflow hidden |
| cenas | 960×543 cada, lado a lado num trilho horizontal |

O storyboard não anima. Nada de parallax nem de escala: o contraste é justamente entre o topo congelado e o vídeo embaixo.

## Paleta

| papel | cor |
|---|---|
| fundo | `#202020` |
| painel | `#353535` |
| pílula | `#373737` |
| papel / cartão | `#F6F6F3` e `#EFEDE4` |
| tinta | `#1B1B1B`, secundário `#85857E` |
| marca | oliva `#5D6527` |
| destaque de apoio | lavanda `#CBB8E8` |

Tipografia: Inter na interface e nos títulos de cartão; serifa (Newsreader) nos títulos de documento, com 38–54 px.

## Estrutura da montagem (29 s)

Treze cenas de 2 a 3 s, começando em 0; 90; 156; 216; 276; 336; 396; 456; 516; 576; 636; 696; 780 quadros a 30 fps.

| início | cena |
|---|---|
| 0,0 | agenda com cartões de compromisso |
| 3,0 | chamada com participantes e transcrição |
| 5,2 | documento com texto sendo digitado |
| 7,2 | bloco livre / intervalo |
| 9,2 | documento com vídeo ao lado |
| 11,2 | botão "Entrar na reunião", cursor e clique |
| 13,2 | "Transcrevendo" com barras animadas |
| 15,2 | reunião de equipe |
| 17,2 | decisões aparecendo item a item |
| 19,2 | "Gerar notas", cursor e clique |
| 21,2 | resumo final |
| 23,2 | cartão de ligações |
| 26,0 | marca no fundo oliva |

## Movimento

- **Corte**: passada horizontal curta com mola (`damping 22`, `stiffness 240`, `mass 0.7`), 15 quadros; o trilho desliza uma cena por vez.
- **Entrada de cena**: escala `1.018 → 1` nos primeiros ~45 quadros, para dar empurrão de câmera.
- **Elementos**: sobem 26 px e aparecem com mola (`damping 15`, `stiffness 170`), escalonados 5–9 quadros.
- **Clicks**: cursor entra em mola (`stiffness 90`, `mass 0.9`), botão comprime 5% e há ondulação de clique.
- **Barra de transcrição**: senoide no tempo, nunca `linear` puro.

## Como montar

1. **Analise a referência antes de animar.** Baixe com `yt-dlp`, rode `ffprobe` e gere uma folha de contato a 1 fps do trecho que interessa. Meça com precisão os painéis, a pílula e o painel de vídeo varrendo pixels — não estime no olho.
2. Parta do projeto `/Volumes/MAGDIEL/Magdiel/estudo-formato-video-storyboard` (Remotion 4.0.547, composição `StoryboardClone`).
3. Troque o conteúdo das cenas: é o mesmo esqueleto com outros dados — nomes, textos, número de participantes, valores.
4. Rode stills de conferência nos quadros de abertura, meio e fecho, e um preview em `--scale=0.5` para ver o ritmo antes do render final.
5. Renderize a 1080×1350, 30 fps, H.264, CRF 18. Confira com `ffprobe`: resolução, fps, duração e número de quadros.

## Regras

- Texto em pt-BR; nome de produto e de pessoas pode ser fictício, mas nunca inventado como se fosse real.
- O storyboard tem que ser coerente com o vídeo de baixo: os mesmos cartões aparecem nas duas zonas.
- Sem fotos de banco não licenciadas: use gradiente, avatar com iniciais e ícone.
- Se a referência tem trilha e a recriação não, diga isso na entrega.
- Preserve a referência original baixada em `ref/`, para comparação lado a lado.
- Publicar só com autorização explícita.

## Verificação

Está pronto quando: o topo não se mexe em nenhum quadro; cada corte cai no tempo previsto; nenhum elemento é cortado pela borda do painel de vídeo; o cursor aponta para o ponto certo do botão; e o MP4 tem 1080×1350, 30 fps e a duração planejada.

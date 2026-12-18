# Sintonia ATC

App Android com um **mapa mundial ao vivo dos aviões e das torres de controle**.
Toque num avião e veja a trajetória, a rota (origem → destino), a foto, os dados
do voo e **a frequência com que ele provavelmente está falando agora** — solo,
torre, aproximação ou centro. Daí em diante, um toque para ouvir a torre.

Abre e funciona. Sem cadastro, sem chave de API, sem servidor seu.

---

## O que tem no app

**Mapa** (osmdroid, tema escuro, claro ou satélite)
- Todos os aviões da área visível, atualizados a cada 5 s e animados entre uma
  consulta e outra pela velocidade e pelo rumo. A cor indica o órgão de controle
  provável: GND verde, TWR âmbar, APP ciano, ACC violeta, emergência vermelho.
- Cerca de 12 mil aeroportos do mundo (grandes, médios e todo aeródromo com
  frequência publicada). O ícone de torre marca os que têm torre de controle.
  Com zoom, aparecem as pistas com cabeceiras.
- Os rótulos são posicionados por prioridade, sem sobrepor os ícones nem uns
  aos outros, e ficam fora das áreas cobertas pela busca e pelo painel.

**Toque num avião**
- Trilha colorida pela altitude: o histórico do OpenSky quando ele responde,
  mais o que o app acumula enquanto está aberto.
- Rota planejada até o destino (tracejado em grande círculo), com origem e
  destino destacados no mapa.
- Painel com progresso da rota, km voados e restantes, ETA, altitude,
  velocidade, razão vertical, foto da aeronave (Planespotters), matrícula,
  modelo, squawk e operador.
- Frequência provável agora, o raciocínio usado e o próximo órgão. Os botões de
  áudio ficam logo abaixo: escuta salva, YouTube ao vivo, LiveATC.
- "Seguir" mantém o avião enquadrado acima do painel.

**Buscar**: voo (LA3054, TAM3054, G31450), matrícula (PR-MYA), hex ICAO, tipo
(A388, B748) e aeroporto por código ou nome, com ou sem acento. Também há
atalhos (emergências, A380, 747, militares) e as buscas recentes.

**Ouvir**: torres perto de você, lives de ATC no YouTube, escutas que você
salvou e o catálogo do Radio Browser. O áudio continua tocando em segundo plano,
com controle na notificação.

## Por que deduzir a frequência, e não ler

O ADS-B transmite posição, altitude, velocidade e razão de subida. **Não
transmite a frequência em uso**: isso não existe no protocolo. Então o app
cruza o que a aeronave manda com as frequências do aeroporto mais próximo:

| | Condição | Órgão |
|---|---|---|
| 01 | no solo, abaixo de 30 kt | **Solo** |
| 02 | no solo acima de 30 kt, ou abaixo de 2 500 ft AGL dentro de 8 NM | **Torre** |
| 03 | entre 2 500 e 12 000 ft AGL, dentro de 40 NM | **Aproximação** |
| 04 | acima de 12 000 ft AGL ou fora da TMA | **Centro (ACC)** |

A régua acerta nos extremos e erra na transição, justamente nos segundos do
handoff. Por isso cada resultado mostra a confiança, os números que levaram à
conclusão e o próximo órgão provável.

Está tudo em [`FacilityResolver.kt`](app/src/main/java/br/sintonia/atc/logic/FacilityResolver.kt).
Os limiares são constantes no topo da classe.

**Setores de ACC** não existem como dado aberto. Enquanto
[`AccSectors.all`](app/src/main/java/br/sintonia/atc/logic/AccSectors.kt) estiver
vazio, o app usa a frequência de centro (CNTR/ACC) publicada para o aeroporto
mais próximo, com confiança baixa.

## De onde vêm os dados (tudo grátis e sem chave)

| Camada | Fonte |
|---|---|
| Posições | `api.adsb.lol/v2`, com `opendata.adsb.fi` de reserva |
| Rota pelo indicativo, dados da aeronave | `api.adsbdb.com` |
| Foto | `api.planespotters.net` (com crédito do fotógrafo) |
| Trilha histórica | `opensky-network.org` (melhor esforço; às vezes não responde) |
| Aeroportos, frequências, pistas | CSVs do OurAirports (domínio público), em cache local |
| Mapa | CARTO (escuro e claro, dados © OpenStreetMap) e Esri World Imagery |
| Catálogo de áudio | `radio-browser.info` |

Na primeira abertura o app baixa os CSVs do OurAirports (alguns MB) e monta um
índice local. Dali em diante, aeroportos e frequências funcionam sem rede.

O adsb.lol avisou que no futuro pode exigir chave. Se isso acontecer, o app cai
para o adsb.fi automaticamente.

## Áudio das torres: o que existe de graça

Pesquisei as opções. Não existe API pública e gratuita de áudio de torre:

- **LiveATC** é a maior fonte, mas os termos (itens 3.4 e 3.15) proíbem tocar
  os streams dentro de outro app. O app só **abre a página do aeroporto no
  LiveATC no navegador**.
- **Broadcastify** tem API, mas é paga e não tem foco em aviação.
- **Radio Browser** é aberto, mas quase não tem ATC. O app filtra com rigor e
  mostra o que houver.
- **YouTube** tem várias lives 24 h de torres (JFK, Schiphol, Guarulhos,
  Congonhas…). O app busca lives de "ATC" com o código do aeroporto, sem chave
  de API, e abre dentro do app ou no aplicativo do YouTube.
- **Minhas escutas**: cole o endereço de qualquer stream (Icecast, Shoutcast,
  MP3, AAC, HLS) e ele fica ligado ao aeroporto. Por exemplo, um RTL-SDR com
  `rtl_airband` numa Raspberry Pi publicando no seu Icecast.

Escutar a faixa aeronáutica é liberado no Brasil. Gravar e republicar é outra
conversa: por isso o app toca ao vivo e não grava.

## Compilar

Precisa do Android SDK (API 35) e de Java 17.

```bash
./gradlew assembleDebug      # app/build/outputs/apk/debug/app-debug.apk
./gradlew assembleRelease    # app/build/outputs/apk/release/app-release.apk
```

Sem Android Studio? O workflow `.github/workflows/build-apk.yml` compila a cada
push em `main` ou `claude/**` e deixa o APK em **Actions → último run →
Artifacts**. Uma tag `v*` publica como Release.

Para instalar no celular, libere "instalar apps desconhecidos" para o navegador
ou gerenciador de arquivos.

### Capturas de tela sem emulador

```bash
./gradlew testDebugUnitTest --tests 'br.sintonia.atc.ScreenshotTest'
# PNGs em app/build/screens/
```

Os testes usam Robolectric com dados falsos. Os tiles do mapa não aparecem ali
(precisam de rede e de aparelho); aviões, rótulos, trilha e painéis, sim.

## Antes de publicar na loja

- O APK é assinado com uma **chave de desenvolvimento versionada no repositório**
  (`app/signing/sintonia-dev.keystore`, senha pública `android`). Ela existe para
  que cada versão de teste atualize a anterior sem desinstalar. **Para a Play
  Store, gere a sua com `keytool` e troque o `signingConfig`.**
- O `USER_AGENT` em `Net.kt` aponta para este repositório. O Radio Browser e o
  Planespotters pedem identificação e bloqueiam clientes genéricos.
- Não baixe o intervalo de consulta: as APIs de ADS-B comunitárias pedem no
  máximo uma por segundo, e o app usa uma a cada cinco.

---

## Também neste repositório

[`home-assistant/`](home-assistant/): **Simulador de Presença**, uma integração
para o Home Assistant que acende luzes e toca sons em horários sorteados para a
casa parecer ocupada, com um card para ativar e ver a noite planejada.

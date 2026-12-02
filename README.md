# Sintonia ATC

App Android que mostra os aviões ao redor e **deduz com qual órgão de controle
cada um está falando** naquele instante — solo, torre, aproximação ou centro —
e toca o áudio daquela frequência quando existe uma escuta pública.

Abre e funciona. Sem cadastro, sem chave de API, sem servidor seu.

---

## Por que deduzir, e não ler

O ADS-B transmite posição, altitude, velocidade e razão de subida. **Não
transmite a frequência em uso** — isso não existe no protocolo. Então o app
cruza o que a aeronave manda com o mapa de órgãos do aeroporto mais próximo:

| | Condição | Órgão |
|---|---|---|
| 01 | no solo, abaixo de 30 kt | **Solo** |
| 02 | no solo acima de 30 kt, ou abaixo de 2 500 ft AGL dentro de 8 NM | **Torre** |
| 03 | entre 2 500 e 12 000 ft AGL, dentro de 40 NM | **Aproximação** |
| 04 | acima de 12 000 ft AGL ou fora da TMA | **Centro (ACC)** |

A régua acerta nos extremos e erra na transição, justamente nos segundos do
handoff. Por isso cada resultado carrega a confiança (`HIGH`, `MEDIUM`, `LOW`),
os números que levaram à conclusão, e o próximo órgão provável da cadeia.

Está tudo em [`FacilityResolver.kt`](app/src/main/java/br/sintonia/atc/logic/FacilityResolver.kt).
Os limiares são constantes no topo da classe — mexa à vontade.

## De onde vêm os dados

| Camada | Fonte | Chave? |
|---|---|---|
| Posições | `api.adsb.lol/v2` com `api.airplanes.live/v2` de reserva | não |
| Aeroportos e frequências | `airports.csv` e `airport-frequencies.csv` do OurAirports | não, domínio público |
| Catálogo de áudio | `all.api.radio-browser.info` | não |
| Áudio ao vivo | escutas de voluntários (Icecast/Shoutcast) | não |

Na primeira abertura o app baixa os dois CSVs do OurAirports, descarta tudo que
não for solo, torre ou aproximação, e guarda um cache local. Da segunda vez em
diante resolve frequência **sem rede**. São uns 10 MB uma vez só.

## O que falta, e é trabalho manual

**Setores de ACC.** É a única camada que não existe aberta. O OurAirports só
cataloga frequências de aeroporto; os limites dos setores dos centros
brasileiros estão nas cartas de rota (ENRC) do DECEA, em PDF. Enquanto
[`AccSectors.all`](app/src/main/java/br/sintonia/atc/logic/AccSectors.kt)
estiver vazio, aeronave em rota aparece como "centro, setor não mapeado" — o
app prefere admitir que não sabe a inventar uma frequência. Preencher é digitar
um polígono e uma frequência por setor.

## Áudio: leia antes de publicar

Os streams que o app encontra são de **radioamadores**, não de uma empresa. São
43 escutas aéreas catalogadas no Brasil — Guarulhos torre, Congonhas setor 7,
Brasília, Recife torre e aproximação, Porto Alegre, Curitiba setor 5, Goiânia
24 h. Antes de publicar na loja, **fale com os operadores das estações que você
vai usar.**

O LiveATC está fora: os termos dele, item 3.4, proíbem oferecer o serviço dentro
de outro aplicativo de celular, com ou sem lucro, e o 3.15 exige consultar antes
até de apontar um link direto para o stream.

Se quiser independência total, monte seu próprio receptor: um RTL-SDR com
`rtl_airband` numa Raspberry Pi capta várias frequências ao mesmo tempo e sai
num Icecast seu. Aí a fonte é sua e ninguém desliga.

Escutar a faixa aeronáutica é liberado no Brasil. Gravar e republicar é outra
conversa — por isso o app toca ao vivo e não grava.

## Compilar

Precisa do Android SDK (API 35) e de Java 17.

```bash
./gradlew assembleDebug      # app/build/outputs/apk/debug/app-debug.apk
./gradlew assembleRelease    # assinado com a chave de debug, instalável
```

Sem Android Studio na máquina? Suba o projeto num repositório do GitHub: o
workflow em `.github/workflows/build-apk.yml` compila o APK de graça nos
runners deles e deixa o arquivo pronto para baixar em **Actions → último run →
Artifacts**. Empurre uma tag `v0.1.0` e ele publica como Release.

Para instalar no celular, libere "instalar apps desconhecidos" para o navegador
ou gerenciador de arquivos.

## Antes de publicar de verdade

- `release` está assinado com a **chave de debug** para funcionar sem keystore.
  Gere a sua com `keytool` e troque o `signingConfig`.
- Troque o `USER_AGENT` em `Net.kt` pelo endereço do seu repositório. O Radio
  Browser pede identificação e bloqueia quem manda genérico.
- Não baixe o intervalo de consulta: adsb.lol e airplanes.live pedem no máximo
  uma por segundo, e o app usa cinco.

# Simulador de Presença para Home Assistant

Integração que faz a casa parecer ocupada quando você não está: acende e apaga
as luzes em horários sorteados, com brilhos diferentes, e de vez em quando toca
um som curto numa caixa de som (um plim, o bipe do micro-ondas, um toque de
celular, uma frase falada). Tudo dentro do horário e dos dias que você escolher.

Vem com um card para o painel: um botão grande para ativar e desativar, e a
noite inteira desenhada (qual luz acende, a que horas, por quanto tempo, com
que brilho e quando toca cada som).

<p align="center">
  <img src="docs/card-ativado.png" width="420" alt="Card ativado, com a linha do tempo da noite">
  <img src="docs/card-acoes.png" width="420" alt="Lista de ações da noite">
</p>

## Instalação

1. Copie a pasta `custom_components/simulador_presenca` para dentro de
   `/config/custom_components/` do seu Home Assistant (pelo add-on Samba,
   File editor ou Studio Code Server). Deve ficar assim:
   `/config/custom_components/simulador_presenca/manifest.json`.
2. Reinicie o Home Assistant.
3. Vá em **Configurações → Dispositivos e serviços → Adicionar integração** e
   procure **Simulador de Presença**.

Para os sons funcionarem, o Home Assistant precisa saber o próprio endereço na
rede: **Configurações → Sistema → Rede → URL local** (ex.:
`http://192.168.0.10:8123`). As caixas de som baixam o áudio por esse endereço.

Testado no Home Assistant 2026.2; deve funcionar a partir do 2025.2.

## Configuração

São 5 telas, e na última você vê como a noite vai ficar antes de salvar:

1. **Luzes**: lâmpadas, grupos de luz e tomadas inteligentes.
2. **Horário**: começo em hora fixa ou no pôr do sol (com minutos a mais ou a
   menos), hora de terminar e dias da semana. Pode virar a noite
   (19:00 → 01:00).
3. **Comportamento**: brilho mínimo e máximo, por quanto tempo cada luz fica
   acesa, o intervalo entre uma luz e a próxima, quantas acesas ao mesmo tempo,
   transição suave e se deve apagar tudo o que acendeu no fim.
4. **Sons (opcional)**: caixas de som, sons que vêm junto, seus próprios sons,
   frases faladas, volume e quantos sons por noite.
5. **Prévia**: uma noite sorteada com essas regras, com linha do tempo e
   tabela (hora, luz, por quanto tempo e brilho). Dá para sortear outro exemplo
   ou voltar e ajustar.

<p align="center">
  <img src="docs/config-previa.png" width="520" alt="Prévia na tela de configuração">
</p>

Depois de criado, o botão de engrenagem da integração abre um menu para mudar
só uma parte (luzes, horário, brilho e tempos, sons), ver a prévia de novo e
salvar.

## O card

O card é carregado sozinho pela integração. No painel, clique em
**Adicionar card** e procure **Simulador de Presença**, ou use YAML:

```yaml
type: custom:simulador-presenca-card
entity: switch.simulador_de_presenca
# opcionais:
title: Casa da praia
show_timeline: true   # linha do tempo da noite
show_lights: true     # estado atual de cada luz
show_list: true       # lista de todas as ações
```

O que ele mostra:

- **Botão grande**: ativa e desativa. Laranja quando está ativado.
- **Situação**: desativado, aguardando o horário (com a hora de começar) ou
  simulando agora (com a hora de terminar).
- **Próxima ação**: "20:14 · Sala acende com 70% por 25 min · em 12 min" e a
  última coisa que ele fez.
- **Linha do tempo**: uma faixa por luz. Cada barra é uma vez que a luz acende;
  quanto mais forte a cor, maior o brilho. As notas roxas são os sons. A linha
  azul marca "agora".
- **Luzes agora**: estado real de cada luz e quais foram acesas pelo simulador.
- **Lista de ações**: cada ação com horário, brilho e situação (agendado,
  acesa agora, feito, pulado e por quê).
- **Sortear outro plano** e **Testar som**.

Com o simulador desativado, o card mostra a prévia da próxima noite: é
exatamente o plano que vai rodar se você ativar antes do horário começar.

## Entidades

| Entidade | Para quê |
|:--|:--|
| `switch.simulador_de_presenca` | Liga e desliga. Os atributos trazem o plano da noite. |
| `sensor.simulador_de_presenca_situacao` | `off`, `waiting`, `running` ou `no_days`. |
| `sensor.simulador_de_presenca_proxima_acao` | Horário da próxima ação, com a descrição em `descricao`. |
| `sensor.simulador_de_presenca_ultima_acao` | O que ele fez por último. |
| `binary_sensor.simulador_de_presenca_simulando_agora` | Ligado só dentro do horário, com o simulador ativado. |
| `button.simulador_de_presenca_sortear_novo_plano` | Sorteia de novo o resto da noite. |
| `button.simulador_de_presenca_testar_som` | Toca um som agora em todas as caixas escolhidas. |

Serviços: `simulador_presenca.regenerate_plan` e `simulador_presenca.test_sound`.

## Como ele decide

- Cada noite é sorteada de novo, sempre dentro das regras. As luzes menos
  usadas na noite têm mais chance de ser a próxima.
- A primeira luz acende poucos minutos depois do começo. Se você ativar no meio
  do horário, alguma luz acende em até uns 4 minutos.
- Uma luz que **já estava acesa** (alguém da família, outra automação) é
  deixada em paz: o simulador não acende de novo nem apaga depois.
- Se alguém **apagar no interruptor** uma luz que o simulador acendeu, ele
  entende e não mexe mais nela.
- Tomadas e lâmpadas sem dimmer só ligam e desligam (sem brilho).
- Sons: no máximo um a cada 12 minutos, numa caixa sorteada. O volume volta ao
  que era depois do som.
- Se o Home Assistant reiniciar no meio da noite, ele continua o mesmo plano e
  lembra quais luzes ele acendeu.

## Sons

Os sons embutidos foram sintetizados para esta integração (sem direitos de
terceiros): plim de notificação, bipe do micro-ondas, toque de celular,
campainha ding-dong e timer de cozinha.

Em **Seus sons** dá para colocar, um por linha:

- uma URL: `https://exemplo.com/tosse.mp3`
- um arquivo da pasta `www`: `/local/sons/cachorro.mp3`
- algo da Mídia do HA: `media-source://media_source/local/radio.mp3`
- uma rádio online, junto com **Parar o som depois de** (ex.: 900 s =
  15 minutos de rádio, ótimo para parecer gente em casa).

**Frases faladas** usam um serviço de voz (`tts.google_translate_...`,
`tts.home_assistant_cloud`, Piper...). Exemplos: "Já vou!", "Alguém viu o
carregador?", "Vou tomar banho".

## Automações úteis

Ativar quando todo mundo sair e desativar quando alguém chegar:

```yaml
automation:
  - alias: Simulador liga quando a casa fica vazia
    triggers:
      - trigger: state
        entity_id: zone.home
        to: "0"
        for: "00:15:00"
    actions:
      - action: switch.turn_on
        target:
          entity_id: switch.simulador_de_presenca

  - alias: Simulador desliga quando alguém chega
    triggers:
      - trigger: numeric_state
        entity_id: zone.home
        above: 0
    actions:
      - action: switch.turn_off
        target:
          entity_id: switch.simulador_de_presenca
```

## Desenvolvimento

```bash
pip install pytest-homeassistant-custom-component
pytest            # 20 testes, incluindo uma noite inteira minuto a minuto
python tools/gerar_sons.py   # gera de novo os mp3 (precisa de numpy e ffmpeg)
```

Estrutura:

```
custom_components/simulador_presenca/
  planner.py      sorteio da noite (sem depender do HA)
  simulator.py    executa o plano: acende, apaga, toca, salva o estado
  config_flow.py  telas de configuração e de opções
  preview.py      a prévia em texto mostrada na configuração
  frontend/       o card
  sounds/         os sons embutidos
```

# Smart Screensaver para Home Assistant

Descanso de tela totalmente personalizável para tablets de parede, com **editor visual próprio** (fora do Lovelace), regras de ativação por tablet e comunicação nos dois sentidos com o Home Assistant.

![Editor visual](docs/editor.jpg)

- **Editor visual de arrastar e soltar**: relógio, clima, câmeras, fotos, imagens, textos com templates, sensores, "tocando agora", agenda, formas e páginas web. Mova, redimensione, alinhe, trave, desfaça/refaça e veja a prévia ao vivo com os dados reais da casa.
- **Vários tablets**, cada um com sua tela, horários, regras e comportamento.
- **Ativação** por inatividade, movimento/presença (qualquer entidade), gesto de toque no painel, horário e comandos do Home Assistant (serviços, botões, automações).
- **Retorno instantâneo**: o descanso é uma camada sobre o painel, que continua carregado. O toque que encerra o descanso não é repassado ao painel, então nada é ligado por engano.
- **Transições suaves** (esmaecer, subir, descer, zoom, desfoque), escurecimento noturno, proteção contra marcas na tela e Wake Lock.
- **Armazenamento próprio** (`.storage/smart_screensaver.data` e `smart_screensaver/media/`), sem tocar no núcleo do Home Assistant nem nas configurações do Lovelace.
- **Browser Mod opcional**: se estiver instalado, o ID do navegador é reaproveitado e as entidades de tela dele aparecem como sugestão. Sem ele, tudo funciona do mesmo jeito.

Testado no Home Assistant 2026.2 e 2026.12. Versão mínima declarada: 2024.12.

## Instalação

### Pelo HACS (recomendado)

1. HACS → menu ⋮ → **Repositórios personalizados**.
2. Adicione `https://github.com/douglaslopes24/smart-screensaver` com a categoria **Integração**.
3. Procure **Smart Screensaver**, instale e **reinicie** o Home Assistant.
4. **Configurações → Dispositivos e serviços → Adicionar integração → Smart Screensaver**.

### Manual

Copie a pasta `custom_components/smart_screensaver` para `config/custom_components/` e reinicie o Home Assistant. Depois adicione a integração como no passo 4.

> Os arquivos JavaScript já vão compilados em `custom_components/smart_screensaver/frontend/`. Não é preciso Node.js para instalar.

## Primeiros passos

1. Abra **Descanso de tela** na barra lateral (só administradores veem o editor).
2. Abra o Home Assistant **no tablet** uma vez, com o usuário que ele usa normalmente.
3. Na aba **Tablets**, o navegador do tablet aparece em "Navegadores detectados": clique em **Registrar**.
4. Escolha a tela, o tempo de inatividade e as demais regras. Use **Ativar agora** e **Identificar** para testar.
5. Na aba **Telas**, edite a tela ou crie outras a partir dos modelos (relógio e clima, porta-retratos, câmeras, noturno).

![Configuração de um tablet](docs/tablets.jpg)

No editor de telas:

- Relógio, clima e sensores novos vêm com **Ajustar ao tamanho da caixa** ligado (seção Texto): o conteúdo, ícones incluídos, cresce e diminui junto com a caixa, por qualquer alça. Desligue para controlar o tamanho pela fonte. Nos elementos criados antes da versão 1.0.3, ligue a opção para ter esse comportamento (eles mantêm o visual até lá). No texto livre a opção começa desligada.
- **Cantos** de relógio, texto, clima, sensor, "tocando agora" e agenda aumentam ou diminuem o elemento inteiro, mantendo a proporção.
- **Laterais** mudam só a largura ou a altura da caixa.
- Nos outros elementos (fotos, câmera, imagem, forma, página web), **Shift** mantém a proporção ao puxar um canto.
- **Alt** ignora as guias e a grade; as setas movem o elemento selecionado.

Estilos disponíveis:

| Elemento | Opções |
| --- | --- |
| Relógio | Digital, flip (cartões), LED de 7 segmentos, por extenso ("três e quinze"), anéis, analógico (clássico, minimalista, números, algarismos romanos, pontos) e somente data. 24 h, 12 h com ou sem AM/PM, zero à esquerda, dois-pontos piscando, data acima ou abaixo e 11 formatos de data. |
| Clima | Ícones ilustrados e animados (sol girando, chuva caindo, raios), ilustrados parados, linhas coloridas ou na cor do texto. Ícone ao lado ou em cima, máxima e mínima de hoje, sensação térmica, umidade, vento com direção, chance de chuva, pressão, índice UV e visibilidade, previsão diária, por hora ou dia e noite. |
| Sensor / entidade | Em linha, em coluna, só o ícone, medidor ou barra. Qualquer ícone do Material Design Icons (`mdi:...`), com um seletor de cerca de 160 sugestões e busca em português; vazio usa o ícone do Home Assistant, que muda com o estado (porta aberta ou fechada). Cor quando ligado/aberto/em casa e cores acima ou abaixo de um valor. |
| Câmera | Imagem atualizada, MJPEG ou ao vivo (HLS/WebRTC pelo player do Home Assistant; se ele não mostrar imagem em alguns segundos, cai para MJPEG sozinho). |

Cada tablet registrado vira um **dispositivo** no Home Assistant com:

| Entidade | Para quê |
| --- | --- |
| `binary_sensor.<tablet>_descanso_de_tela` | Ligado enquanto o descanso está na tela (atributos: motivo, tela, janela de horário) |
| `binary_sensor.<tablet>_conectado` | Se o navegador está aberto |
| `switch.<tablet>_descanso_de_tela_automatico` | Liga/desliga o descanso automático |
| `select.<tablet>_tela_do_descanso` | Escolhe a tela |
| `number.<tablet>_tempo_de_inatividade` | Segundos sem toque até ativar |
| `button.<tablet>_ativar_descanso` / `_sair_do_descanso` | Comandos imediatos |

## Regras de ativação

![Descanso de tela no tablet](docs/tablet.jpg)

| Regra | Onde configurar | Exemplo |
| --- | --- | --- |
| Inatividade | Tablets → Ativação | 2 minutos sem toque |
| Gesto de toque | Tablets → Ativação | segurar 1,5 s no canto superior direito |
| Horário | Tablets → Horários | 22:00–06:30 "manter em descanso" com tela noturna e 40% de escurecimento |
| Movimento/entidades | Tablets → Movimento e entidades | ativar quando `binary_sensor.presenca_sala` = `off` por 300 s; acordar quando a campainha = `on`; impedir enquanto `media_player.tv` = `playing` |
| Comandos | Automações, scripts, botões | `smart_screensaver.activate` |

Modos de janela de horário (prioridade: bloquear > manter > permitir):

- **Permitir**: o descanso por inatividade só acontece dentro destas janelas. Sem nenhuma, vale o dia todo.
- **Manter em descanso**: entra no descanso ao começar e volta para ele após o tempo de inatividade da janela.
- **Bloquear**: mantém o painel visível; encerra um descanso em andamento.

As condições de "acordar" também religam a tela física, se você configurou uma entidade de tela.

## Serviços

| Serviço | Campos |
| --- | --- |
| `smart_screensaver.activate` | `layout` (nome ou id), `duration` (s) |
| `smart_screensaver.deactivate` | — |
| `smart_screensaver.toggle` | — |
| `smart_screensaver.set_layout` | `layout` |
| `smart_screensaver.show_message` | `message`, `title`, `duration` |
| `smart_screensaver.reload_browser` | — |

Sem alvo, o serviço vale para **todos** os tablets registrados. O alvo pode ser o dispositivo do tablet ou qualquer entidade dele.

Eventos disparados: `smart_screensaver_activated` e `smart_screensaver_deactivated` (com `device_id`, `ha_device_id`, `name` e `reason`).

```yaml
automation:
  - alias: "Descanso quando a sala fica vazia"
    triggers:
      - trigger: state
        entity_id: binary_sensor.presenca_sala
        to: "off"
        for: "00:05:00"
    actions:
      - action: smart_screensaver.activate
        target:
          entity_id: switch.tablet_da_sala_descanso_de_tela_automatico

  - alias: "Campainha mostra a câmera do portão"
    triggers:
      - trigger: state
        entity_id: binary_sensor.campainha
        to: "on"
    actions:
      - action: smart_screensaver.activate
        data:
          layout: "Câmeras"
          duration: 60

  - alias: "Apagar a tela do tablet de madrugada"
    triggers:
      - trigger: state
        entity_id: binary_sensor.tablet_da_sala_descanso_de_tela
        to: "on"
        for: "00:30:00"
    conditions:
      - condition: time
        after: "23:00:00"
        before: "06:00:00"
    actions:
      - action: light.turn_off
        target:
          entity_id: light.tablet_da_sala_screen
```

## Tela física (opcional)

Em **Tablets → Tela física**, informe uma entidade `light`, `switch` ou `input_boolean` que liga/desliga a tela (Browser Mod: `light.<navegador>_screen`; Fully Kiosk Browser: `switch.<tablet>_screen`). O Smart Screensaver desliga a tela depois de X minutos em descanso e a religa ao sair, se você quiser.

## Endereços úteis

| Parâmetro | Efeito |
| --- | --- |
| `?ssv=off` | Desliga o descanso nesta aba (ex.: no computador). `?ssv=on` religa. |
| `?ssv_device=cozinha` | Fixa o ID deste navegador (útil em kiosks que apagam os dados do navegador). |

Páginas que nunca ativam o descanso: `/config`, `/developer-tools`, `/hassio` e o próprio editor (ajustável em Configurações e por tablet).

## Como funciona

```
custom_components/smart_screensaver/
├── __init__.py        configuração, painel, arquivos estáticos e serviços
├── store.py           armazenamento próprio (telas, tablets, mídia, opções)
├── rules.py           motor de regras (funções puras, testadas)
├── manager.py         tablets conectados, observação de entidades, tela física
├── websocket.py       API usada pelo editor e pelos tablets
├── media.py           envio e entrega protegida de imagens e vídeos
├── services.py        serviços do Home Assistant
├── binary_sensor.py, switch.py, select.py, number.py, button.py
└── frontend/          JavaScript compilado (runtime e editor)
frontend/              código-fonte do editor e do runtime (Lit)
tests/                 testes da integração (pytest)
```

- O **runtime** é um módulo JavaScript que a integração injeta em todas as páginas do Home Assistant (`add_extra_js_url`). Ele identifica o navegador, conversa com a integração pelo WebSocket do próprio Home Assistant e desenha o descanso numa camada por cima do painel, montada dentro do elemento principal do Home Assistant para que componentes dele (câmera ao vivo, ícones) funcionem também no tablet.
- O **editor** é um painel próprio (`panel_custom`), só para administradores, que usa o mesmo renderizador do tablet: o que você vê no editor é o que aparece no tablet.
- **Segurança**: todos os comandos de edição exigem administrador; dados vindos do editor são validados (tamanho, profundidade, tipos); arquivos enviados são verificados pelo conteúdo (não pela extensão), SVG/HTML são recusados, e a mídia só é entregue com login ou caminho assinado, com `nosniff` e `sandbox`.

## Remoção

Excluir a integração em **Dispositivos e serviços** apaga também as telas, os tablets e a pasta `config/smart_screensaver/media`. Depois remova pelo HACS (ou apague a pasta `custom_components/smart_screensaver`).

## Desenvolvimento

```bash
# integração
python script/install_test_deps.py   # inclui o frontend do Home Assistant
pytest tests
ruff check custom_components tests

# editor e runtime
cd frontend
npm ci
npm test
npm run build      # gera custom_components/smart_screensaver/frontend/*.js
npm run watch      # recompila a cada alteração
```

Os textos da interface são escritos em português e traduzidos em `frontend/src/shared/i18n-en.js` (inglês). O idioma segue o perfil do usuário no Home Assistant.

## Licença

MIT

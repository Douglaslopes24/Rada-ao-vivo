// Aba "Configurações": opções globais e ajuda rápida.
import { LitElement, css, html, nothing } from "lit";
import { errorMessage } from "../shared/hass.js";
import { t } from "../shared/i18n.js";
import { icon } from "../shared/icons.js";
import { define } from "../shared/util.js";
import { api, notify } from "./api.js";
import { editorStyles } from "./styles.js";

const AUTOMATION_EXAMPLE = `# Ativa o descanso do tablet da sala quando a sala fica vazia
automation:
  - alias: "Descanso quando ninguém está na sala"
    triggers:
      - trigger: state
        entity_id: binary_sensor.presenca_sala
        to: "off"
        for: "00:05:00"
    actions:
      - action: smart_screensaver.activate
        target:
          device_id: <id do dispositivo "Tablet da sala">

  # Volta ao painel quando a campainha toca
  - alias: "Campainha acorda os tablets"
    triggers:
      - trigger: state
        entity_id: binary_sensor.campainha
        to: "on"
    actions:
      - action: smart_screensaver.deactivate   # sem alvo = todos os tablets

  # Mostra um aviso sobre o descanso de tela
  - alias: "Aviso de lixo"
    triggers:
      - trigger: time
        at: "19:00:00"
    conditions:
      - condition: time
        weekday: [tue, thu]
    actions:
      - action: smart_screensaver.show_message
        data:
          title: "Lembrete"
          message: "Colocar o lixo para fora"
          duration: 600`;

class SsvSettings extends LitElement {
  static properties = {
    hass: { attribute: false },
    data: { attribute: false },
    _paths: { state: true },
  };

  static styles = [
    editorStyles,
    css`
      :host {
        display: block;
        height: 100%;
        overflow: auto;
        padding: 20px;
      }
      .cards {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
        gap: 16px;
        max-width: 1300px;
      }
      pre {
        background: rgba(127, 127, 127, 0.12);
        border-radius: 8px;
        padding: 10px 12px;
        overflow: auto;
        font-size: 12px;
        line-height: 1.5;
        margin: 8px 0;
      }
      code {
        background: rgba(127, 127, 127, 0.15);
        border-radius: 4px;
        padding: 1px 5px;
        font-size: 12px;
      }
      ul {
        padding-left: 18px;
        margin: 6px 0;
        line-height: 1.6;
      }
      dl {
        display: grid;
        grid-template-columns: auto 1fr;
        gap: 6px 14px;
        margin: 0;
      }
      dt {
        color: var(--ssv-muted);
      }
      dd {
        margin: 0;
        word-break: break-all;
      }
    `,
  ];

  get settings() {
    return this.data?.settings || {};
  }

  async _update(changes) {
    try {
      await api.updateSettings(this.hass, changes);
      notify(this, t("Configurações salvas"));
    } catch (err) {
      notify(this, `${t("Não foi possível salvar")}: ${errorMessage(err)}`);
    }
  }

  _thisDevice() {
    try {
      return window.__smartScreensaver?.deviceId || localStorage.getItem("smart_screensaver_device_id") || "";
    } catch {
      return "";
    }
  }

  render() {
    const settings = this.settings;
    const layouts = Object.values(this.data?.layouts || {});
    const devices = Object.values(this.data?.devices || {});
    const thisId = this._thisDevice();
    const runtimeLoaded = Boolean(window.__smartScreensaver);
    const paths = this._paths ?? (settings.excluded_paths || []).join("\n");
    return html`<div class="cards">
      <div class="card">
        <h3>${t("Geral")}</h3>
        <label class="switch">
          <span>
            ${t("Registrar automaticamente novos navegadores")}
            <div class="help">${t("Desligado (recomendado): só os tablets que você registrar entram em descanso. Ligado: qualquer navegador que abrir o Home Assistant vira um tablet.")}</div>
          </span>
          <input type="checkbox" .checked=${settings.auto_register} @change=${(e) => this._update({ auto_register: e.target.checked })} />
        </label>
        <label class="field">
          <span class="label">${t("Tela padrão (para tablets sem tela escolhida)")}</span>
          <select @change=${(e) => this._update({ default_layout_id: e.target.value })}>
            ${layouts.map((l) => html`<option value=${l.id} ?selected=${settings.default_layout_id === l.id}>${l.name}</option>`)}
          </select>
        </label>
        <label class="field">
          <span class="label">${t("Nunca ativar nestas páginas (todos os tablets, uma por linha)")}</span>
          <textarea
            rows="4"
            .value=${paths}
            @input=${(e) => (this._paths = e.target.value)}
            @change=${async (e) => {
              const list = e.target.value
                .split("\n")
                .map((s) => s.trim())
                .filter((s) => s.startsWith("/"));
              await this._update({ excluded_paths: list });
              this._paths = undefined;
            }}
          ></textarea>
          <span class="help">${t("Prefixos de endereço. O próprio editor nunca ativa o descanso.")}</span>
        </label>
      </div>

      <div class="card">
        <h3>${t("Status")}</h3>
        <dl>
          <dt>${t("Versão")}</dt>
          <dd>${this.data?.version || "—"}</dd>
          <dt>${t("Tablets registrados")}</dt>
          <dd>${devices.filter((d) => d.registered).length}</dd>
          <dt>${t("Conectados agora")}</dt>
          <dd>${Object.values(this.data?.runtime || {}).filter((r) => r.connected).length}</dd>
          <dt>${t("Telas")}</dt>
          <dd>${layouts.length}</dd>
          <dt>Browser Mod</dt>
          <dd>
            ${this.data?.browser_mod
              ? html`<span class="badge ok">${t("detectado (opcional)")}</span>`
              : html`<span class="badge">${t("não instalado — não é necessário")}</span>`}
          </dd>
          <dt>${t("Este navegador")}</dt>
          <dd>
            ${thisId ? html`<code>${thisId}</code>` : "—"}
            ${runtimeLoaded ? nothing : html`<div class="help" style="color:var(--ssv-danger)">${t("O módulo do tablet não carregou nesta página. Recarregue com Ctrl+F5 (cache).")}</div>`}
          </dd>
        </dl>
      </div>

      <div class="card">
        <h3>${icon("help", 18)} ${t("Como funciona")}</h3>
        <ul>
          <li>${t("Abra o Home Assistant no tablet uma vez e registre-o na aba Tablets.")}</li>
          <li>${t("Crie telas na aba Telas e escolha qual cada tablet mostra, inclusive por horário.")}</li>
          <li>${t("O descanso cobre o painel sem fechá-lo: o toque devolve o painel na hora, sem recarregar.")}</li>
          <li>${t("O toque que encerra o descanso não é repassado ao painel (não liga nada por engano).")}</li>
          <li>${t("Cada tablet ganha um dispositivo no Home Assistant com sensor, interruptor, seleção de tela e botões.")}</li>
        </ul>
      </div>

      <div class="card">
        <h3>${t("Endereços úteis")}</h3>
        <ul>
          <li><code>?ssv=off</code> — ${t("desliga o descanso nesta aba do navegador (ex.: no computador)")}</li>
          <li><code>?ssv=on</code> — ${t("liga de novo")}</li>
          <li><code>?ssv_device=cozinha</code> — ${t("fixa o ID deste navegador (útil em kiosks que apagam os dados)")}</li>
        </ul>
        <p class="help">${t("Com o Browser Mod instalado, o ID dele é adotado automaticamente quando o navegador ainda não tem um.")}</p>
      </div>

      <div class="card" style="grid-column: 1 / -1">
        <h3>${t("Automações")}</h3>
        <p class="help">
          ${t("Serviços: smart_screensaver.activate, deactivate, toggle, show_message, set_layout e reload_browser. Eventos: smart_screensaver_activated e smart_screensaver_deactivated.")}
        </p>
        <pre>${AUTOMATION_EXAMPLE}</pre>
      </div>
    </div>`;
  }
}

define("ssv-settings", SsvSettings);

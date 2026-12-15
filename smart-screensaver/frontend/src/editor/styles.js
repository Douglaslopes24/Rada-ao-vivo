// Estilos compartilhados do editor (seguem o tema do Home Assistant).
import { css } from "lit";

export const editorStyles = css`
  :host {
    --ssv-bg: var(--primary-background-color, #111318);
    --ssv-card: var(--card-background-color, #1c1f26);
    --ssv-text: var(--primary-text-color, #e8eaed);
    --ssv-muted: var(--secondary-text-color, #9aa0a6);
    --ssv-border: var(--divider-color, rgba(255, 255, 255, 0.12));
    --ssv-accent: var(--primary-color, #03a9f4);
    --ssv-danger: var(--error-color, #ef5350);
    --ssv-ok: var(--success-color, #43a047);
    --ssv-radius: 10px;
    color: var(--ssv-text);
    font-family: var(--paper-font-body1_-_font-family, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif);
    font-size: 14px;
  }
  * {
    box-sizing: border-box;
  }
  button {
    font: inherit;
    color: inherit;
  }
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 34px;
    padding: 0 12px;
    border-radius: 8px;
    border: 1px solid var(--ssv-border);
    background: transparent;
    cursor: pointer;
    white-space: nowrap;
    transition: background 0.15s, border-color 0.15s;
  }
  .btn:hover:not(:disabled) {
    background: rgba(127, 127, 127, 0.14);
  }
  .btn:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .btn.primary {
    background: var(--ssv-accent);
    border-color: var(--ssv-accent);
    color: var(--text-primary-color, #fff);
  }
  .btn.primary:hover:not(:disabled) {
    filter: brightness(1.1);
    background: var(--ssv-accent);
  }
  .btn.danger {
    color: var(--ssv-danger);
    border-color: color-mix(in srgb, var(--ssv-danger) 50%, transparent);
  }
  .btn.icon-only {
    width: 34px;
    padding: 0;
  }
  .btn.small {
    height: 28px;
    padding: 0 8px;
    font-size: 13px;
  }
  .btn.small.icon-only {
    width: 28px;
  }
  .btn.active {
    background: color-mix(in srgb, var(--ssv-accent) 22%, transparent);
    border-color: var(--ssv-accent);
  }
  input,
  select,
  textarea {
    font: inherit;
    color: var(--ssv-text);
    background: var(--input-fill-color, rgba(127, 127, 127, 0.1));
    border: 1px solid var(--ssv-border);
    border-radius: 8px;
    padding: 7px 9px;
    width: 100%;
    min-width: 0;
    outline: none;
  }
  input:focus,
  select:focus,
  textarea:focus {
    border-color: var(--ssv-accent);
  }
  select option {
    background: var(--ssv-card);
    color: var(--ssv-text);
  }
  textarea {
    resize: vertical;
    min-height: 72px;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 13px;
  }
  label.field {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin-bottom: 10px;
  }
  .field > span.label,
  .label {
    font-size: 12px;
    color: var(--ssv-muted);
  }
  .help {
    font-size: 12px;
    color: var(--ssv-muted);
    line-height: 1.4;
  }
  .row {
    display: flex;
    gap: 8px;
    align-items: center;
  }
  .grow {
    flex: 1;
    min-width: 0;
  }
  .grid2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }
  .card {
    background: var(--ssv-card);
    border: 1px solid var(--ssv-border);
    border-radius: var(--ssv-radius);
    padding: 16px;
  }
  .switch {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 10px;
    cursor: pointer;
  }
  .switch input {
    appearance: none;
    width: 38px;
    height: 22px;
    padding: 0;
    border-radius: 999px;
    background: rgba(127, 127, 127, 0.35);
    border: none;
    position: relative;
    flex: none;
    cursor: pointer;
    transition: background 0.2s;
  }
  .switch input::after {
    content: "";
    position: absolute;
    top: 3px;
    left: 3px;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: #fff;
    transition: transform 0.2s;
  }
  .switch input:checked {
    background: var(--ssv-accent);
  }
  .switch input:checked::after {
    transform: translateX(16px);
  }
  .segmented {
    display: flex;
    border: 1px solid var(--ssv-border);
    border-radius: 8px;
    overflow: hidden;
  }
  .segmented button {
    flex: 1;
    border: none;
    background: transparent;
    padding: 6px 4px;
    cursor: pointer;
    font-size: 12px;
  }
  .segmented button + button {
    border-left: 1px solid var(--ssv-border);
  }
  .segmented button.on {
    background: color-mix(in srgb, var(--ssv-accent) 25%, transparent);
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .chips button {
    border: 1px solid var(--ssv-border);
    border-radius: 999px;
    background: transparent;
    padding: 4px 10px;
    cursor: pointer;
    font-size: 12px;
  }
  .chips button.on {
    border-color: var(--ssv-accent);
    background: color-mix(in srgb, var(--ssv-accent) 25%, transparent);
  }
  details.section {
    border-top: 1px solid var(--ssv-border);
    padding: 10px 0 4px;
  }
  details.section > summary {
    cursor: pointer;
    font-weight: 600;
    list-style: none;
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 10px;
    user-select: none;
  }
  details.section > summary::-webkit-details-marker {
    display: none;
  }
  details.section > summary::before {
    content: "▸";
    color: var(--ssv-muted);
    transition: transform 0.15s;
  }
  details.section[open] > summary::before {
    transform: rotate(90deg);
  }
  .badge {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 11px;
    padding: 2px 8px;
    border-radius: 999px;
    background: rgba(127, 127, 127, 0.18);
    color: var(--ssv-muted);
    white-space: nowrap;
  }
  .badge.ok {
    background: color-mix(in srgb, var(--ssv-ok) 20%, transparent);
    color: var(--ssv-ok);
  }
  .badge.accent {
    background: color-mix(in srgb, var(--ssv-accent) 20%, transparent);
    color: var(--ssv-accent);
  }
  .badge.warn {
    background: rgba(255, 167, 38, 0.18);
    color: #ffa726;
  }
  .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--ssv-muted);
    flex: none;
  }
  .dot.on {
    background: var(--ssv-ok);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--ssv-ok) 25%, transparent);
  }
  .muted {
    color: var(--ssv-muted);
  }
  .empty-state {
    padding: 40px 20px;
    text-align: center;
    color: var(--ssv-muted);
  }
  h2 {
    font-size: 18px;
    margin: 0 0 12px;
    font-weight: 600;
  }
  h3 {
    font-size: 15px;
    margin: 0 0 10px;
    font-weight: 600;
  }
  .scroll {
    overflow: auto;
  }
`;

// Pilha de desfazer/refazer baseada em instantâneos.
import { clone, deepEqual } from "../shared/util.js";

export class History {
  constructor(limit = 100) {
    this.limit = limit;
    this.reset(null);
  }

  reset(state) {
    this._past = [];
    this._future = [];
    this._present = state === null ? null : clone(state);
  }

  get present() {
    return this._present;
  }

  /** Registra um novo estado (ignora se nada mudou). */
  push(state) {
    if (deepEqual(state, this._present)) return false;
    if (this._present !== null) this._past.push(this._present);
    if (this._past.length > this.limit) this._past.shift();
    this._present = clone(state);
    this._future = [];
    return true;
  }

  /** Troca o estado atual sem criar um passo (ex.: versão validada pelo servidor). */
  replacePresent(state) {
    this._present = clone(state);
  }

  get canUndo() {
    return this._past.length > 0;
  }

  get canRedo() {
    return this._future.length > 0;
  }

  undo() {
    if (!this.canUndo) return null;
    this._future.push(this._present);
    this._present = this._past.pop();
    return clone(this._present);
  }

  redo() {
    if (!this.canRedo) return null;
    this._past.push(this._present);
    this._present = this._future.pop();
    return clone(this._present);
  }
}

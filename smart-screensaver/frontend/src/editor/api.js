// Chamadas WebSocket do editor.
const call = (hass, type, data = {}) => hass.callWS({ type: `smart_screensaver/${type}`, ...data });

export const api = {
  subscribe: (hass, callback) =>
    hass.connection.subscribeMessage(callback, { type: "smart_screensaver/editor/subscribe" }),
  saveLayout: (hass, layout) => call(hass, "layout/save", { layout }),
  createLayout: (hass, name, copyFrom) =>
    call(hass, "layout/create", copyFrom ? { name, copy_from: copyFrom } : { name }),
  deleteLayout: (hass, layoutId) => call(hass, "layout/delete", { layout_id: layoutId }),
  updateDevice: (hass, deviceId, changes) => call(hass, "device/update", { device_id: deviceId, changes }),
  deleteDevice: (hass, deviceId) => call(hass, "device/delete", { device_id: deviceId }),
  command: (hass, deviceId, command, extra = {}) =>
    call(hass, "device/command", { device_id: deviceId, command, ...extra }),
  preview: (hass, deviceId, layout, duration) =>
    call(hass, "device/preview", { device_id: deviceId, layout, duration }),
  updateSettings: (hass, settings) => call(hass, "settings/update", { settings }),
  renameMedia: (hass, mediaId, name) => call(hass, "media/rename", { media_id: mediaId, name }),
  deleteMedia: (hass, mediaId) => call(hass, "media/delete", { media_id: mediaId }),
  browserModEntities: (hass, browserId) => call(hass, "browser_mod/entities", { browser_id: browserId }),
};

/** Mostra um aviso rápido no Home Assistant (ou no console). */
export function notify(el, message) {
  el.dispatchEvent(
    new CustomEvent("hass-notification", { detail: { message }, bubbles: true, composed: true }),
  );
}

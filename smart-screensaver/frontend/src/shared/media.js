// Resolução de endereços de mídia.
//   "media:<id>"         -> arquivo da biblioteca (caminho assinado)
//   "media-source://..." -> item do Media Source do Home Assistant (assinado)
//   "/local/..." "https://..." -> usado como está
const cache = new Map();
const SIGN_SECONDS = 7 * 24 * 3600;
const RENEW_BEFORE = 6 * 3600 * 1000;

export const mediaRef = (id) => `media:${id}`;
export const isMediaRef = (ref) => typeof ref === "string" && ref.startsWith("media:");
export const mediaIdFromRef = (ref) => (isMediaRef(ref) ? ref.slice(6) : null);

export async function resolveSrc(hass, ref) {
  if (!ref || typeof ref !== "string") return "";
  if (!isMediaRef(ref) && !ref.startsWith("media-source://")) return ref;
  const cached = cache.get(ref);
  if (cached && cached.expires - Date.now() > RENEW_BEFORE) return cached.url;
  if (!hass?.callWS) return "";
  let url = "";
  if (isMediaRef(ref)) {
    const result = await hass.callWS({
      type: "auth/sign_path",
      path: `/api/smart_screensaver/media/${encodeURIComponent(mediaIdFromRef(ref))}`,
      expires: SIGN_SECONDS,
    });
    url = result.path;
  } else {
    const result = await hass.callWS({
      type: "media_source/resolve_media",
      media_content_id: ref,
      expires: SIGN_SECONDS,
    });
    url = result.url;
  }
  cache.set(ref, { url, expires: Date.now() + SIGN_SECONDS * 1000 });
  return url;
}

const folderCache = new Map();

/** Lista as imagens de uma pasta do Media Source (com um nível de subpastas). */
export async function browseFolder(hass, folder, depth = 1) {
  const cached = folderCache.get(folder);
  if (cached && Date.now() - cached.at < 30 * 60 * 1000) return cached.items;
  const result = await hass.callWS({
    type: "media_source/browse_media",
    media_content_id: folder,
  });
  let items = [];
  for (const child of result.children || []) {
    const type = child.media_content_type || "";
    if (child.media_class === "image" || type.startsWith("image/")) {
      items.push(child.media_content_id);
    } else if (child.can_expand && depth > 0) {
      try {
        items = items.concat(await browseFolder(hass, child.media_content_id, depth - 1));
      } catch (_err) {
        /* pasta ilegível: ignora */
      }
    }
  }
  folderCache.set(folder, { items, at: Date.now() });
  return items;
}

/** Converte a configuração de origem (biblioteca, pasta, URLs) em lista de refs. */
export async function expandSources(hass, spec = {}) {
  const source = spec.source || "media";
  if (source === "media") return (spec.media_ids || []).map(mediaRef);
  if (source === "urls") return (spec.urls || []).filter(Boolean);
  if (source === "folder" && spec.folder) {
    try {
      return await browseFolder(hass, spec.folder);
    } catch (err) {
      console.warn("[Smart Screensaver] pasta de mídia indisponível", spec.folder, err);
      return [];
    }
  }
  return [];
}

export function preload(url) {
  return new Promise((resolve) => {
    if (!url) return resolve(false);
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      (img.decode ? img.decode() : Promise.resolve()).then(
        () => resolve(true),
        () => resolve(true),
      );
    };
    img.onerror = () => resolve(false);
    img.src = url;
  });
}

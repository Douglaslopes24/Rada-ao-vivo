// Envio de arquivos para a biblioteca de mídia (com progresso).

export const ACCEPT = "image/jpeg,image/png,image/webp,image/gif,image/avif,video/mp4,video/webm";

export async function uploadFile(hass, file, onProgress = () => {}) {
  const auth = hass.auth;
  if (auth?.expired && auth.refreshAccessToken) await auth.refreshAccessToken();
  const token = auth?.accessToken || auth?.data?.access_token;
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/smart_screensaver/media");
    if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(event.loaded / event.total);
    };
    xhr.onload = () => {
      let body = {};
      try {
        body = JSON.parse(xhr.responseText || "{}");
      } catch (_err) {
        body = {};
      }
      if (xhr.status >= 200 && xhr.status < 300) resolve(body);
      else reject(new Error(body.message || `HTTP ${xhr.status}`));
    };
    xhr.onerror = () => reject(new Error("Falha de rede ao enviar"));
    const form = new FormData();
    form.append("file", file, file.name);
    xhr.send(form);
  });
}

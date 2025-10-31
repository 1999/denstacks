export const onRequest: PagesFunction = async (context) => {
  const url = new URL(context.request.url);
  const path = url.pathname.replace("/proxy-mxpnl", ""); // Strip the /proxy-mxpnl prefix
  const search = url.search;

  let origin = "https://api.mixpanel.com";
  let targetPath = path;

  // Route based on path patterns from https://github.com/mixpanel/tracking-proxy/blob/master/nginx.conf
  if (path === "/lib.min.js") {
    origin = "https://cdn.mxpnl.com";
    targetPath = "/libs/mixpanel-2-latest.min.js";
  } else if (path === "/lib.js") {
    origin = "https://cdn.mxpnl.com";
    targetPath = "/libs/mixpanel-2-latest.js";
  } else if (path === "/decide") {
    origin = "https://decide.mixpanel.com";
    targetPath = "/decide";
  }

  const targetUrl = `${origin}${targetPath}${search}`;

  const originalRequest = context.request;
  const newRequest = new Request(targetUrl, {
    method: originalRequest.method,
    headers: originalRequest.headers,
    body: originalRequest.body,
    redirect: "follow",
  });

  // Headers to forward
  newRequest.headers.set("X-Real-IP", originalRequest.headers.get("CF-Connecting-IP") || "");
  newRequest.headers.set("X-Forwarded-For", originalRequest.headers.get("CF-Connecting-IP") || "");
  newRequest.headers.set("X-Forwarded-Host", url.hostname);

  // Set the correct Host header for the target service
  const targetUrlObj = new URL(targetUrl);
  newRequest.headers.set("Host", targetUrlObj.host);

  return fetch(newRequest);
};

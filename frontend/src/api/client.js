const API_BASE = "http://127.0.0.1:8000";

const TOKEN_KEY = "access_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request(method, path, body) {

  const isLoginPath = path === "/api/auth/login";

  const headers = {};

  let finalBody;
  if (body) {
    if (isLoginPath) {

      const formParams = new URLSearchParams();

      formParams.append("username", body.username);

      formParams.append("password", body.password);

      if (body.remember_me !== undefined) {
        formParams.append("remember_me", body.remember_me);
      }

      finalBody = formParams;
      headers["Content-Type"] = "application/x-www-form-urlencoded";
    } else {
      finalBody = JSON.stringify(body);
      headers["Content-Type"] = "application/json";
    }
  }

  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(API_BASE + path, {
    method,
    headers,
    body: finalBody,
  });

  if (!res.ok) {
    const text = await res.text();
    if (res.status === 401) clearToken();
    throw new Error(`${res.status} ${text}`);
  }

  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    return null;
  }

  return res.json();
}

export const apiGet = (path) => request("GET", path);
export const apiPost = (path, body) => request("POST", path, body);


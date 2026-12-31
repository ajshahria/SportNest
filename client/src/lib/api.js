async function send(path, { method = "GET", json, file } = {}) {
  const options = { method };
  if (json) {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(json);
  } else if (file) {
    options.headers = { "Content-Type": file.type };
    options.body = file;
  }
  try {
    return await fetch(`/api${path}`, options);
  } catch {
    throw new Error("Can't reach SportNest. Check your connection and try again.");
  }
}

/** Trades the login session for a fresh API token cookie. */
export async function renewToken() {
  const response = await send("/jwt", { method: "POST" });
  return response.ok;
}

export const dropToken = () => send("/jwt", { method: "DELETE" });

/** Calls the API and returns its JSON. Throws an Error whose message is fit to show. */
export async function api(path, options) {
  let response = await send(path, options);
  // The token lasts an hour, the login longer: renew once and repeat.
  if (response.status === 401 && (await renewToken())) {
    response = await send(path, options);
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(data?.message ?? "Something went wrong on our side. Try again.");
    error.status = response.status;
    throw error;
  }
  return data;
}

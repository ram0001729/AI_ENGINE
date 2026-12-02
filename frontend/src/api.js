const API_BASE = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.detail ?? `Request failed (${response.status})`);
  }

  if (response.status === 204) return null;
  return response.json();
}

export const api = {
  health: () => request("/health"),
  candidates: {
    list: () => request("/candidate-profiles"),
    create: (payload) =>
      request("/candidate-profiles", { method: "POST", body: JSON.stringify(payload) }),
    update: (id, payload) =>
      request(`/candidate-profiles/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
  },
  resumes: {
    list: (candidateId) => request(`/candidate-profiles/${candidateId}/resumes`),
    create: (candidateId, payload) =>
      request(`/candidate-profiles/${candidateId}/resumes`, {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    activate: (candidateId, resumeId) =>
      request(`/candidate-profiles/${candidateId}/resumes/${resumeId}/activate`, {
        method: "POST",
      }),
  },
};

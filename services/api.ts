export const API_URL = "http://10.157.53.28:3000";

export const jsonHeaders = {
  "Content-Type": "application/json",
};

async function fetchJson(input: RequestInfo, init?: RequestInit) {
  const response = await fetch(input, init);
  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => ({ message: "Request failed" }));
    throw new Error(error.message || "API request failed");
  }
  return response.json();
}

export async function getTasks() {
  return fetchJson(`${API_URL}/tasks`);
}

export async function createTask(title: string) {
  return fetchJson(`${API_URL}/tasks`, {
    method: "POST",
    headers: jsonHeaders,
    body: JSON.stringify({ title }),
  });
}

export async function updateTask(
  id: string,
  updates: { title?: string; completed?: boolean },
) {
  return fetchJson(`${API_URL}/tasks/${id}`, {
    method: "PUT",
    headers: jsonHeaders,
    body: JSON.stringify(updates),
  });
}

export async function deleteTask(id: string) {
  return fetchJson(`${API_URL}/tasks/${id}`, {
    method: "DELETE",
  });
}

export async function getSubjects() {
  return fetchJson(`${API_URL}/subjects`);
}

export async function createSubject(name: string) {
  return fetchJson(`${API_URL}/subjects`, {
    method: "POST",
    headers: jsonHeaders,
    body: JSON.stringify({ name }),
  });
}

export async function updateSubjectAttendance(id: string, attended: boolean) {
  return fetchJson(`${API_URL}/subjects/${id}`, {
    method: "PUT",
    headers: jsonHeaders,
    body: JSON.stringify({ attended }),
  });
}

export async function deleteSubject(id: string) {
  return fetchJson(`${API_URL}/subjects/${id}`, {
    method: "DELETE",
  });
}

export async function getNotes() {
  return fetchJson(`${API_URL}/notes`);
}

export async function createNote(title: string, content: string) {
  return fetchJson(`${API_URL}/notes`, {
    method: "POST",
    headers: jsonHeaders,
    body: JSON.stringify({ title, content }),
  });
}

export async function updateNote(id: string, title: string, content: string) {
  return fetchJson(`${API_URL}/notes/${id}`, {
    method: "PUT",
    headers: jsonHeaders,
    body: JSON.stringify({ title, content }),
  });
}

export async function deleteNote(id: string) {
  return fetchJson(`${API_URL}/notes/${id}`, {
    method: "DELETE",
  });
}

export async function getSchedule() {
  return fetchJson(`${API_URL}/schedule`);
}

export async function createScheduleItem(payload: {
  day: string;
  subject: string;
  startTime: string;
  endTime: string;
  location?: string;
}) {
  return fetchJson(`${API_URL}/schedule`, {
    method: "POST",
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  });
}

export async function updateScheduleItem(
  id: string,
  payload: {
    day: string;
    subject: string;
    startTime: string;
    endTime: string;
    location?: string;
  },
) {
  return fetchJson(`${API_URL}/schedule/${id}`, {
    method: "PUT",
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  });
}

export async function deleteScheduleItem(id: string) {
  return fetchJson(`${API_URL}/schedule/${id}`, {
    method: "DELETE",
  });
}

export async function getStudySessions() {
  return fetchJson(`${API_URL}/study_sessions`);
}

export async function createStudySession(date: string, duration?: number) {
  return fetchJson(`${API_URL}/study_sessions`, {
    method: "POST",
    headers: jsonHeaders,
    body: JSON.stringify({ date, duration }),
  });
}

export async function updateStudySession(
  id: string,
  updates: { date?: string; duration?: number },
) {
  return fetchJson(`${API_URL}/study_sessions/${id}`, {
    method: "PUT",
    headers: jsonHeaders,
    body: JSON.stringify(updates),
  });
}

export async function deleteStudySession(id: string) {
  return fetchJson(`${API_URL}/study_sessions/${id}`, {
    method: "DELETE",
  });
}

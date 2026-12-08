const API_BASE_URL = "http://localhost:5000/api/v1";

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "API request failed");
  }

  return result;
}

export const api = {
  // Dashboard
  getDashboard: () => request("/dashboard/overview"),

  // Projects
  getProjects: () => request("/projects"),
  getProject: (id) => request(`/projects/${id}`),

  createProject: (data) =>
    request("/projects", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateProject: (id, data) =>
    request(`/projects/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  deleteProject: (id) =>
    request(`/projects/${id}`, {
      method: "DELETE",
    }),

  // Test Cases
  getTestCases: () => request("/test-cases"),

  createTestCase: (data) =>
    request("/test-cases", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateTestCase: (id, data) =>
    request(`/test-cases/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  deleteTestCase: (id) =>
    request(`/test-cases/${id}`, {
      method: "DELETE",
    }),

  // Bug Reports
  getBugs: () => request("/bugs"),

  createBug: (data) =>
    request("/bugs", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateBug: (id, data) =>
    request(`/bugs/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  deleteBug: (id) =>
    request(`/bugs/${id}`, {
      method: "DELETE",
    }),
  // Test Executions
  getExecutionHistory: (testCaseId) =>
    request(`/test-cases/${testCaseId}/executions`),

  createExecution: (testCaseId, data) =>
    request(`/test-cases/${testCaseId}/executions`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

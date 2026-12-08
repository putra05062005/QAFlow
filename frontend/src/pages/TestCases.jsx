
import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  ClipboardList,
  RefreshCw,
  FolderKanban,
} from "lucide-react";
import { api } from "../services/api";

const priorities = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

function TestCases() {
  const [testCases, setTestCases] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedPriority, setSelectedPriority] = useState("ALL");
  const [showModal, setShowModal] = useState(false);
  const [editingCase, setEditingCase] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");

  const emptyForm = {
    projectId: "",
    title: "",
    description: "",
    preconditions: "",
    steps: "",
    expectedResult: "",
    priority: "MEDIUM",
  };

  const [form, setForm] = useState(emptyForm);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [caseResponse, projectResponse] = await Promise.all([
        api.getTestCases(),
        api.getProjects(),
      ]);

      setTestCases(
        Array.isArray(caseResponse.data) ? caseResponse.data : []
      );

      setProjects(
        Array.isArray(projectResponse.data) ? projectResponse.data : []
      );
    } catch (err) {
      setError(err.message || "Failed to load test cases.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setEditingCase(null);
    setForm({
      ...emptyForm,
      projectId: projects[0]?.id || "",
    });
    setFormError("");
    setShowModal(true);
  };

  const openEditModal = (item) => {
    setEditingCase(item);
    setForm({
      projectId: item.projectId || item.project?.id || "",
      title: item.title || "",
      description: item.description || "",
      preconditions: item.preconditions || "",
      steps: Array.isArray(item.steps)
        ? item.steps.join("\n")
        : item.steps || "",
      expectedResult: item.expectedResult || "",
      priority: item.priority || "MEDIUM",
    });
    setFormError("");
    setShowModal(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.projectId) {
      setFormError("Please select a project.");
      return;
    }

    if (!form.title.trim()) {
      setFormError("Test case title is required.");
      return;
    }

    try {
      setSaving(true);
      setFormError("");

      const payload = {
        ...form,
        projectId: Number(form.projectId),
        title: form.title.trim(),
        description: form.description.trim(),
        preconditions: form.preconditions.trim(),
        steps: form.steps.trim(),
        expectedResult: form.expectedResult.trim(),
      };

      if (editingCase) {
        await api.updateTestCase(editingCase.id, payload);
      } else {
        await api.createTestCase(payload);
      }

      setShowModal(false);
      setEditingCase(null);
      setForm(emptyForm);
      await fetchData();
    } catch (err) {
      setFormError(err.message || "Unable to save test case.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    const confirmed = window.confirm(
      `Delete test case "${item.title}"?`
    );

    if (!confirmed) return;

    try {
      await api.deleteTestCase(item.id);
      await fetchData();
    } catch (err) {
      window.alert(err.message || "Unable to delete test case.");
    }
  };

  const filteredCases = testCases.filter((item) => {
    const keyword = search.toLowerCase();

    const matchesSearch =
      `${item.title} ${item.description || ""} ${item.project?.name || ""}`
        .toLowerCase()
        .includes(keyword);

    const matchesPriority =
      selectedPriority === "ALL" || item.priority === selectedPriority;

    return matchesSearch && matchesPriority;
  });

  const getPriorityClass = (priority) =>
    (priority || "medium").toLowerCase();

  return (
    <div className="testcases-page">
      <div className="page-heading">
        <div>
          <span className="page-eyebrow">QUALITY ASSURANCE</span>
          <h1>Test Cases</h1>
          <p>Create, organize, and manage your software testing scenarios.</p>
        </div>

        <button
          className="primary-button"
          onClick={openCreateModal}
          disabled={projects.length === 0}
        >
          <Plus size={17} />
          New Test Case
        </button>
      </div>

      <div className="testcase-summary-grid">
        <div className="testcase-summary-card">
          <div className="testcase-summary-icon">
            <ClipboardList size={21} />
          </div>
          <div>
            <span>Total Test Cases</span>
            <h2>{testCases.length}</h2>
          </div>
        </div>

        {priorities.map((priority) => (
          <div className="testcase-summary-card" key={priority}>
            <div className={`priority-dot ${priority.toLowerCase()}`} />
            <div>
              <span>{priority} Priority</span>
              <h2>
                {testCases.filter((item) => item.priority === priority).length}
              </h2>
            </div>
          </div>
        ))}
      </div>

      <div className="testcases-toolbar">
        <div className="projects-search">
          <Search size={17} />
          <input
            placeholder="Search test cases or projects..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          className="priority-filter"
          value={selectedPriority}
          onChange={(event) => setSelectedPriority(event.target.value)}
        >
          <option value="ALL">All Priorities</option>
          {priorities.map((priority) => (
            <option key={priority} value={priority}>
              {priority}
            </option>
          ))}
        </select>

        <button
          className="secondary-button"
          onClick={fetchData}
          disabled={loading}
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {error && <div className="projects-error">{error}</div>}

      {projects.length === 0 && !loading && (
        <div className="projects-error">
          Create a project first before adding test cases.
        </div>
      )}

      <div className="testcases-table-wrapper">
        {loading ? (
          <div className="projects-state">
            <RefreshCw className="spin-icon" size={24} />
            <p>Loading test cases...</p>
          </div>
        ) : filteredCases.length === 0 ? (
          <div className="projects-empty">
            <div className="empty-icon">
              <ClipboardList size={30} />
            </div>
            <h3>No test cases found</h3>
            <p>Create a test case to start organizing your testing scenarios.</p>
          </div>
        ) : (
          <table className="testcases-table">
            <thead>
              <tr>
                <th>TEST CASE</th>
                <th>PROJECT</th>
                <th>PRIORITY</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredCases.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className="testcase-title">
                      <strong>{item.title}</strong>
                      <span>{item.description || "No description"}</span>
                    </div>
                  </td>

                  <td>
                    <div className="testcase-project">
                      <FolderKanban size={15} />
                      {item.project?.name || "Project"}
                    </div>
                  </td>

                  <td>
                    <span
                      className={`priority-badge ${getPriorityClass(item.priority)}`}
                    >
                      {item.priority || "MEDIUM"}
                    </span>
                  </td>

                  <td>
                    <span className="testcase-status">
                      {item.status || "NOT_RUN"}
                    </span>
                  </td>

                  <td>
                    <div className="testcase-actions">
                      <button
                        title="Edit test case"
                        onClick={() => openEditModal(item)}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        title="Delete test case"
                        className="delete-action"
                        onClick={() => handleDelete(item)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div
          className="modal-overlay"
          onMouseDown={() => !saving && setShowModal(false)}
        >
          <div
            className="project-modal testcase-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h2>{editingCase ? "Edit Test Case" : "Create Test Case"}</h2>
                <p>Define the testing scenario and expected behavior.</p>
              </div>

              <button
                className="modal-close"
                onClick={() => setShowModal(false)}
                disabled={saving}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Project *</label>
                <select
                  value={form.projectId}
                  onChange={(event) =>
                    setForm({ ...form, projectId: event.target.value })
                  }
                  required
                >
                  <option value="">Select project</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Test Case Title *</label>
                <input
                  value={form.title}
                  onChange={(event) =>
                    setForm({ ...form, title: event.target.value })
                  }
                  placeholder="e.g. Verify user login with valid credentials"
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                  placeholder="Describe what this test case validates..."
                />
              </div>

              <div className="form-group">
                <label>Preconditions</label>
                <textarea
                  rows={2}
                  value={form.preconditions}
                  onChange={(event) =>
                    setForm({ ...form, preconditions: event.target.value })
                  }
                  placeholder="What must be ready before testing?"
                />
              </div>

              <div className="form-group">
                <label>Test Steps</label>
                <textarea
                  rows={4}
                  value={form.steps}
                  onChange={(event) =>
                    setForm({ ...form, steps: event.target.value })
                  }
                  placeholder={"1. Open login page\n2. Enter username\n3. Enter password\n4. Click Login"}
                />
              </div>

              <div className="form-group">
                <label>Expected Result</label>
                <textarea
                  rows={2}
                  value={form.expectedResult}
                  onChange={(event) =>
                    setForm({ ...form, expectedResult: event.target.value })
                  }
                  placeholder="What should happen if the test passes?"
                />
              </div>

              <div className="form-group">
                <label>Priority</label>
                <select
                  value={form.priority}
                  onChange={(event) =>
                    setForm({ ...form, priority: event.target.value })
                  }
                >
                  {priorities.map((priority) => (
                    <option key={priority} value={priority}>
                      {priority}
                    </option>
                  ))}
                </select>
              </div>

              {formError && <div className="form-error">{formError}</div>}

              <div className="modal-footer">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowModal(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingCase
                      ? "Save Changes"
                      : "Create Test Case"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default TestCases;

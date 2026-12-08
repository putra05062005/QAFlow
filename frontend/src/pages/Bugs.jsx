
import { useEffect, useState } from "react";
import {
  Bug,
  Plus,
  Search,
  RefreshCw,
  AlertCircle,
  Clock,
  CheckCircle2,
  XCircle,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import { api } from "../services/api";

const severityOptions = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];
const statusOptions = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"];

const initialForm = {
  title: "",
  description: "",
  severity: "MEDIUM",
  status: "OPEN",
  projectId: "",
  testCaseId: "",
  stepsToReproduce: "",
  expectedResult: "",
  actualResult: "",
};

function Bugs() {
  const [bugs, setBugs] = useState([]);
  const [projects, setProjects] = useState([]);
  const [testCases, setTestCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showModal, setShowModal] = useState(false);
  const [editingBug, setEditingBug] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [bugResponse, projectResponse, caseResponse] =
        await Promise.all([
          api.getBugs(),
          api.getProjects(),
          api.getTestCases(),
        ]);

      setBugs(Array.isArray(bugResponse.data) ? bugResponse.data : []);
      setProjects(
        Array.isArray(projectResponse.data) ? projectResponse.data : []
      );
      setTestCases(
        Array.isArray(caseResponse.data) ? caseResponse.data : []
      );
    } catch (err) {
      setError(err.message || "Failed to load bug reports.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const counts = {
    total: bugs.length,
    open: bugs.filter((bug) => bug.status === "OPEN").length,
    inProgress: bugs.filter((bug) => bug.status === "IN_PROGRESS").length,
    resolved: bugs.filter((bug) => bug.status === "RESOLVED").length,
    critical: bugs.filter((bug) => bug.severity === "CRITICAL").length,
  };

  const filteredBugs = bugs.filter((bug) => {
    const keyword = search.toLowerCase();

    const matchesSearch =
      `${bug.title || ""} ${bug.description || ""} ${
        bug.project?.name || ""
      }`
        .toLowerCase()
        .includes(keyword);

    const matchesSeverity =
      severityFilter === "ALL" || bug.severity === severityFilter;

    const matchesStatus =
      statusFilter === "ALL" || bug.status === statusFilter;

    return matchesSearch && matchesSeverity && matchesStatus;
  });

  const openCreateModal = () => {
    setEditingBug(null);
    setForm({
      ...initialForm,
      projectId: projects[0]?.id || "",
    });
    setFormError("");
    setShowModal(true);
  };

  const openEditModal = (bug) => {
    setEditingBug(bug);
    setForm({
      title: bug.title || "",
      description: bug.description || "",
      severity: bug.severity || "MEDIUM",
      status: bug.status || "OPEN",
      projectId: bug.projectId || bug.project?.id || "",
      testCaseId: bug.testCaseId || "",
      stepsToReproduce: bug.stepsToReproduce || "",
      expectedResult: bug.expectedResult || "",
      actualResult: bug.actualResult || "",
    });
    setFormError("");
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;
    setShowModal(false);
    setEditingBug(null);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "projectId" ? { testCaseId: "" } : {}),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.projectId) {
      setFormError("Please select a project.");
      return;
    }

    try {
      setSaving(true);
      setFormError("");

      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        severity: form.severity,
        status: form.status,
        projectId: form.projectId,
        testCaseId: form.testCaseId || null,
        stepsToReproduce: form.stepsToReproduce.trim(),
        expectedResult: form.expectedResult.trim(),
        actualResult: form.actualResult.trim(),
      };

      if (editingBug) {
        await api.updateBug(editingBug.id, payload);
      } else {
        await api.createBug(payload);
      }

      setShowModal(false);
      setEditingBug(null);
      await loadData();
    } catch (err) {
      setFormError(err.message || "Failed to save bug report.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (bug) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${bug.title}"?`
    );

    if (!confirmed) return;

    try {
      await api.deleteBug(bug.id);
      await loadData();
    } catch (err) {
      setError(err.message || "Failed to delete bug report.");
    }
  };

  const getSeverityIcon = (severity) => {
    if (severity === "CRITICAL" || severity === "HIGH") {
      return <AlertCircle size={15} />;
    }
    return <Bug size={15} />;
  };

  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("en-US", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const availableTestCases = testCases.filter(
    (testCase) =>
      String(testCase.projectId || testCase.project?.id) ===
      String(form.projectId)
  );

  return (
    <div className="bugs-page">
      <div className="page-heading">
        <div>
          <span className="page-eyebrow">QUALITY ASSURANCE</span>
          <h1>Bug Reports</h1>
          <p>Track, prioritize, and manage software defects.</p>
        </div>

        <div className="bugs-heading-actions">
          <button
            className="secondary-button"
            onClick={loadData}
            disabled={loading}
          >
            <RefreshCw size={15} />
            Refresh
          </button>

          <button className="primary-button" onClick={openCreateModal}>
            <Plus size={16} />
            New Bug Report
          </button>
        </div>
      </div>

      <div className="bug-summary-grid">
        <div className="bug-summary-card">
          <div className="bug-summary-icon purple">
            <Bug size={21} />
          </div>
          <div>
            <span>Total Bugs</span>
            <h2>{counts.total}</h2>
          </div>
        </div>

        <div className="bug-summary-card">
          <div className="bug-summary-icon red">
            <AlertCircle size={21} />
          </div>
          <div>
            <span>Open</span>
            <h2>{counts.open}</h2>
          </div>
        </div>

        <div className="bug-summary-card">
          <div className="bug-summary-icon orange">
            <Clock size={21} />
          </div>
          <div>
            <span>In Progress</span>
            <h2>{counts.inProgress}</h2>
          </div>
        </div>

        <div className="bug-summary-card">
          <div className="bug-summary-icon green">
            <CheckCircle2 size={21} />
          </div>
          <div>
            <span>Resolved</span>
            <h2>{counts.resolved}</h2>
          </div>
        </div>

        <div className="bug-summary-card">
          <div className="bug-summary-icon dark-red">
            <XCircle size={21} />
          </div>
          <div>
            <span>Critical</span>
            <h2>{counts.critical}</h2>
          </div>
        </div>
      </div>

      <div className="bugs-content">
        <div className="bugs-toolbar">
          <div className="projects-search">
            <Search size={17} />
            <input
              placeholder="Search bug reports..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            className="priority-filter"
            value={severityFilter}
            onChange={(event) => setSeverityFilter(event.target.value)}
          >
            <option value="ALL">All Severities</option>
            {severityOptions.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            className="priority-filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="ALL">All Statuses</option>
            {statusOptions.map((item) => (
              <option key={item} value={item}>
                {item.replace("_", " ")}
              </option>
            ))}
          </select>
        </div>

        {error && <div className="projects-error">{error}</div>}

        {loading ? (
          <div className="projects-state">
            <RefreshCw size={22} className="spin-icon" />
            <p>Loading bug reports...</p>
          </div>
        ) : filteredBugs.length === 0 ? (
          <div className="projects-empty">
            <Bug size={30} />
            <h3>No bug reports found</h3>
            <p>Create a bug report or change your search filters.</p>
          </div>
        ) : (
          <div className="bugs-table-wrapper">
            <table className="bugs-table">
              <thead>
                <tr>
                  <th>BUG REPORT</th>
                  <th>PROJECT</th>
                  <th>SEVERITY</th>
                  <th>STATUS</th>
                  <th>REPORTED</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredBugs.map((bug) => (
                  <tr key={bug.id}>
                    <td>
                      <div className="bug-title-cell">
                        <strong>{bug.title}</strong>
                        <span>{bug.description || "No description"}</span>
                      </div>
                    </td>

                    <td>{bug.project?.name || "Project"}</td>

                    <td>
                      <span
                        className={`bug-severity ${bug.severity?.toLowerCase()}`}
                      >
                        {getSeverityIcon(bug.severity)}
                        {bug.severity}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`bug-status ${bug.status?.toLowerCase().replace("_", "-")}`}
                      >
                        {bug.status?.replace("_", " ")}
                      </span>
                    </td>

                    <td>{formatDate(bug.createdAt)}</td>

                    <td>
                      <div className="bug-actions">
                        <button
                          title="Edit bug"
                          onClick={() => openEditModal(bug)}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          className="delete-action"
                          title="Delete bug"
                          onClick={() => handleDelete(bug)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onMouseDown={closeModal}>
          <div
            className="project-modal bug-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h2>{editingBug ? "Edit Bug Report" : "New Bug Report"}</h2>
                <p>Provide details about the identified software defect.</p>
              </div>

              <button
                className="modal-close"
                onClick={closeModal}
                disabled={saving}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Bug Title *</label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Login fails with valid credentials"
                  required
                />
              </div>

              <div className="form-group">
                <label>Description *</label>
                <textarea
                  name="description"
                  rows={3}
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe the issue..."
                  required
                />
              </div>

              <div className="bug-form-grid">
                <div className="form-group">
                  <label>Project *</label>
                  <select
                    name="projectId"
                    value={form.projectId}
                    onChange={handleChange}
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
                  <label>Related Test Case</label>
                  <select
                    name="testCaseId"
                    value={form.testCaseId}
                    onChange={handleChange}
                  >
                    <option value="">No linked test case</option>
                    {availableTestCases.map((testCase) => (
                      <option key={testCase.id} value={testCase.id}>
                        {testCase.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Severity *</label>
                  <select
                    name="severity"
                    value={form.severity}
                    onChange={handleChange}
                  >
                    {severityOptions.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Status *</label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                  >
                    {statusOptions.map((item) => (
                      <option key={item} value={item}>
                        {item.replace("_", " ")}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Steps to Reproduce</label>
                <textarea
                  name="stepsToReproduce"
                  rows={3}
                  value={form.stepsToReproduce}
                  onChange={handleChange}
                  placeholder={"1. Open the login page\n2. Enter valid credentials\n3. Click Login"}
                />
              </div>

              <div className="form-group">
                <label>Expected Result</label>
                <textarea
                  name="expectedResult"
                  rows={2}
                  value={form.expectedResult}
                  onChange={handleChange}
                  placeholder="What should happen?"
                />
              </div>

              <div className="form-group">
                <label>Actual Result</label>
                <textarea
                  name="actualResult"
                  rows={2}
                  value={form.actualResult}
                  onChange={handleChange}
                  placeholder="What actually happened?"
                />
              </div>

              {formError && <div className="form-error">{formError}</div>}

              <div className="modal-footer">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={closeModal}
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
                    : editingBug
                      ? "Update Bug"
                      : "Create Bug Report"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Bugs;

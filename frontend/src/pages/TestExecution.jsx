
import { useEffect, useState } from "react";
import {
  Play,
  Search,
  RefreshCw,
  ClipboardCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  X,
  FolderKanban,
  History,
} from "lucide-react";
import { api } from "../services/api";

const statuses = ["PASSED", "FAILED", "BLOCKED"];

function TestExecutions() {
  const [testCases, setTestCases] = useState([]);
  const [executions, setExecutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [showModal, setShowModal] = useState(false);
  const [selectedCase, setSelectedCase] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const emptyForm = {
    status: "PASSED",
    actualResult: "",
    notes: "",
    executedBy: "QA Engineer",
  };

  const [form, setForm] = useState(emptyForm);

  const fetchExecutions = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.getTestCases();
      const cases = Array.isArray(response.data) ? response.data : [];

      setTestCases(cases);

      const historyResults = await Promise.all(
        cases.map(async (testCase) => {
          try {
            const history = await api.getExecutionHistory(testCase.id);
            return Array.isArray(history.data)
              ? history.data.map((execution) => ({
                  ...execution,
                  testCase: {
                    id: testCase.id,
                    title: testCase.title,
                    project: testCase.project,
                  },
                }))
              : [];
          } catch {
            return [];
          }
        })
      );

      const allExecutions = historyResults
        .flat()
        .sort(
          (a, b) =>
            new Date(b.executedAt).getTime() -
            new Date(a.executedAt).getTime()
        );

      setExecutions(allExecutions);
    } catch (err) {
      setError(err.message || "Failed to load executions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExecutions();
  }, []);

  const openExecutionModal = (testCase) => {
    setSelectedCase(testCase);
    setForm(emptyForm);
    setFormError("");
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;
    setShowModal(false);
    setSelectedCase(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!selectedCase) return;

    try {
      setSaving(true);
      setFormError("");

      await api.createExecution(selectedCase.id, {
        status: form.status,
        actualResult: form.actualResult.trim(),
        notes: form.notes.trim(),
        executedBy: form.executedBy.trim(),
      });

      setShowModal(false);
      setSelectedCase(null);
      setForm(emptyForm);

      await fetchExecutions();
    } catch (err) {
      setFormError(err.message || "Failed to save execution.");
    } finally {
      setSaving(false);
    }
  };

  const getStatusClass = (status) =>
    (status || "NOT_RUN").toLowerCase().replace("_", "-");

  const getStatusIcon = (status) => {
    switch (status) {
      case "PASSED":
        return <CheckCircle2 size={15} />;
      case "FAILED":
        return <XCircle size={15} />;
      case "BLOCKED":
        return <AlertTriangle size={15} />;
      default:
        return <Clock size={15} />;
    }
  };

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString("en-US", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const counts = {
    total: executions.length,
    passed: executions.filter((e) => e.status === "PASSED").length,
    failed: executions.filter((e) => e.status === "FAILED").length,
    blocked: executions.filter((e) => e.status === "BLOCKED").length,
  };

  const filteredExecutions = executions.filter((execution) => {
    const keyword = search.toLowerCase();

    const matchesSearch =
      `${execution.testCase?.title || ""} ${
        execution.testCase?.project?.name || ""
      } ${execution.executedBy || ""}`
        .toLowerCase()
        .includes(keyword);

    const matchesFilter =
      filter === "ALL" || execution.status === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="executions-page">
      <div className="page-heading">
        <div>
          <span className="page-eyebrow">QUALITY ASSURANCE</span>
          <h1>Test Executions</h1>
          <p>Execute test cases and monitor testing results.</p>
        </div>

        <button
          className="secondary-button"
          onClick={fetchExecutions}
          disabled={loading}
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      <div className="execution-summary-grid">
        <div className="execution-summary-card">
          <div className="execution-summary-icon purple">
            <ClipboardCheck size={21} />
          </div>
          <div>
            <span>Total Executions</span>
            <h2>{counts.total}</h2>
          </div>
        </div>

        <div className="execution-summary-card">
          <div className="execution-summary-icon green">
            <CheckCircle2 size={21} />
          </div>
          <div>
            <span>Passed</span>
            <h2>{counts.passed}</h2>
          </div>
        </div>

        <div className="execution-summary-card">
          <div className="execution-summary-icon red">
            <XCircle size={21} />
          </div>
          <div>
            <span>Failed</span>
            <h2>{counts.failed}</h2>
          </div>
        </div>

        <div className="execution-summary-card">
          <div className="execution-summary-icon orange">
            <AlertTriangle size={21} />
          </div>
          <div>
            <span>Blocked</span>
            <h2>{counts.blocked}</h2>
          </div>
        </div>
      </div>

      <div className="execution-section">
        <div className="execution-section-heading">
          <div>
            <h2>Available Test Cases</h2>
            <p>Select a test case to record a new execution.</p>
          </div>
        </div>

        {loading ? (
          <div className="projects-state">
            <RefreshCw className="spin-icon" size={24} />
            <p>Loading test cases...</p>
          </div>
        ) : testCases.length === 0 ? (
          <div className="projects-empty">
            <ClipboardCheck size={30} />
            <h3>No test cases available</h3>
            <p>Create test cases before executing them.</p>
          </div>
        ) : (
          <div className="available-testcases">
            {testCases.map((item) => (
              <div className="available-testcase-card" key={item.id}>
                <div className="available-testcase-icon">
                  <FolderKanban size={20} />
                </div>

                <div className="available-testcase-info">
                  <strong>{item.title}</strong>
                  <span>{item.project?.name || "Project"}</span>
                  <small>
                    {item._count?.executions ?? 0} recorded executions
                  </small>
                </div>

                <button
                  className="execute-button"
                  onClick={() => openExecutionModal(item)}
                >
                  <Play size={14} />
                  Execute
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="execution-section history-section">
        <div className="execution-section-heading">
          <div>
            <h2>
              <History size={19} />
              Execution History
            </h2>
            <p>Review previously recorded test execution results.</p>
          </div>
        </div>

        <div className="execution-toolbar">
          <div className="projects-search">
            <Search size={17} />
            <input
              placeholder="Search test cases..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            className="priority-filter"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="ALL">All Results</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        {error && <div className="projects-error">{error}</div>}

        {loading ? (
          <div className="projects-state">
            <p>Loading execution history...</p>
          </div>
        ) : filteredExecutions.length === 0 ? (
          <div className="projects-empty">
            <History size={28} />
            <h3>No execution history found</h3>
            <p>Recorded test results will appear here.</p>
          </div>
        ) : (
          <div className="execution-history-list">
            {filteredExecutions.map((execution) => (
              <div className="execution-history-item" key={execution.id}>
                <div
                  className={`execution-status-icon ${getStatusClass(
                    execution.status
                  )}`}
                >
                  {getStatusIcon(execution.status)}
                </div>

                <div className="execution-history-info">
                  <strong>{execution.testCase?.title || "Test Case"}</strong>
                  <span>
                    {execution.testCase?.project?.name || "Project"}
                  </span>
                  {execution.actualResult && (
                    <p>{execution.actualResult}</p>
                  )}
                </div>

                <div className="execution-history-meta">
                  <span
                    className={`execution-status-badge ${getStatusClass(
                      execution.status
                    )}`}
                  >
                    {execution.status}
                  </span>
                  <small>{execution.executedBy || "Unknown"}</small>
                  <small>{formatDate(execution.executedAt)}</small>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && selectedCase && (
        <div className="modal-overlay" onMouseDown={closeModal}>
          <div
            className="project-modal execution-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h2>Execute Test Case</h2>
                <p>{selectedCase.title}</p>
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
              <div className="execution-testcase-context">
                <strong>Project</strong>
                <span>{selectedCase.project?.name || "Project"}</span>
              </div>

              <div className="form-group">
                <label>Execution Result *</label>
                <select
                  value={form.status}
                  onChange={(event) =>
                    setForm({ ...form, status: event.target.value })
                  }
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Actual Result</label>
                <textarea
                  rows={3}
                  value={form.actualResult}
                  onChange={(event) =>
                    setForm({ ...form, actualResult: event.target.value })
                  }
                  placeholder="Describe the actual result observed..."
                />
              </div>

              <div className="form-group">
                <label>Execution Notes</label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(event) =>
                    setForm({ ...form, notes: event.target.value })
                  }
                  placeholder="Additional observations or notes..."
                />
              </div>

              <div className="form-group">
                <label>Executed By</label>
                <input
                  value={form.executedBy}
                  onChange={(event) =>
                    setForm({ ...form, executedBy: event.target.value })
                  }
                  placeholder="QA Engineer"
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
                  {saving ? "Saving..." : "Save Execution"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default TestExecutions;

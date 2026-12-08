
import { useEffect, useState } from "react";
import {
  FolderKanban,
  ClipboardList,
  CheckCircle2,
  XCircle,
  Bug,
  AlertTriangle,
  ArrowUpRight,
  Clock3,
  RefreshCw,
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";
import { api } from "../services/api";

const statusColors = {
  PASSED: "#16a36a",
  FAILED: "#e05252",
  BLOCKED: "#e5a13a",
  NOT_RUN: "#a1a1aa",
};

function StatCard({ label, value, icon: Icon, color, subtitle }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>
        <Icon size={21} />
      </div>
      <p>{label}</p>
      <h2>{value ?? 0}</h2>
      <span className="stat-subtitle">{subtitle}</span>
    </div>
  );
}

export default function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      setError("");
      const response = await api.getDashboard();
      setDashboard(response.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return <div className="loading-state">Loading dashboard...</div>;
  }

  if (error) {
    return (
      <div className="error-state">
        <AlertTriangle size={22} />
        <p>{error}</p>
        <button onClick={loadDashboard}>Try again</button>
      </div>
    );
  }

  const { summary, testExecution, bugStatistics } = dashboard;

  const chartData = [
    { name: "Passed", value: testExecution.passed },
    { name: "Failed", value: testExecution.failed },
    { name: "Blocked", value: testExecution.blocked },
    { name: "Not Run", value: testExecution.notRun },
  ];

  const hasChartData = chartData.some((item) => item.value > 0);

  return (
    <div className="dashboard">
      <section className="page-heading">
        <div>
          <span className="eyebrow">OVERVIEW</span>
          <h1>Dashboard</h1>
          <p>Monitor your testing activities and software quality.</p>
        </div>

        <button className="secondary-button" onClick={loadDashboard}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </section>

      <section className="welcome-banner">
        <div>
          <span>QA WORKSPACE</span>
          <h2>Quality starts with every test.</h2>
          <p>
            Track test execution, identify issues, and maintain
            software quality from one workspace.
          </p>
        </div>
        <div className="banner-decoration">
          <div className="banner-circle">
            <CheckCircle2 size={54} />
          </div>
        </div>
      </section>

      <section className="stats-grid">
        <StatCard
          label="Total Projects"
          value={summary.totalProjects}
          icon={FolderKanban}
          color="purple"
          subtitle="Projects in workspace"
        />
        <StatCard
          label="Total Test Cases"
          value={summary.totalTestCases}
          icon={ClipboardList}
          color="blue"
          subtitle="Registered test cases"
        />
        <StatCard
          label="Passed Tests"
          value={testExecution.passed}
          icon={CheckCircle2}
          color="green"
          subtitle="Successfully executed"
        />
        <StatCard
          label="Failed Tests"
          value={testExecution.failed}
          icon={XCircle}
          color="red"
          subtitle="Require investigation"
        />
      </section>

      <section className="analytics-grid">
        <div className="panel execution-panel">
          <div className="panel-heading">
            <div>
              <h3>Test Execution Overview</h3>
              <p>Current status of all test cases</p>
            </div>
            <span className="panel-tag">All projects</span>
          </div>

          <div className="execution-content">
            <div className="chart-container">
              {hasChartData ? (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={chartData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={66}
                      outerRadius={92}
                      paddingAngle={4}
                      stroke="none"
                    >
                      {chartData.map((item) => (
                        <Cell
                          key={item.name}
                          fill={statusColors[item.name.toUpperCase().replace(" ", "_")]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="empty-chart">
                  No test execution data yet
                </div>
              )}

              <div className="chart-center">
                <strong>{testExecution.passRate}%</strong>
                <span>Pass rate</span>
              </div>
            </div>

            <div className="legend-list">
              {chartData.map((item) => (
                <div className="legend-item" key={item.name}>
                  <div>
                    <span
                      className="legend-dot"
                      style={{
                        background: statusColors[
                          item.name.toUpperCase().replace(" ", "_")
                        ],
                      }}
                    />
                    {item.name}
                  </div>
                  <strong>{item.value}</strong>
                </div>
              ))}
              <div className="legend-total">
                <span>Executed tests</span>
                <strong>{testExecution.executed}</strong>
              </div>
            </div>
          </div>
        </div>

        <div className="panel bugs-panel">
          <div className="panel-heading">
            <div>
              <h3>Bug Statistics</h3>
              <p>Current bug report status</p>
            </div>
            <Bug size={19} />
          </div>

          <div className="bug-total">
            <strong>{summary.totalBugs}</strong>
            <span>Total reported bugs</span>
          </div>

          <div className="bug-stat-list">
            <div>
              <span><i className="bug-dot open" /> Open</span>
              <strong>{bugStatistics.open}</strong>
            </div>
            <div>
              <span><i className="bug-dot progress" /> In Progress</span>
              <strong>{bugStatistics.inProgress}</strong>
            </div>
            <div>
              <span><i className="bug-dot resolved" /> Resolved</span>
              <strong>{bugStatistics.resolved}</strong>
            </div>
            <div>
              <span><i className="bug-dot closed" /> Closed</span>
              <strong>{bugStatistics.closed}</strong>
            </div>
          </div>

          <div className="critical-warning">
            <AlertTriangle size={17} />
            <span>Critical active bugs</span>
            <strong>{bugStatistics.critical}</strong>
          </div>
        </div>
      </section>

      <section className="panel recent-panel">
        <div className="panel-heading">
          <div>
            <h3>Recent Activity</h3>
            <p>Latest test executions</p>
          </div>
          <Clock3 size={19} />
        </div>

        {dashboard.recentExecutions.length === 0 ? (
          <div className="empty-state">
            No test execution activity yet.
          </div>
        ) : (
          <div className="activity-list">
            {dashboard.recentExecutions.map((execution) => (
              <div className="activity-item" key={execution.id}>
                <div className={`activity-icon ${execution.status.toLowerCase()}`}>
                  {execution.status === "PASSED" ? (
                    <CheckCircle2 size={18} />
                  ) : (
                    <AlertTriangle size={18} />
                  )}
                </div>
                <div className="activity-details">
                  <strong>{execution.testCase.title}</strong>
                  <span>
                    {execution.testCase.project.name} · {execution.executedBy || "Unknown"}
                  </span>
                </div>
                <span className={`status-pill ${execution.status.toLowerCase()}`}>
                  {execution.status}
                </span>
                <span className="activity-date">
                  {new Date(execution.executedAt).toLocaleDateString()}
                </span>
                <ArrowUpRight size={16} className="activity-arrow" />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}


import { useEffect, useState } from "react";
import {
  FolderKanban,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  FileText,
  Bug,
  RefreshCw,
} from "lucide-react";
import { api } from "../services/api";

function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [form, setForm] = useState({
    name: "",
    description: "",
  });

  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.getProjects();
      setProjects(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(err.message || "Failed to load projects.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const openCreateModal = () => {
    setEditingProject(null);
    setForm({ name: "", description: "" });
    setFormError("");
    setShowModal(true);
  };

  const openEditModal = (project) => {
    setEditingProject(project);
    setForm({
      name: project.name || "",
      description: project.description || "",
    });
    setFormError("");
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;
    setShowModal(false);
    setEditingProject(null);
    setFormError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      setFormError("Project name is required.");
      return;
    }

    try {
      setSaving(true);
      setFormError("");

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
      };

      if (editingProject) {
        await api.updateProject(editingProject.id, payload);
      } else {
        await api.createProject(payload);
      }

      setShowModal(false);
      setEditingProject(null);
      setForm({ name: "", description: "" });

      await fetchProjects();
    } catch (err) {
      setFormError(err.message || "Unable to save project.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (project) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.name}"?`
    );

    if (!confirmed) return;

    try {
      await api.deleteProject(project.id);
      await fetchProjects();
    } catch (err) {
      window.alert(err.message || "Unable to delete project.");
    }
  };

  const filteredProjects = projects.filter((project) =>
    `${project.name} ${project.description || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-US", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="projects-page">
      <div className="page-heading">
        <div>
          <span className="page-eyebrow">WORKSPACE</span>
          <h1>Projects</h1>
          <p>Manage your software testing projects and activities.</p>
        </div>

        <button className="primary-button" onClick={openCreateModal}>
          <Plus size={17} />
          New Project
        </button>
      </div>

      <div className="project-summary">
        <div className="project-summary-icon">
          <FolderKanban size={22} />
        </div>
        <div>
          <span>Total Projects</span>
          <h2>{projects.length}</h2>
          <p>Projects in your workspace</p>
        </div>
      </div>

      <div className="projects-toolbar">
        <div className="projects-search">
          <Search size={17} />
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <button
          className="secondary-button"
          onClick={fetchProjects}
          disabled={loading}
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="projects-error">
          {error}
          <button onClick={fetchProjects}>Try again</button>
        </div>
      )}

      {loading ? (
        <div className="projects-state">
          <RefreshCw className="spin-icon" size={25} />
          <p>Loading projects...</p>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="projects-empty">
          <div className="empty-icon">
            <FolderKanban size={30} />
          </div>
          <h3>{search ? "No projects found" : "No projects yet"}</h3>
          <p>
            {search
              ? "Try another search keyword."
              : "Create your first project to start organizing your testing activities."}
          </p>
          {!search && (
            <button className="primary-button" onClick={openCreateModal}>
              <Plus size={17} />
              Create Project
            </button>
          )}
        </div>
      ) : (
        <div className="projects-grid">
          {filteredProjects.map((project) => (
            <div className="project-card" key={project.id}>
              <div className="project-card-top">
                <div className="project-icon">
                  <FolderKanban size={21} />
                </div>

                <div className="project-actions">
                  <button
                    title="Edit project"
                    onClick={() => openEditModal(project)}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    className="delete-action"
                    title="Delete project"
                    onClick={() => handleDelete(project)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <h3>{project.name}</h3>
              <p className="project-description">
                {project.description || "No description provided."}
              </p>

              <div className="project-card-stats">
                <div>
                  <FileText size={16} />
                  <span>
                    {project._count?.testCases ?? 0} Test Cases
                  </span>
                </div>
                <div>
                  <Bug size={16} />
                  <span>{project._count?.bugs ?? 0} Bug Reports</span>
                </div>
              </div>

              <div className="project-card-footer">
                <span>Created {formatDate(project.createdAt)}</span>
                <span className="project-id">#{project.id}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onMouseDown={closeModal}>
          <div
            className="project-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h2>
                  {editingProject ? "Edit Project" : "Create New Project"}
                </h2>
                <p>
                  {editingProject
                    ? "Update your project information."
                    : "Add a new project to your QA workspace."}
                </p>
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
                <label htmlFor="project-name">Project Name *</label>
                <input
                  id="project-name"
                  type="text"
                  placeholder="e.g. E-Commerce Web Application"
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  autoFocus
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="project-description">Description</label>
                <textarea
                  id="project-description"
                  placeholder="Describe the purpose of this project..."
                  rows={4}
                  value={form.description}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                />
              </div>

              {formError && (
                <div className="form-error">{formError}</div>
              )}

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
                    : editingProject
                      ? "Save Changes"
                      : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Projects;

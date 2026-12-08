
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  FolderKanban,
  ClipboardList,
  PlayCircle,
  Bug,
  ShieldCheck,
  ChevronLeft,
} from "lucide-react";

const navigation = [
  { label: "Dashboard", path: "/", icon: LayoutDashboard },
  { label: "Projects", path: "/projects", icon: FolderKanban },
  { label: "Test Cases", path: "/test-cases", icon: ClipboardList },
  { label: "Test Executions", path: "/executions", icon: PlayCircle },
  { label: "Bug Reports", path: "/bugs", icon: Bug },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <ShieldCheck size={23} />
        </div>
        <div>
          <h2>QAFlow</h2>
          <span>QUALITY MANAGEMENT</span>
        </div>
      </div>

      <div className="workspace">
        <span className="workspace-label">WORKSPACE</span>
        <div className="workspace-box">
          <div className="workspace-avatar">Q</div>
          <div className="workspace-info">
            <strong>QA Team</strong>
            <span>Development</span>
          </div>
          <ChevronLeft size={16} className="workspace-arrow" />
        </div>
      </div>

      <nav className="navigation">
        <span className="workspace-label">MENU</span>

        {navigation.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) =>
              `nav-link ${isActive ? "active" : ""}`
            }
          >
            <Icon size={19} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="profile-avatar">PT</div>
        <div className="profile-info">
          <strong>QA Engineer</strong>
          <span>Administrator</span>
        </div>
        <span className="online-dot" />
      </div>
    </aside>
  );
}

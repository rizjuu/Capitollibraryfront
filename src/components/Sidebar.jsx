import { X } from "lucide-react";
import { getSidebarCategories } from "../utils/navigationConfig";

export default function Sidebar({ activeTab, onTabChange, isOpen, onClose }) {
  const categories = getSidebarCategories();

  return (
    <aside className={`sidebar ${isOpen ? "mobile-open" : ""}`}>
      {/* Brand Header */}
      <div className="sidebar-header-brand">
        <div className="sidebar-logo-icon" title="MOPL Library System">
          <img src="/logo.webp" alt="MOPL Library System logo" />
        </div>
        <div className="sidebar-brand-text">
          <span className="sidebar-brand-title">MOPL</span>
          <span className="sidebar-brand-name">Patron Portal</span>
        </div>
        {isOpen && (
          <button
            type="button"
            className="btn-icon-only"
            onClick={onClose}
            style={{ marginLeft: "auto", width: "32px", height: "32px" }}
            aria-label="Close Sidebar"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Navigation items - Full Visibility, No Collapsible Dropdown */}
      <nav className="sidebar-nav">
        {categories.map((category) => (
          <div className="sidebar-category" key={category.id}>
            <div className="sidebar-category-title">{category.title}</div>
            <div className="sidebar-category-items" style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
              {category.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`sidebar-btn ${isActive ? "active" : ""}`}
                    style={{ height: "40px", padding: "0 12px", fontSize: "13.5px" }}
                    onClick={() => {
                      onTabChange(item.id);
                      if (isOpen && onClose) onClose();
                    }}
                    title={item.label}
                    aria-label={item.label}
                  >
                    <span className="sidebar-btn-icon">
                      <Icon size={18} className="w-4 h-4" />
                    </span>
                    <span className="sidebar-btn-label">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </aside>
  );
}

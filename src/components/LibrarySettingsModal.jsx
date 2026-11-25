import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Settings,
  BookOpen,
  LayoutGrid,
  List,
  ShieldCheck,
  RotateCcw,
  Check,
  Type,
  Eye,
  Info
} from "lucide-react";
import LibraryAgreementModal from "./LibraryAgreementModal";

const DEFAULT_SETTINGS = {
  catalogView: "grid",
  itemsPerPage: 10,
  autoScrollTop: true,
  largeText: false,
  highContrastCards: false
};

export default function LibrarySettingsModal({ isOpen, onClose }) {
  const [settings, setSettings] = useState(() => {
    try {
      const stored = localStorage.getItem("capitol_library_settings");
      return stored ? { ...DEFAULT_SETTINGS, ...JSON.parse(stored) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [activeTab, setActiveTab] = useState("catalog"); // "catalog" | "display" | "policies"
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showAgreementModal, setShowAgreementModal] = useState(false);

  useEffect(() => {
    if (settings.largeText) {
      document.documentElement.classList.add("accessible-large-text");
    } else {
      document.documentElement.classList.remove("accessible-large-text");
    }
  }, [settings.largeText]);

  if (!isOpen) return null;

  const handleToggle = (key) => {
    setSettings((prev) => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleSelect = (key, value) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSave = () => {
    try {
      localStorage.setItem("capitol_library_settings", JSON.stringify(settings));
      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
        onClose();
      }, 600);
    } catch (e) {
      console.error("Failed to save settings:", e);
      onClose();
    }
  };

  const handleReset = () => {
    setSettings(DEFAULT_SETTINGS);
    try {
      localStorage.setItem("capitol_library_settings", JSON.stringify(DEFAULT_SETTINGS));
    } catch (e) {
      console.error("Failed to reset settings:", e);
    }
  };

  const modalContent = (
    <div
      className="settings-modal-backdrop"
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(15, 23, 42, 0.65)",
        backdropFilter: "blur(5px)",
        WebkitBackdropFilter: "blur(5px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 99999,
        padding: "16px",
        overflowY: "auto"
      }}
    >
      <div
        className="settings-modal-card"
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: "#FFFDF7",
          border: "1.5px solid #DCC7AA",
          borderRadius: "18px",
          maxWidth: "640px",
          width: "100%",
          maxHeight: "88vh",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 25px 60px -15px rgba(43, 30, 26, 0.4)",
          color: "#4B3832",
          position: "relative",
          overflow: "hidden"
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "18px 22px",
            borderBottom: "1px solid #EADBCE",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            backgroundColor: "#FAF7F2"
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                backgroundColor: "rgba(111, 78, 55, 0.12)",
                color: "#6F4E37",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              <Settings size={22} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: "17px", fontWeight: "800", color: "#3E2723" }}>
                Library System Settings
              </h3>
              <span style={{ fontSize: "12px", color: "#8C7768" }}>
                Configure catalog display, reading preferences, and borrowing rules
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              background: "transparent",
              border: "1px solid #DCC7AA",
              borderRadius: "50%",
              width: "32px",
              height: "32px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              color: "#8C7768",
              transition: "all 0.2s"
            }}
            title="Close"
          >
            <X size={17} />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div
          style={{
            display: "flex",
            borderBottom: "1px solid #EADBCE",
            backgroundColor: "#FFFDF7",
            padding: "0 16px",
            gap: "4px",
            overflowX: "auto"
          }}
        >
          {[
            { id: "catalog", label: "Catalog Defaults", icon: <BookOpen size={15} /> },
            { id: "display", label: "Reading & Display", icon: <Type size={15} /> },
            { id: "policies", label: "Library Rules", icon: <ShieldCheck size={15} /> }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: "11px 14px",
                background: "none",
                border: "none",
                borderBottom: activeTab === tab.id ? "2.5px solid #6F4E37" : "2.5px solid transparent",
                color: activeTab === tab.id ? "#6F4E37" : "#8C7768",
                fontWeight: activeTab === tab.id ? "700" : "600",
                fontSize: "13px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "7px",
                transition: "all 0.15s",
                whiteSpace: "nowrap"
              }}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content Body */}
        <div
          style={{
            padding: "20px 24px",
            overflowY: "auto",
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: "18px"
          }}
        >
          {/* TAB 1: CATALOG DEFAULTS */}
          {activeTab === "catalog" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
              {/* Default View Mode */}
              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: "700", marginBottom: "8px", color: "#3E2723" }}>
                  Default Catalog Layout
                </label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                  <button
                    type="button"
                    onClick={() => handleSelect("catalogView", "grid")}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      padding: "12px 14px",
                      borderRadius: "10px",
                      border: settings.catalogView === "grid" ? "2px solid #6F4E37" : "1.5px solid #EADBCE",
                      backgroundColor: settings.catalogView === "grid" ? "rgba(111, 78, 55, 0.08)" : "#FAF7F2",
                      cursor: "pointer",
                      textAlign: "left",
                      color: "#3E2723"
                    }}
                  >
                    <LayoutGrid size={20} style={{ color: "#6F4E37" }} />
                    <div>
                      <div style={{ fontWeight: "700", fontSize: "13px" }}>Grid Cards</div>
                      <div style={{ fontSize: "11px", color: "#8C7768" }}>Book cover cards with details</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelect("catalogView", "list")}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      padding: "12px 14px",
                      borderRadius: "10px",
                      border: settings.catalogView === "list" ? "2px solid #6F4E37" : "1.5px solid #EADBCE",
                      backgroundColor: settings.catalogView === "list" ? "rgba(111, 78, 55, 0.08)" : "#FAF7F2",
                      cursor: "pointer",
                      textAlign: "left",
                      color: "#3E2723"
                    }}
                  >
                    <List size={20} style={{ color: "#6F4E37" }} />
                    <div>
                      <div style={{ fontWeight: "700", fontSize: "13px" }}>Compact List</div>
                      <div style={{ fontSize: "11px", color: "#8C7768" }}>Condensed catalog rows</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Items Per Page */}
              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: "700", marginBottom: "8px", color: "#3E2723" }}>
                  Catalog Search Results Per Page
                </label>
                <div style={{ display: "flex", gap: "10px" }}>
                  {[10, 20, 50].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => handleSelect("itemsPerPage", num)}
                      style={{
                        flex: 1,
                        padding: "10px 14px",
                        borderRadius: "8px",
                        border: settings.itemsPerPage === num ? "2px solid #6F4E37" : "1.5px solid #EADBCE",
                        backgroundColor: settings.itemsPerPage === num ? "rgba(111, 78, 55, 0.08)" : "#FAF7F2",
                        color: settings.itemsPerPage === num ? "#6F4E37" : "#5D4037",
                        fontWeight: "700",
                        fontSize: "13px",
                        cursor: "pointer"
                      }}
                    >
                      {num} books / page
                    </button>
                  ))}
                </div>
              </div>

              {/* Auto Scroll on Pagination */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "14px 16px",
                  backgroundColor: "#FAF7F2",
                  borderRadius: "12px",
                  border: "1px solid #EADBCE"
                }}
              >
                <div>
                  <h4 style={{ margin: "0 0 2px 0", fontSize: "13.5px", fontWeight: "700", color: "#3E2723" }}>
                    Auto-Scroll to Top on Page Switch
                  </h4>
                  <p style={{ margin: 0, fontSize: "12px", color: "#8C7768" }}>
                    Smoothly scroll catalog page to top when changing results page
                  </p>
                </div>
                <label className="settings-toggle-switch">
                  <input
                    type="checkbox"
                    checked={settings.autoScrollTop}
                    onChange={() => handleToggle("autoScrollTop")}
                  />
                  <span className="settings-toggle-slider"></span>
                </label>
              </div>
            </div>
          )}

          {/* TAB 2: READING & DISPLAY */}
          {activeTab === "display" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {/* Accessible Reading Font */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "14px 16px",
                  backgroundColor: "#FAF7F2",
                  borderRadius: "12px",
                  border: "1px solid #EADBCE"
                }}
              >
                <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                  <div
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "8px",
                      backgroundColor: "rgba(111, 78, 55, 0.1)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#6F4E37"
                    }}
                  >
                    <Type size={18} />
                  </div>
                  <div>
                    <h4 style={{ margin: "0 0 2px 0", fontSize: "13.5px", fontWeight: "700", color: "#3E2723" }}>
                      Comfortable Large Reading Font
                    </h4>
                    <p style={{ margin: 0, fontSize: "12px", color: "#8C7768" }}>
                      Enlarges body and book detail text for relaxed viewing
                    </p>
                  </div>
                </div>
                <label className="settings-toggle-switch">
                  <input
                    type="checkbox"
                    checked={settings.largeText}
                    onChange={() => handleToggle("largeText")}
                  />
                  <span className="settings-toggle-slider"></span>
                </label>
              </div>

              {/* High Contrast Borders */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "14px 16px",
                  backgroundColor: "#FAF7F2",
                  borderRadius: "12px",
                  border: "1px solid #EADBCE"
                }}
              >
                <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                  <div
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "8px",
                      backgroundColor: "rgba(111, 78, 55, 0.1)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#6F4E37"
                    }}
                  >
                    <Eye size={18} />
                  </div>
                  <div>
                    <h4 style={{ margin: "0 0 2px 0", fontSize: "13.5px", fontWeight: "700", color: "#3E2723" }}>
                      Enhanced Card Outlines
                    </h4>
                    <p style={{ margin: 0, fontSize: "12px", color: "#8C7768" }}>
                      Adds distinct borders to catalog cards for improved visual separation
                    </p>
                  </div>
                </div>
                <label className="settings-toggle-switch">
                  <input
                    type="checkbox"
                    checked={settings.highContrastCards}
                    onChange={() => handleToggle("highContrastCards")}
                  />
                  <span className="settings-toggle-slider"></span>
                </label>
              </div>

              {/* System Note */}
              <div
                style={{
                  padding: "12px 14px",
                  backgroundColor: "#FAF7F2",
                  borderRadius: "10px",
                  border: "1px dashed #DCC7AA",
                  fontSize: "12px",
                  color: "#6D4C41",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px"
                }}
              >
                <Info size={16} style={{ flexShrink: 0 }} />
                <span>
                  Portal interface uses the official Capitol Public Library warm parchment color palette designed for optimal readability.
                </span>
              </div>
            </div>
          )}

          {/* TAB 3: POLICIES & RULES */}
          {activeTab === "policies" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div
                style={{
                  backgroundColor: "#FAF7F2",
                  borderRadius: "12px",
                  padding: "16px",
                  border: "1px solid #EADBCE"
                }}
              >
                <h4 style={{ margin: "0 0 10px 0", fontSize: "14px", fontWeight: "800", color: "#3E2723" }}>
                  Misamis Oriental Provincial Capitol Public Library Policies
                </h4>
                <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "12.5px", color: "#5D4037", display: "flex", flexDirection: "column", gap: "8px" }}>
                  <li>
                    <strong>CDO Residency Requirement:</strong> Patrons must be verified residents or students in Cagayan de Oro City.
                  </li>
                  <li>
                    <strong>Borrowing Limit:</strong> Maximum of 3 books checked out concurrently per patron account.
                  </li>
                  <li>
                    <strong>Loan Period:</strong> General collection books may be borrowed for 7 to 14 calendar days.
                  </li>
                  <li>
                    <strong>Care of Materials:</strong> Patrons are financially responsible for lost, defaced, or damaged materials.
                  </li>
                </ul>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "14px 16px",
                  backgroundColor: "#FAF7F2",
                  borderRadius: "12px",
                  border: "1px solid #EADBCE"
                }}
              >
                <div>
                  <h4 style={{ margin: "0 0 2px 0", fontSize: "13.5px", fontWeight: "700", color: "#3E2723" }}>
                    Full Agreement & Policies Document
                  </h4>
                  <p style={{ margin: 0, fontSize: "12px", color: "#8C7768" }}>
                    Review the complete library terms and borrowing privileges agreement
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAgreementModal(true)}
                  style={{
                    padding: "8px 14px",
                    borderRadius: "8px",
                    backgroundColor: "#6F4E37",
                    color: "#ffffff",
                    border: "none",
                    fontSize: "12.5px",
                    fontWeight: "700",
                    cursor: "pointer",
                    whiteSpace: "nowrap"
                  }}
                >
                  View Agreement
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div
          style={{
            padding: "16px 22px",
            borderTop: "1px solid #EADBCE",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            backgroundColor: "#FAF7F2"
          }}
        >
          <button
            type="button"
            onClick={handleReset}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "8px 14px",
              borderRadius: "8px",
              border: "1px solid #DCC7AA",
              backgroundColor: "transparent",
              color: "#8C7768",
              fontSize: "12.5px",
              fontWeight: "600",
              cursor: "pointer"
            }}
          >
            <RotateCcw size={14} />
            <span>Reset Defaults</span>
          </button>

          <div style={{ display: "flex", gap: "10px" }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: "8px 16px",
                borderRadius: "8px",
                border: "1px solid #DCC7AA",
                backgroundColor: "#ffffff",
                color: "#5D4037",
                fontSize: "12.5px",
                fontWeight: "600",
                cursor: "pointer"
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "8px 18px",
                borderRadius: "8px",
                border: "none",
                backgroundColor: saveSuccess ? "#16a34a" : "#6F4E37",
                color: "#ffffff",
                fontSize: "12.5px",
                fontWeight: "700",
                cursor: "pointer",
                transition: "background-color 0.2s"
              }}
            >
              {saveSuccess ? (
                <>
                  <Check size={15} />
                  <span>Saved!</span>
                </>
              ) : (
                <span>Save Preferences</span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Embedded Agreement Modal if opened */}
      <LibraryAgreementModal
        isOpen={showAgreementModal}
        onClose={() => setShowAgreementModal(false)}
      />
    </div>
  );

  return createPortal(modalContent, document.body);
}

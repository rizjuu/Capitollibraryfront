import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  X,
  ShieldCheck,
  BookOpen,
  FileText,
  AlertCircle,
  CheckCircle2,
  Printer,
  UserCheck,
  Clock,
  ArrowRight
} from "lucide-react";
import { LIBRARY_POLICIES_AND_AGREEMENT } from "../utils/libraryDetails";

const formatClauseTitle = (title) => String(title || "").replace(/^\d+\.\s*/, "");

const QUICK_BORROWING_HIGHLIGHTS = [
  {
    icon: UserCheck,
    label: "Who Can Borrow",
    value: "CDO Residents & Students",
    note: "Upload your PhilSys National ID or valid Student ID when signing up."
  },
  {
    icon: BookOpen,
    label: "How Many & How Long",
    value: "3 Books • 7 Days",
    note: "Extend once for 7 more days if no one else has reserved the book."
  },
  {
    icon: Clock,
    label: "Late Return Fee",
    value: "₱5.00 per Book / Day",
    note: "Receive an SMS reminder 2 days before your due date."
  },
  {
    icon: CheckCircle2,
    label: "Book Care & In-Library Use",
    value: "Keep Books Clean & Safe",
    note: "Reference, Filipiniana, Theses & Periodicals are for in-library reading only."
  }
];

export default function LibraryAgreementModal({
  isOpen,
  onClose,
  onAccept = null,
  initialTab = "borrowing",
  actionButton = null
}) {
  const [activeTab, setActiveTab] = useState(initialTab === "rules" ? "rules" : "borrowing");

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab === "rules" ? "rules" : "borrowing");
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const activeItems =
    activeTab === "borrowing"
      ? LIBRARY_POLICIES_AND_AGREEMENT.borrowingAgreement
      : LIBRARY_POLICIES_AND_AGREEMENT.generalRules;

  const modalContent = (
    <div
      className="policy-modal-backdrop"
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(35, 24, 20, 0.72)",
        backdropFilter: "blur(6px)",
        WebkitBackdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 10000,
        padding: "16px",
        overflowY: "auto"
      }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="library-policy-modal-title"
    >
      <div
        className="policy-modal-card"
        style={{
          backgroundColor: "#FFFDF7",
          border: "1px solid #DCC7AA",
          borderRadius: "22px",
          maxWidth: "880px",
          width: "100%",
          maxHeight: "90vh",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 28px 70px -15px rgba(35, 24, 20, 0.52)",
          color: "#4B3832",
          position: "relative",
          overflow: "hidden"
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          style={{
            padding: "22px 28px 18px",
            borderBottom: "1px solid #EFE4D6",
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: "16px",
            background: "linear-gradient(180deg, #FDF9F3 0%, #FFFDF7 100%)"
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px", minWidth: 0 }}>
            <div
              style={{
                width: "46px",
                height: "46px",
                borderRadius: "13px",
                background: "linear-gradient(145deg, #6F4E37, #4B3832)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#F5E6CA",
                flexShrink: 0,
                boxShadow: "0 6px 14px rgba(75, 56, 50, 0.25)"
              }}
            >
              <ShieldCheck size={24} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: "11.5px",
                  textTransform: "uppercase",
                  letterSpacing: "1.1px",
                  color: "#8C7768",
                  fontWeight: 700
                }}
              >
                {LIBRARY_POLICIES_AND_AGREEMENT.governingLaw}
              </div>
              <h3
                id="library-policy-modal-title"
                style={{
                  margin: "3px 0 0",
                  fontSize: "1.3rem",
                  fontWeight: 800,
                  color: "#3E2723",
                  lineHeight: 1.25
                }}
              >
                Library Policy &amp; Book Borrowing Agreement
              </h3>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
            <button
              type="button"
              onClick={handlePrint}
              style={{
                background: "#FAF7F2",
                border: "1px solid #DCC7AA",
                borderRadius: "9px",
                padding: "8px 13px",
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                fontSize: "13px",
                fontWeight: 600,
                cursor: "pointer",
                color: "#6F4E37",
                transition: "all 0.15s ease"
              }}
              title="Print Policy"
            >
              <Printer size={16} />
              <span>Print</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              style={{
                background: "#FAF7F2",
                border: "1px solid #DCC7AA",
                borderRadius: "50%",
                width: "36px",
                height: "36px",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                color: "#8C7768",
                transition: "all 0.15s ease"
              }}
              aria-label="Close modal"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Segmented Tab Switcher */}
        <div
          role="tablist"
          aria-label="Library Policy Sections"
          style={{
            display: "flex",
            flexWrap: "wrap",
            borderBottom: "1px solid #EFE4D6",
            padding: "12px 28px",
            backgroundColor: "#FAF7F2",
            gap: "8px"
          }}
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "borrowing"}
            onClick={() => setActiveTab("borrowing")}
            style={{
              padding: "9px 16px",
              borderRadius: "999px",
              border: activeTab === "borrowing" ? "1px solid #6F4E37" : "1px solid #DCC7AA",
              background: activeTab === "borrowing" ? "#6F4E37" : "#FFFDF7",
              fontWeight: 700,
              color: activeTab === "borrowing" ? "#FFFDF7" : "#6F4E37",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "13.5px",
              transition: "all 0.16s ease"
            }}
          >
            <BookOpen size={15} />
            <span>Borrowing Agreement</span>
            <span
              style={{
                fontSize: "11px",
                fontWeight: 800,
                padding: "1px 7px",
                borderRadius: "999px",
                background: activeTab === "borrowing" ? "rgba(255, 253, 247, 0.22)" : "rgba(111, 78, 55, 0.12)",
                color: activeTab === "borrowing" ? "#FFFDF7" : "#6F4E37"
              }}
            >
              {LIBRARY_POLICIES_AND_AGREEMENT.borrowingAgreement.length}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "rules"}
            onClick={() => setActiveTab("rules")}
            style={{
              padding: "9px 16px",
              borderRadius: "999px",
              border: activeTab === "rules" ? "1px solid #6F4E37" : "1px solid #DCC7AA",
              background: activeTab === "rules" ? "#6F4E37" : "#FFFDF7",
              fontWeight: 700,
              color: activeTab === "rules" ? "#FFFDF7" : "#6F4E37",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "13.5px",
              transition: "all 0.16s ease"
            }}
          >
            <FileText size={15} />
            <span>General House Rules</span>
            <span
              style={{
                fontSize: "11px",
                fontWeight: 800,
                padding: "1px 7px",
                borderRadius: "999px",
                background: activeTab === "rules" ? "rgba(255, 253, 247, 0.22)" : "rgba(111, 78, 55, 0.12)",
                color: activeTab === "rules" ? "#FFFDF7" : "#6F4E37"
              }}
            >
              {LIBRARY_POLICIES_AND_AGREEMENT.generalRules.length}
            </span>
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div
          style={{
            padding: "24px 28px",
            overflowY: "auto",
            flex: 1,
            lineHeight: "1.65"
          }}
        >
          {/* Quick Borrowing Summary Strip */}
          {activeTab === "borrowing" && (
            <div
              style={{
                background: "linear-gradient(155deg, #4B3832 0%, #372823 100%)",
                color: "#FFFDF7",
                borderRadius: "16px",
                padding: "18px 20px",
                marginBottom: "20px",
                border: "1px solid rgba(220, 199, 170, 0.28)",
                boxShadow: "0 12px 28px rgba(54, 40, 35, 0.16)"
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "10px",
                  marginBottom: "14px"
                }}
              >
                <div>
                  <h4 style={{ margin: 0, fontSize: "15.5px", fontWeight: 800, color: "#FFFDF7" }}>
                    Quick Borrowing Summary
                  </h4>
                  <p style={{ margin: "2px 0 0", fontSize: "12.5px", color: "#E7D6BE", textAlign: "left" }}>
                    Visiting and reading in the library is free for everyone. Sign up with a verified CDO or Misamis Oriental ID to borrow books.
                  </p>
                </div>
                <span
                  style={{
                    fontSize: "11px",
                    fontWeight: 800,
                    letterSpacing: "0.7px",
                    textTransform: "uppercase",
                    padding: "4px 10px",
                    borderRadius: "999px",
                    background: "rgba(245, 230, 202, 0.14)",
                    border: "1px solid rgba(245, 230, 202, 0.28)",
                    color: "#F5E6CA",
                    whiteSpace: "nowrap"
                  }}
                >
                  RA No. 7743 • {LIBRARY_POLICIES_AND_AGREEMENT.effectiveYear}
                </span>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
                  gap: "10px"
                }}
              >
                {QUICK_BORROWING_HIGHLIGHTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "10px",
                        padding: "10px 12px",
                        borderRadius: "11px",
                        background: "rgba(255, 253, 247, 0.06)",
                        border: "1px solid rgba(220, 199, 170, 0.16)"
                      }}
                    >
                      <div
                        style={{
                          width: "30px",
                          height: "30px",
                          borderRadius: "8px",
                          background: "rgba(245, 230, 202, 0.14)",
                          color: "#F5E6CA",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                          marginTop: "2px"
                        }}
                      >
                        <Icon size={15} />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: "10.5px",
                            fontWeight: 800,
                            textTransform: "uppercase",
                            letterSpacing: "0.7px",
                            color: "#DCC7AA"
                          }}
                        >
                          {item.label}
                        </div>
                        <div style={{ fontSize: "13.5px", fontWeight: 800, color: "#FFFDF7", lineHeight: 1.3 }}>
                          {item.value}
                        </div>
                        <div style={{ fontSize: "11.5px", color: "#D8C5AE", lineHeight: 1.4, marginTop: "2px" }}>
                          {item.note}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Context Notice */}
          <div
            style={{
              backgroundColor: "#FAF7F2",
              borderLeft: "4px solid #6F4E37",
              borderRadius: "0 12px 12px 0",
              padding: "14px 18px",
              marginBottom: "20px",
              display: "flex",
              gap: "12px",
              alignItems: "flex-start"
            }}
          >
            {activeTab === "borrowing" ? (
              <AlertCircle size={20} color="#6F4E37" style={{ flexShrink: 0, marginTop: "2px" }} />
            ) : (
              <BookOpen size={20} color="#6F4E37" style={{ flexShrink: 0, marginTop: "2px" }} />
            )}
            <div>
              <h4 style={{ margin: "0 0 4px", fontSize: "14px", fontWeight: 700, color: "#3E2723" }}>
                {activeTab === "borrowing"
                  ? "Cagayan de Oro (CDO) Residency & ID Check"
                  : "Visiting the Capitol Public Library"}
              </h4>
              <p style={{ margin: 0, fontSize: "13px", color: "#5D443B", textAlign: "left" }}>
                {activeTab === "borrowing"
                  ? "Under provincial rules and Republic Act No. 7743, you can borrow books to take home if you live in Cagayan de Oro City or study in a CDO school. New accounts need a National ID (PhilSys) or valid Student ID checked by the library administrator."
                  : "The Misamis Oriental Provincial Capitol Public Library is open Monday to Friday, 8:00 AM to 5:00 PM. Entry is free for everyone. Please keep reading rooms quiet and respect fellow readers."}
              </p>
            </div>
          </div>

          {/* Editorial Clause List */}
          <div style={{ display: "flex", flexDirection: "column" }}>
            {activeItems.map((item, idx) => (
              <div
                key={item.id}
                style={{
                  padding: "18px 4px",
                  borderBottom: idx < activeItems.length - 1 ? "1px solid #EFE4D6" : "none",
                  display: "grid",
                  gridTemplateColumns: "36px 1fr",
                  gap: "14px",
                  alignItems: "start"
                }}
              >
                <span
                  style={{
                    fontFamily: "var(--font-mono, monospace)",
                    fontSize: "13px",
                    fontWeight: 800,
                    color: "#6F4E37",
                    backgroundColor: "#F5E6CA",
                    borderRadius: "8px",
                    width: "34px",
                    height: "30px",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginTop: "2px"
                  }}
                >
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: "6px",
                      flexWrap: "wrap",
                      gap: "8px"
                    }}
                  >
                    <h4 style={{ margin: 0, fontSize: "15px", fontWeight: 700, color: "#3E2723" }}>
                      {formatClauseTitle(item.title)}
                    </h4>
                    <span
                      style={{
                        fontSize: "11px",
                        fontWeight: 700,
                        backgroundColor: "#F5E6CA",
                        color: "#6F4E37",
                        padding: "3px 10px",
                        borderRadius: "20px",
                        textTransform: "uppercase",
                        letterSpacing: "0.4px"
                      }}
                    >
                      {item.badge}
                    </span>
                  </div>
                  <p
                    style={{
                      margin: "0 0 10px",
                      fontSize: "13.5px",
                      color: "#6F4E37",
                      fontWeight: 600,
                      textAlign: "left"
                    }}
                  >
                    {item.summary}
                  </p>
                  <ul
                    style={{
                      margin: 0,
                      paddingLeft: "18px",
                      fontSize: "13px",
                      color: "#4B3832",
                      borderLeft: "2px solid #E8D9C5",
                      marginLeft: "2px"
                    }}
                  >
                    {item.details.map((detail, dIdx) => (
                      <li key={dIdx} style={{ marginBottom: "6px", textAlign: "left" }}>
                        {detail}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Modal Footer */}
        <div
          style={{
            padding: "16px 28px",
            borderTop: "1px solid #EFE4D6",
            backgroundColor: "#FAF7F2",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "12px"
          }}
        >
          <div style={{ fontSize: "12.5px", color: "#8C7768", display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
            <CheckCircle2 size={16} color="#6F4E37" />
            <span>
              Official rules under Republic Act No. 7743 • Need help?{" "}
              <a href="mailto:library@misamisoriental.gov.ph" style={{ color: "#6F4E37", fontWeight: 700 }}>
                library@misamisoriental.gov.ph
              </a>
            </span>
          </div>

          <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
            {actionButton && (
              <button
                type="button"
                onClick={actionButton.onClick}
                style={{
                  backgroundColor: "#6F4E37",
                  color: "#FFFDF7",
                  border: "none",
                  borderRadius: "9px",
                  padding: "9px 18px",
                  fontSize: "13.5px",
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  boxShadow: "0 4px 12px rgba(111, 78, 55, 0.25)"
                }}
              >
                <span>{actionButton.label}</span>
                <ArrowRight size={15} />
              </button>
            )}
            {onAccept && (
              <button
                type="button"
                onClick={() => {
                  onAccept();
                  onClose();
                }}
                style={{
                  backgroundColor: "#6F4E37",
                  color: "#FFFDF7",
                  border: "none",
                  borderRadius: "9px",
                  padding: "9px 20px",
                  fontSize: "13.5px",
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  boxShadow: "0 4px 12px rgba(111, 78, 55, 0.28)"
                }}
              >
                <CheckCircle2 size={16} />
                <span>I Understand &amp; Agree</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              style={{
                backgroundColor: onAccept || actionButton ? "transparent" : "#4B3832",
                color: onAccept || actionButton ? "#6F4E37" : "#FFFDF7",
                border: onAccept || actionButton ? "1px solid #DCC7AA" : "none",
                borderRadius: "9px",
                padding: "9px 18px",
                fontSize: "13.5px",
                fontWeight: 600,
                cursor: "pointer"
              }}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}

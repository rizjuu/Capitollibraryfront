import React, { useState } from "react";
import {
  X,
  ShieldCheck,
  BookOpen,
  FileText,
  AlertCircle,
  CheckCircle2,
  Clock,
  MapPin,
  ExternalLink,
  Printer
} from "lucide-react";
import { LIBRARY_POLICIES_AND_AGREEMENT } from "../utils/libraryDetails";

export default function LibraryAgreementModal({ isOpen, onClose, onAccept = null, accepted = false }) {
  const [activeTab, setActiveTab] = useState("borrowing"); // "borrowing" | "rules"

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="policy-modal-backdrop"
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(15, 23, 42, 0.75)",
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
    >
      <div
        className="policy-modal-card"
        style={{
          backgroundColor: "#FFFDF7",
          border: "1px solid #DCC7AA",
          borderRadius: "20px",
          maxWidth: "880px",
          width: "100%",
          maxHeight: "90vh",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 28px 70px -15px rgba(43, 30, 26, 0.5)",
          color: "#4B3832",
          position: "relative",
          overflow: "hidden"
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          style={{
            padding: "24px 28px 18px",
            borderBottom: "1px solid #EFE4D6",
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            background: "linear-gradient(180deg, #FDF9F3 0%, #FFFDF7 100%)"
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: "46px",
                height: "46px",
                borderRadius: "12px",
                backgroundColor: "#2E5A27",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#F5E6CA",
                flexShrink: 0,
                boxShadow: "0 4px 12px rgba(46, 90, 39, 0.25)"
              }}
            >
              <ShieldCheck size={26} />
            </div>
            <div>
              <div style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "1.2px", color: "#8C7768", fontWeight: 700 }}>
                {LIBRARY_POLICIES_AND_AGREEMENT.governingLaw}
              </div>
              <h3 style={{ margin: "2px 0 0", fontSize: "1.35rem", fontWeight: 800, color: "#2E5A27" }}>
                Library Policy &amp; Book Borrowing Agreement
              </h3>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <button
              type="button"
              onClick={handlePrint}
              style={{
                background: "#FAF7F2",
                border: "1px solid #DCC7AA",
                borderRadius: "8px",
                padding: "8px 12px",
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

        {/* Tab Switcher */}
        <div
          style={{
            display: "flex",
            borderBottom: "1px solid #EFE4D6",
            padding: "0 28px",
            backgroundColor: "#FAF7F2",
            gap: "8px"
          }}
        >
          <button
            type="button"
            onClick={() => setActiveTab("borrowing")}
            style={{
              padding: "12px 18px",
              border: "none",
              borderBottom: activeTab === "borrowing" ? "3px solid #2E5A27" : "3px solid transparent",
              background: "transparent",
              fontWeight: activeTab === "borrowing" ? 700 : 500,
              color: activeTab === "borrowing" ? "#2E5A27" : "#8C7768",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "14px",
              transition: "all 0.15s ease"
            }}
          >
            <BookOpen size={16} />
            <span>Book Borrowing Policy &amp; Agreement</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("rules")}
            style={{
              padding: "12px 18px",
              border: "none",
              borderBottom: activeTab === "rules" ? "3px solid #2E5A27" : "3px solid transparent",
              background: "transparent",
              fontWeight: activeTab === "rules" ? 700 : 500,
              color: activeTab === "rules" ? "#2E5A27" : "#8C7768",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "14px",
              transition: "all 0.15s ease"
            }}
          >
            <FileText size={16} />
            <span>General Library Rules &amp; House Conduct</span>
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
          {activeTab === "borrowing" ? (
            <div>
              {/* Highlight Notice */}
              <div
                style={{
                  backgroundColor: "rgba(46, 90, 39, 0.08)",
                  border: "1px solid rgba(46, 90, 39, 0.25)",
                  borderRadius: "12px",
                  padding: "16px 20px",
                  marginBottom: "24px",
                  display: "flex",
                  gap: "14px",
                  alignItems: "flex-start"
                }}
              >
                <AlertCircle size={22} color="#2E5A27" style={{ flexShrink: 0, marginTop: "2px" }} />
                <div>
                  <h4 style={{ margin: "0 0 4px", fontSize: "14.5px", fontWeight: 700, color: "#2E5A27" }}>
                    Cagayan de Oro (CDO) Residency &amp; ID Verification Requirement
                  </h4>
                  <p style={{ margin: 0, fontSize: "13.5px", color: "#4B3832" }}>
                    Under provincial ordinance and library regulations, book borrowing is granted exclusively to verified
                    residents and currently enrolled students of Cagayan de Oro City. Every new patron account requires
                    government ID (PhilSys National ID) or valid Student ID verification and approval by the System Administrator.
                  </p>
                </div>
              </div>

              {/* Sections list */}
              <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                {LIBRARY_POLICIES_AND_AGREEMENT.borrowingAgreement.map((item, idx) => (
                  <div
                    key={item.id}
                    style={{
                      border: "1px solid #EFE4D6",
                      borderRadius: "14px",
                      padding: "18px 22px",
                      backgroundColor: "#FFFFFF",
                      boxShadow: "0 2px 8px rgba(75, 56, 50, 0.04)"
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px", flexWrap: "wrap", gap: "8px" }}>
                      <h4 style={{ margin: 0, fontSize: "15px", fontWeight: 700, color: "#2E5A27" }}>
                        {item.title}
                      </h4>
                      <span
                        style={{
                          fontSize: "11px",
                          fontWeight: 700,
                          backgroundColor: "#F5E6CA",
                          color: "#6F4E37",
                          padding: "3px 10px",
                          borderRadius: "20px",
                          textTransform: "uppercase"
                        }}
                      >
                        {item.badge}
                      </span>
                    </div>
                    <p style={{ margin: "0 0 10px", fontSize: "13.5px", color: "#6F4E37", fontWeight: 500 }}>
                      {item.summary}
                    </p>
                    <ul style={{ margin: 0, paddingLeft: "20px", fontSize: "13px", color: "#4B3832" }}>
                      {item.details.map((detail, dIdx) => (
                        <li key={dIdx} style={{ marginBottom: "6px" }}>{detail}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div>
              {/* General Rules Content */}
              <div
                style={{
                  backgroundColor: "rgba(111, 78, 55, 0.08)",
                  border: "1px solid rgba(111, 78, 55, 0.22)",
                  borderRadius: "12px",
                  padding: "16px 20px",
                  marginBottom: "24px",
                  display: "flex",
                  gap: "14px",
                  alignItems: "flex-start"
                }}
              >
                <BookOpen size={22} color="#6F4E37" style={{ flexShrink: 0, marginTop: "2px" }} />
                <div>
                  <h4 style={{ margin: "0 0 4px", fontSize: "14.5px", fontWeight: 700, color: "#6F4E37" }}>
                    Provincial Public Library General Code of Conduct
                  </h4>
                  <p style={{ margin: 0, fontSize: "13.5px", color: "#4B3832" }}>
                    The Misamis Oriental Provincial Capitol Public Library operates Monday to Friday, 8:00 AM to 5:00 PM.
                    All visitors are welcomed free of charge. Please respect our learning sanctuary and the silence of your fellow readers.
                  </p>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                {LIBRARY_POLICIES_AND_AGREEMENT.generalRules.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      border: "1px solid #EFE4D6",
                      borderRadius: "14px",
                      padding: "18px 22px",
                      backgroundColor: "#FFFFFF",
                      boxShadow: "0 2px 8px rgba(75, 56, 50, 0.04)"
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px", flexWrap: "wrap", gap: "8px" }}>
                      <h4 style={{ margin: 0, fontSize: "15px", fontWeight: 700, color: "#2E5A27" }}>
                        {item.title}
                      </h4>
                      <span
                        style={{
                          fontSize: "11px",
                          fontWeight: 700,
                          backgroundColor: "#F5E6CA",
                          color: "#6F4E37",
                          padding: "3px 10px",
                          borderRadius: "20px",
                          textTransform: "uppercase"
                        }}
                      >
                        {item.badge}
                      </span>
                    </div>
                    <p style={{ margin: "0 0 10px", fontSize: "13.5px", color: "#6F4E37", fontWeight: 500 }}>
                      {item.summary}
                    </p>
                    <ul style={{ margin: 0, paddingLeft: "20px", fontSize: "13px", color: "#4B3832" }}>
                      {item.details.map((detail, dIdx) => (
                        <li key={dIdx} style={{ marginBottom: "6px" }}>{detail}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}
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
          <div style={{ fontSize: "12.5px", color: "#8C7768", display: "flex", alignItems: "center", gap: "6px" }}>
            <CheckCircle2 size={16} color="#2E5A27" />
            <span>Official Policy established under RA 7743 • Misamis Oriental Provincial Library</span>
          </div>

          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            {onAccept && (
              <button
                type="button"
                onClick={() => {
                  onAccept();
                  onClose();
                }}
                style={{
                  backgroundColor: "#2E5A27",
                  color: "#FFFFFF",
                  border: "none",
                  borderRadius: "8px",
                  padding: "9px 20px",
                  fontSize: "13.5px",
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  boxShadow: "0 4px 12px rgba(46, 90, 39, 0.25)"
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
                backgroundColor: onAccept ? "transparent" : "#2E5A27",
                color: onAccept ? "#6F4E37" : "#FFFFFF",
                border: onAccept ? "1px solid #DCC7AA" : "none",
                borderRadius: "8px",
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
}

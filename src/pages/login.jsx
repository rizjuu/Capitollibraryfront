import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import { X, ShieldCheck, Upload, FileCheck, CheckCircle2, AlertCircle, Camera, Check } from "lucide-react";
import "./Login.css";
import LibraryAgreementModal from "../components/LibraryAgreementModal";

const CDO_BARANGAYS = [
  "Barangay 1 (Poblacion)", "Barangay 2", "Barangay 3", "Barangay 4", "Barangay 5",
  "Barangay 6", "Barangay 7", "Barangay 8", "Barangay 9", "Barangay 10",
  "Barangay 11", "Barangay 12", "Barangay 13", "Barangay 14", "Barangay 15",
  "Barangay 16", "Barangay 17", "Barangay 18", "Barangay 19", "Barangay 20",
  "Barangay 21", "Barangay 22", "Barangay 23", "Barangay 24", "Barangay 25",
  "Barangay 26", "Barangay 27", "Barangay 28", "Barangay 29", "Barangay 30",
  "Barangay 31", "Barangay 32", "Barangay 33", "Barangay 34", "Barangay 35",
  "Barangay 36", "Barangay 37", "Barangay 38", "Barangay 39", "Barangay 40",
  "Agusan", "Baikingon", "Balubal", "Balulang", "Bayabas", "Bayanga", "Besigan",
  "Bonbon", "Bugo", "Bulua", "Camaman-an", "Canitoan", "Carmen", "Consolacion",
  "Cugman", "Dansolihon", "F.S. Catanico", "Gusa", "Indahag", "Iponan",
  "Kauswagan", "Lapasan", "Lumbia", "Macabalan", "Macasandig", "Mambuaya",
  "Nazareth", "Pagalungan", "Pagatpat", "Patag", "Pigcarangan", "Puerto",
  "Puntod", "San Simon", "Tablon", "Taglimao", "Tagpangi", "Tignapoloan",
  "Tuburan", "Tumpagon", "Other CDO Barangay / Misamis Oriental"
];

function Login({ overlay = false }) {
  const navigate = useNavigate();
  const { user, login } = useAuth();

  const closeLogin = () => navigate("/", { replace: true });

  useEffect(() => {
    if (!user) return;
    if (user.role === "patron") {
      navigate("/patron", { replace: true });
    }
  }, [user, navigate]);

  // Show session terminated alert if redirected from another device login
  const [sessionAlert, setSessionAlert] = useState("");
  useEffect(() => {
    const alert = sessionStorage.getItem("session_terminated_alert");
    if (alert) {
      sessionStorage.removeItem("session_terminated_alert");
      setSessionAlert(alert);
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        closeLogin();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Login form state
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [signupFirstName, setSignupFirstName] = useState("");
  const [signupLastName, setSignupLastName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirmPassword, setSignupConfirmPassword] = useState("");
  const [signupStep, setSignupStep] = useState(1);
  const [signupCode, setSignupCode] = useState("");

  // Patron signup extended fields (ID verification, CDO residency & Policy agreement)
  const [signupPhone, setSignupPhone] = useState("");
  const [signupPatronType, setSignupPatronType] = useState("resident");
  const [signupSchool, setSignupSchool] = useState("");
  const [signupYearLevel, setSignupYearLevel] = useState("");
  const [signupCdoBarangay, setSignupCdoBarangay] = useState("Nazareth");
  const [signupAddressStreet, setSignupAddressStreet] = useState("");
  const [signupIdType, setSignupIdType] = useState("national_id");
  const [signupIdNumber, setSignupIdNumber] = useState("");
  const [signupIdPhoto, setSignupIdPhoto] = useState("");
  const [signupIdFileName, setSignupIdFileName] = useState("");
  const [signupAgreementAccepted, setSignupAgreementAccepted] = useState(false);
  const [showPolicyModal, setShowPolicyModal] = useState(false);
  const [googleAuthData, setGoogleAuthData] = useState(null);

  const handleIdPhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file (JPEG, PNG, or WEBP) for your ID.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("ID image size must not exceed 8MB.");
      return;
    }
    setError("");
    setSignupIdFileName(file.name);
    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      setSignupIdPhoto(uploadEvent.target.result);
    };
    reader.readAsDataURL(file);
  };

  // Forgot password flow state
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [forgotStep, setForgotStep] = useState(1); // 1: request code, 2: reset password, 3: success
  const [forgotIdentifier, setForgotIdentifier] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [forgotCooldown, setForgotCooldown] = useState(0);

  // Countdown timer for forgot password cooldown
  useEffect(() => {
    if (forgotCooldown <= 0) return;
    const timer = setInterval(() => {
      setForgotCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [forgotCooldown]);

  const formatCooldown = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}h ${m}m ${s}s`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
  };

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/patron-login", {
        username,
        password
      });

      const { token, user: loggedUser } = response.data;
      login(loggedUser, token, true);
      navigate("/patron", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Invalid username or password. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRequestSignupCode = async (e) => {
    if (e) e.preventDefault();
    setError("");
    setSuccessMessage("");
    setLoading(true);
    try {
      const response = await api.post("/auth/patron-register", {
        firstName: signupFirstName.trim(),
        lastName: signupLastName.trim(),
        email: signupEmail.trim()
      });
      setSignupCode("");
      setSignupStep(4);
      setSuccessMessage(response.data.message || "Verification code sent. Check your email.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not send a verification code. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleStep1Next = (e) => {
    e.preventDefault();
    setError("");
    if (!signupFirstName.trim() || !signupLastName.trim()) {
      setError("Please enter your first and last name.");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!signupEmail.trim() || !emailRegex.test(signupEmail.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!signupPhone.trim()) {
      setError("Please enter your mobile phone number for borrowing notifications.");
      return;
    }
    if (!googleAuthData) {
      if (signupPassword.length < 8) {
        setError("Password must be at least 8 characters long.");
        return;
      }
      if (signupPassword !== signupConfirmPassword) {
        setError("Passwords do not match. Please re-enter your password.");
        return;
      }
    }
    setSignupStep(2);
  };

  const handleStep2Next = (e) => {
    e.preventDefault();
    setError("");
    if (!signupAddressStreet.trim()) {
      setError("Please enter your street address / subdivision in Cagayan de Oro City.");
      return;
    }
    if (signupPatronType === "student" && !signupSchool.trim()) {
      setError("Please specify your school in Cagayan de Oro City / Misamis Oriental.");
      return;
    }
    setSignupStep(3);
  };

  const handleStep3Submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!signupIdNumber.trim()) {
      setError(`Please enter your valid ${signupIdType === "national_id" ? "National ID (PhilSys)" : "Student ID"} number.`);
      return;
    }
    if (!signupAgreementAccepted) {
      setError("You must review and accept the Library Policies & Book Borrowing Agreement to continue.");
      return;
    }

    if (googleAuthData) {
      setLoading(true);
      try {
        const fullCdoAddress = `${signupAddressStreet.trim()}, Barangay ${signupCdoBarangay}, Cagayan de Oro City`;
        const response = await api.post("/auth/google-login", {
          credential: googleAuthData.credential,
          phone: signupPhone.trim(),
          address: fullCdoAddress,
          patronType: signupPatronType,
          school: signupPatronType === "student" ? signupSchool.trim() : "",
          yearLevel: signupPatronType === "student" ? signupYearLevel.trim() : "",
          idType: signupIdType,
          idNumber: signupIdNumber.trim(),
          idPhoto: signupIdPhoto,
          agreementAccepted: signupAgreementAccepted
        });

        const { token, user: registeredUser } = response.data;
        login(registeredUser, token, true);
        navigate("/patron", { replace: true });
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Failed to complete Google patron registration. Please try again."
        );
      } finally {
        setLoading(false);
      }
      return;
    }

    await handleRequestSignupCode();
  };

  const handleVerifySignupCode = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const fullCdoAddress = `${signupAddressStreet.trim()}, Barangay ${signupCdoBarangay}, Cagayan de Oro City`;
      const response = await api.post("/auth/patron-register/verify", {
        email: signupEmail.trim(),
        code: signupCode.trim(),
        password: signupPassword,
        phone: signupPhone.trim(),
        address: fullCdoAddress,
        patronType: signupPatronType,
        school: signupPatronType === "student" ? signupSchool.trim() : "",
        yearLevel: signupPatronType === "student" ? signupYearLevel.trim() : "",
        idType: signupIdType,
        idNumber: signupIdNumber.trim(),
        idPhoto: signupIdPhoto,
        agreementAccepted: signupAgreementAccepted
      });

      const { token, user: registeredUser } = response.data;
      login(registeredUser, token, true);
      navigate("/patron", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Email verification failed. Please check the code and try again."
      );
    } finally {
      setLoading(false);
    }
  };
  const handleRequestResetCode = async (e) => {
    if (e) e.preventDefault();
    if (forgotCooldown > 0) return;
    setError("");
    setSuccessMessage("");
    setLoading(true);

    try {
      const response = await api.post("/auth/forgot-password", {
        identifier: forgotIdentifier
      });

      let msg = response.data.message || "Verification code sent.";
      if (response.data.devCode) {
        msg += ` Code: ${response.data.devCode}`;
      }
      setSuccessMessage(msg);
      setForgotStep(2);
    } catch (err) {
      const respData = err.response?.data;
      if (err.response?.status === 429 && respData?.retryAfterMs) {
        setForgotCooldown(Math.ceil(respData.retryAfterMs / 1000));
      }
      setError(
        respData?.message ||
        "Failed to request password reset code. Please check your username/email."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match. Please re-enter.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/auth/reset-password", {
        identifier: forgotIdentifier,
        code: resetCode,
        newPassword
      });

      setSuccessMessage(response.data.message || "Password successfully reset!");
      setForgotStep(3);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to reset password. Please verify the code and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/google-login", {
        credential: credentialResponse.credential
      });

      if (response.data.requiresVerification) {
        const { googleUser } = response.data;
        setGoogleAuthData(googleUser);
        setSignupEmail(googleUser.email || "");
        if (googleUser.name) {
          const parts = googleUser.name.trim().split(" ");
          setSignupFirstName(parts[0] || "");
          setSignupLastName(parts.slice(1).join(" ") || "");
        }
        setIsSignUp(true);
        setSignupStep(2); // Jump straight to CDO Residency step!
        setSuccessMessage("Google account connected! Please confirm your CDO residency and ID verification details to complete your account.");
        return;
      }

      const { token, user: loggedUser } = response.data;
      login(loggedUser, token, true);
      navigate("/patron", { replace: true });
    } catch (err) {
      const serverMsg = err.response?.data?.message;
      const detail = err.response?.data?.error;
      const displayMsg = detail && !serverMsg?.includes(detail)
        ? `${serverMsg}: ${detail}`
        : (serverMsg || "Google sign-in failed. Please try again.");
      setError(displayMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleError = () => {
    setError("Google sign-in was cancelled or failed. Please try again.");
  };

  return (
    <div
      className={`login-page${overlay ? " login-overlay" : ""}`}
      role={overlay ? "dialog" : undefined}
      aria-modal={overlay ? "true" : undefined}
      aria-label={overlay ? (isSignUp ? "Library sign up" : "Library sign in") : undefined}
      onClick={overlay ? closeLogin : undefined}
    >
      <div className={`login-modal${isSignUp ? " login-modal-signup" : ""}`} onClick={(event) => event.stopPropagation()}>
        <button
          type="button"
          className="login-close-button"
          onClick={closeLogin}
          aria-label={isSignUp ? "Close sign up" : "Close sign in"}
          title={isSignUp ? "Close sign up" : "Close sign in"}
        >
          <X size={20} />
        </button>

        <div className="login-card-brand">
          <img
            src="/logo.webp"
            alt="Misamis Oriental Provincial Capitol Public Library logo"
            className="login-card-logo"
          />
          <div className="login-card-brand-text">
            <span className="brand-sub">MISAMIS ORIENTAL</span>
            <strong className="brand-title">Provincial Capitol Public Library</strong>
          </div>
        </div>

        <div className="login-container">
          {!isForgotPassword ? (
            isSignUp ? (
              <>
                {/* Step Progress Wizard Bar */}
                <div className="signup-wizard-progress" role="progressbar" aria-valuenow={signupStep} aria-valuemin={1} aria-valuemax={googleAuthData ? 3 : 4}>
                  <button
                    type="button"
                    className={`wizard-step-node ${signupStep >= 1 ? "active" : ""} ${signupStep > 1 || googleAuthData ? "completed" : ""}`}
                    onClick={() => signupStep > 1 && setSignupStep(1)}
                    disabled={signupStep === 1}
                    title="Step 1: Account Details"
                  >
                    <div className="wizard-step-circle">
                      {signupStep > 1 || googleAuthData ? <Check size={13} strokeWidth={3} /> : "1"}
                    </div>
                    <span className="wizard-step-label">{googleAuthData ? "Google Account" : "Account"}</span>
                  </button>

                  <div className={`wizard-step-line ${signupStep > 1 || googleAuthData ? "completed" : ""}`} />

                  <button
                    type="button"
                    className={`wizard-step-node ${signupStep >= 2 ? "active" : ""} ${signupStep > 2 ? "completed" : ""}`}
                    onClick={() => signupStep > 2 && setSignupStep(2)}
                    disabled={signupStep <= 2}
                    title="Step 2: CDO Residency"
                  >
                    <div className="wizard-step-circle">
                      {signupStep > 2 ? <Check size={13} strokeWidth={3} /> : "2"}
                    </div>
                    <span className="wizard-step-label">Residency</span>
                  </button>

                  <div className={`wizard-step-line ${signupStep > 2 ? "completed" : ""}`} />

                  <button
                    type="button"
                    className={`wizard-step-node ${signupStep >= 3 ? "active" : ""} ${signupStep > 3 ? "completed" : ""}`}
                    onClick={() => signupStep > 3 && setSignupStep(3)}
                    disabled={signupStep <= 3}
                    title="Step 3: ID & Terms"
                  >
                    <div className="wizard-step-circle">
                      {signupStep > 3 ? <Check size={13} strokeWidth={3} /> : "3"}
                    </div>
                    <span className="wizard-step-label">ID &amp; Terms</span>
                  </button>

                  {!googleAuthData && (
                    <>
                      <div className={`wizard-step-line ${signupStep >= 4 ? "completed" : ""}`} />

                      <div className={`wizard-step-node ${signupStep === 4 ? "active" : ""}`} title="Step 4: Email Verification">
                        <div className="wizard-step-circle">4</div>
                        <span className="wizard-step-label">Verify</span>
                      </div>
                    </>
                  )}
                </div>

                {/* Step Title & Subtitle */}
                <h2 className="login-title">
                  {signupStep === 1 && (googleAuthData ? "Patron Account Details" : "Create Patron Account")}
                  {signupStep === 2 && "CDO Residency & Location"}
                  {signupStep === 3 && "ID Verification & Policies"}
                  {signupStep === 4 && "Verify Your Email"}
                </h2>

                <p className="login-description">
                  {signupStep === 1 && (googleAuthData ? "Step 1 of 3: Confirm your account details and mobile phone number." : "Step 1 of 4: Enter your basic contact information and create your password.")}
                  {signupStep === 2 && (googleAuthData ? "Step 2 of 3: Confirm your residency or student enrollment within Cagayan de Oro City." : "Step 2 of 4: Confirm your residency or student enrollment within Cagayan de Oro City.")}
                  {signupStep === 3 && (googleAuthData ? "Step 3 of 3: Provide your National ID or Student ID and accept the borrowing agreement." : "Step 3 of 4: Provide your National ID or Student ID and review library borrowing agreements.")}
                  {signupStep === 4 && `Step 4 of 4: Enter the 6-digit confirmation code sent to ${signupEmail}. The code expires in 10 minutes.`}
                </p>

                {error && <div className="login-error" role="alert">{error}</div>}
                {successMessage && <div className="login-success" role="status">{successMessage}</div>}

                {/* STEP 1: PERSONAL & CONTACT DETAILS */}
                {signupStep === 1 && (
                  <form onSubmit={handleStep1Next} className="signup-step-form">
                    {googleAuthData && (
                      <div className="google-patron-badge">
                        <div className="google-patron-badge-left">
                          <img
                            src={googleAuthData.avatar || "/logo.webp"}
                            alt="Google profile"
                            className="google-patron-avatar"
                          />
                          <div>
                            <span className="google-patron-tag">Connected with Google</span>
                            <strong className="google-patron-email">{googleAuthData.email}</strong>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="google-patron-cancel"
                          onClick={() => {
                            setGoogleAuthData(null);
                            setSignupPassword("");
                            setSignupConfirmPassword("");
                            setError("");
                            setSuccessMessage("");
                          }}
                        >
                          Change
                        </button>
                      </div>
                    )}

                    <div className="signup-row-2col">
                      <div>
                        <label htmlFor="signup-first-name">First name *</label>
                        <input
                          id="signup-first-name"
                          type="text"
                          placeholder="e.g. Maria"
                          value={signupFirstName}
                          onChange={(e) => setSignupFirstName(e.target.value)}
                          autoComplete="given-name"
                          maxLength={80}
                          required
                          autoFocus
                        />
                      </div>
                      <div>
                        <label htmlFor="signup-last-name">Last name *</label>
                        <input
                          id="signup-last-name"
                          type="text"
                          placeholder="e.g. Santos"
                          value={signupLastName}
                          onChange={(e) => setSignupLastName(e.target.value)}
                          autoComplete="family-name"
                          maxLength={80}
                          required
                        />
                      </div>
                    </div>

                    <div className="signup-row-2col">
                      <div>
                        <label htmlFor="signup-email">Email address *</label>
                        <input
                          id="signup-email"
                          type="email"
                          placeholder="name@example.com"
                          value={signupEmail}
                          onChange={(e) => setSignupEmail(e.target.value)}
                          autoComplete="email"
                          maxLength={254}
                          readOnly={Boolean(googleAuthData)}
                          required
                        />
                      </div>
                      <div>
                        <label htmlFor="signup-phone">Mobile Phone Number *</label>
                        <input
                          id="signup-phone"
                          type="tel"
                          placeholder="0917 123 4567"
                          value={signupPhone}
                          onChange={(e) => setSignupPhone(e.target.value)}
                          autoComplete="tel"
                          maxLength={20}
                          required
                        />
                      </div>
                    </div>

                    {!googleAuthData && (
                      <div className="signup-row-2col">
                        <div>
                          <label htmlFor="signup-password">Password (min. 8 chars) *</label>
                          <div className="password-wrapper">
                            <input
                              id="signup-password"
                              type={showPassword ? "text" : "password"}
                              placeholder="At least 8 characters"
                              value={signupPassword}
                              onChange={(e) => setSignupPassword(e.target.value)}
                              autoComplete="new-password"
                              maxLength={72}
                              minLength={8}
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                              {showPassword ? "◉" : "◌"}
                            </button>
                          </div>
                        </div>
                        <div>
                          <label htmlFor="signup-confirm-password">Confirm password *</label>
                          <input
                            id="signup-confirm-password"
                            type={showPassword ? "text" : "password"}
                            placeholder="Re-enter your password"
                            value={signupConfirmPassword}
                            onChange={(e) => setSignupConfirmPassword(e.target.value)}
                            autoComplete="new-password"
                            maxLength={72}
                            minLength={8}
                            required
                          />
                        </div>
                      </div>
                    )}

                    <button
                      type="submit"
                      className="login-submit-btn full-width"
                      style={{ marginTop: "14px" }}
                    >
                      Next: CDO Residency &rarr;
                    </button>

                    <p className="auth-switch">
                      Already have an account?{" "}
                      <button
                        type="button"
                        onClick={() => {
                          setIsSignUp(false);
                          setSignupStep(1);
                          setGoogleAuthData(null);
                          setError("");
                          setSuccessMessage("");
                        }}
                      >
                        Sign in
                      </button>
                    </p>

                    {!googleAuthData && (
                      <>
                        <div className="login-divider">
                          <span>or sign up with Google</span>
                        </div>

                        <div className="google-button-wrapper">
                          <GoogleLogin
                            onSuccess={handleGoogleSuccess}
                            onError={handleGoogleError}
                            size="large"
                            width="380"
                            text="continue_with"
                            shape="rectangular"
                            logo_alignment="left"
                            theme="outline"
                          />
                        </div>
                      </>
                    )}
                  </form>
                )}

                {/* STEP 2: CAGAYAN DE ORO RESIDENCY */}
                {signupStep === 2 && (
                  <form onSubmit={handleStep2Next} className="signup-step-form">
                    {googleAuthData && (
                      <div className="google-patron-badge">
                        <div className="google-patron-badge-left">
                          <img
                            src={googleAuthData.avatar || "/logo.webp"}
                            alt="Google profile"
                            className="google-patron-avatar"
                          />
                          <div>
                            <span className="google-patron-tag">Verified by Google</span>
                            <strong className="google-patron-email">{googleAuthData.email}</strong>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="google-patron-cancel"
                          onClick={() => {
                            setGoogleAuthData(null);
                            setSignupStep(1);
                          }}
                          title="Switch to standard account"
                        >
                          Change
                        </button>
                      </div>
                    )}

                    <label style={{ marginBottom: "6px", display: "block" }}>Patron Classification in CDO *</label>
                    <div className="signup-patron-type-toggle">
                      <label className="signup-type-option">
                        <input
                          type="radio"
                          name="patronType"
                          value="resident"
                          checked={signupPatronType === "resident"}
                          onChange={() => setSignupPatronType("resident")}
                        />
                        <span>CDO Resident</span>
                      </label>
                      <label className="signup-type-option">
                        <input
                          type="radio"
                          name="patronType"
                          value="student"
                          checked={signupPatronType === "student"}
                          onChange={() => setSignupPatronType("student")}
                        />
                        <span>Student in CDO</span>
                      </label>
                    </div>

                    {signupPatronType === "student" && (
                      <div className="signup-row-2col" style={{ marginTop: "8px" }}>
                        <div>
                          <label htmlFor="signup-school">School / University in CDO *</label>
                          <input
                            id="signup-school"
                            type="text"
                            placeholder="e.g. Xavier University, USTP, Liceo"
                            value={signupSchool}
                            onChange={(e) => setSignupSchool(e.target.value)}
                            required
                            autoFocus
                          />
                        </div>
                        <div>
                          <label htmlFor="signup-year-level">Year / Grade Level</label>
                          <input
                            id="signup-year-level"
                            type="text"
                            placeholder="e.g. 2nd Year College"
                            value={signupYearLevel}
                            onChange={(e) => setSignupYearLevel(e.target.value)}
                          />
                        </div>
                      </div>
                    )}

                    <div className="signup-row-2col" style={{ marginTop: "8px" }}>
                      <div>
                        <label htmlFor="signup-barangay">CDO Barangay *</label>
                        <select
                          id="signup-barangay"
                          value={signupCdoBarangay}
                          onChange={(e) => setSignupCdoBarangay(e.target.value)}
                          className="signup-select"
                          required
                        >
                          {CDO_BARANGAYS.map((brgy) => (
                            <option key={brgy} value={brgy}>{brgy}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="signup-street">Street Address / Subdivision *</label>
                        <input
                          id="signup-street"
                          type="text"
                          placeholder="e.g. 12th St., Nazareth"
                          value={signupAddressStreet}
                          onChange={(e) => setSignupAddressStreet(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div className="wizard-nav-row" style={{ marginTop: "16px" }}>
                      <button
                        type="button"
                        className="wizard-btn-back"
                        onClick={() => {
                          setError("");
                          setSignupStep(1);
                        }}
                      >
                        &larr; Back
                      </button>
                      <button
                        type="submit"
                        className="login-submit-btn flex-1"
                      >
                        Next: ID Verification &rarr;
                      </button>
                    </div>
                  </form>
                )}

                {/* STEP 3: ID VERIFICATION & POLICY AGREEMENT */}
                {signupStep === 3 && (
                  <form onSubmit={handleStep3Submit} className="signup-step-form">
                    {googleAuthData && (
                      <div className="google-patron-badge">
                        <div className="google-patron-badge-left">
                          <img
                            src={googleAuthData.avatar || "/logo.webp"}
                            alt="Google profile"
                            className="google-patron-avatar"
                          />
                          <div>
                            <span className="google-patron-tag">Verified by Google</span>
                            <strong className="google-patron-email">{googleAuthData.email}</strong>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="google-patron-cancel"
                          onClick={() => {
                            setGoogleAuthData(null);
                            setSignupStep(1);
                          }}
                          title="Switch to standard account"
                        >
                          Change
                        </button>
                      </div>
                    )}

                    <div className="signup-row-2col">
                      <div>
                        <label htmlFor="signup-id-type">Select ID Type *</label>
                        <select
                          id="signup-id-type"
                          value={signupIdType}
                          onChange={(e) => setSignupIdType(e.target.value)}
                          className="signup-select"
                          required
                        >
                          <option value="national_id">Philippine National ID (PhilSys)</option>
                          <option value="student_id">Student ID (CDO School/University)</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="signup-id-number">
                          {signupIdType === "national_id" ? "PhilSys Card Number *" : "Student ID Number *"}
                        </label>
                        <input
                          id="signup-id-number"
                          type="text"
                          placeholder={signupIdType === "national_id" ? "e.g. 1234-5678-9012-3456" : "e.g. 2024-00123"}
                          value={signupIdNumber}
                          onChange={(e) => setSignupIdNumber(e.target.value)}
                          required
                          autoFocus
                        />
                      </div>
                    </div>

                    {/* ID Photo Upload */}
                    <div className="signup-id-upload-area">
                      <label className="signup-upload-label">
                        Upload ID Card Photo / Scanned Copy
                      </label>
                      <div className="signup-upload-box">
                        <input
                          type="file"
                          id="id-upload-input"
                          accept="image/*"
                          onChange={handleIdPhotoUpload}
                          style={{ display: "none" }}
                        />
                        {signupIdPhoto ? (
                          <div className="signup-photo-preview-box">
                            <img src={signupIdPhoto} alt="Uploaded ID preview" className="signup-photo-thumbnail" />
                            <div className="signup-photo-info">
                              <span className="signup-photo-name">{signupIdFileName || "ID Photo Attached"}</span>
                              <span className="signup-photo-badge">Ready for Admin Review</span>
                              <button
                                type="button"
                                className="signup-photo-remove"
                                onClick={() => {
                                  setSignupIdPhoto("");
                                  setSignupIdFileName("");
                                }}
                              >
                                Remove &amp; Choose Another
                              </button>
                            </div>
                          </div>
                        ) : (
                          <label htmlFor="id-upload-input" className="signup-upload-dropzone">
                            <Upload size={22} color="#6F4E37" />
                            <span className="upload-main-text">Click to upload photo of your {signupIdType === "national_id" ? "National ID" : "Student ID"}</span>
                            <span className="upload-sub-text">PNG, JPG, or WEBP up to 8MB</span>
                          </label>
                        )}
                      </div>
                      <p className="field-hint">The Administrator will inspect your ID to confirm CDO residency before activating borrow privileges.</p>
                    </div>

                    {/* LIBRARY POLICY & BORROWING AGREEMENT */}
                    <div className="signup-agreement-box">
                      <label className="signup-checkbox-label">
                        <input
                          type="checkbox"
                          checked={signupAgreementAccepted}
                          onChange={(e) => setSignupAgreementAccepted(e.target.checked)}
                          required
                        />
                        <span>
                          I agree to the <strong>Capitol Public Library Policies &amp; Book Borrowing Agreement</strong>. I certify that I am a resident or student of CDO and details submitted are authentic.
                        </span>
                      </label>
                      <button
                        type="button"
                        className="signup-policy-link"
                        onClick={() => setShowPolicyModal(true)}
                      >
                        <FileCheck size={14} />
                        <span>Read Full Policy &amp; Agreement Terms</span>
                      </button>
                    </div>

                    <div className="wizard-nav-row" style={{ marginTop: "16px" }}>
                      <button
                        type="button"
                        className="wizard-btn-back"
                        onClick={() => {
                          setError("");
                          setSignupStep(2);
                        }}
                      >
                        &larr; Back
                      </button>
                      <button
                        type="submit"
                        className="login-submit-btn flex-1"
                        disabled={loading || !signupAgreementAccepted}
                      >
                        {loading
                          ? "Submitting for Review..."
                          : googleAuthData
                            ? "Complete Registration & Submit for Review →"
                            : "Send Verification Code →"}
                      </button>
                    </div>
                  </form>
                )}

                {/* STEP 4: EMAIL CONFIRMATION CODE */}
                {signupStep === 4 && (
                  <div className="signup-verification">
                    <form onSubmit={handleVerifySignupCode}>
                      <label htmlFor="signup-code">Email confirmation code</label>
                      <input
                        id="signup-code"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]{6}"
                        placeholder="Enter 6-digit code"
                        value={signupCode}
                        onChange={(e) => setSignupCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                        autoComplete="one-time-code"
                        maxLength={6}
                        required
                        autoFocus
                      />
                      <button
                        type="submit"
                        className="login-submit-btn full-width"
                        disabled={loading || signupCode.length !== 6}
                      >
                        {loading ? "Verifying..." : "Confirm Email & Create Account"}
                      </button>
                    </form>
                    <div className="signup-verification-actions">
                      <button
                        type="button"
                        className="back-to-login-link"
                        onClick={() => {
                          setSignupStep(3);
                          setSignupCode("");
                          setError("");
                          setSuccessMessage("");
                        }}
                      >
                        &larr; Edit sign-up details
                      </button>
                      <button
                        type="button"
                        className="back-to-login-link"
                        onClick={handleRequestSignupCode}
                        disabled={loading}
                      >
                        Resend code
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                <h2 className="login-title">Patron Sign In</h2>
                <p className="login-description">
                  Access your patron account, borrow records, and catalog reservations.
                </p>

                {sessionAlert && (
                  <div className="login-error" role="alert" style={{ background: "#fff3cd", color: "#856404", border: "1px solid #ffc107", borderRadius: "8px", padding: "10px 14px", marginBottom: "12px", fontSize: "0.92rem", display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ fontSize: "1.15em" }}>⚠️</span>
                    <span>{sessionAlert}</span>
                  </div>
                )}

                {error && <div className="login-error" role="alert">{error}</div>}

                <form onSubmit={handlePasswordLogin}>
                  <label htmlFor="login-username">Username</label>
                  <input
                    id="login-username"
                    type="text"
                    placeholder="Enter your username or email"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    autoFocus
                  />

                  <label htmlFor="login-password">Password</label>
                  <div className="password-wrapper">
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? "◉" : "◌"}
                    </button>
                  </div>

                  <div className="login-btn-row">
                    <button
                      type="submit"
                      className="login-submit-btn"
                      disabled={loading}
                    >
                      {loading ? "Logging in..." : "Login"}
                    </button>

                    <button
                      type="button"
                      className="forgot-password-link"
                      onClick={() => {
                        setIsForgotPassword(true);
                        setForgotStep(1);
                        setError("");
                        setSuccessMessage("");
                        setForgotIdentifier(username || "");
                      }}
                    >
                      Forgot password?
                    </button>
                  </div>
                </form>

                <div className="login-divider">
                  <span>or continue with Google</span>
                </div>

                <div className="google-button-wrapper">
                  <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={handleGoogleError}
                    size="large"
                    width="380"
                    text="continue_with"
                    shape="rectangular"
                    logo_alignment="left"
                    theme="outline"
                  />
                </div>
                <p className="auth-switch">
                  New to the library?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setIsSignUp(true);
                      setError("");
                    }}
                  >
                    Create an account
                  </button>
                </p>
              </>
            )
          ) : (
              <div className="forgot-password-container">
                <h2 className="login-title">Reset Password</h2>
                <p className="login-description">
                  {forgotStep === 1
                    ? "Enter your registered username or email to receive a password reset verification code."
                    : forgotStep === 2
                      ? "Enter the 6-digit verification code sent to your account and choose a new password."
                      : "Your password has been successfully reset."}
                </p>

                {error && <div className="login-error">{error}</div>}
                {successMessage && <div className="login-success">{successMessage}</div>}

                {forgotStep === 1 && (
                  <form onSubmit={handleRequestResetCode}>
                    <label htmlFor="forgot-identifier">Username or Email</label>
                    <input
                      id="forgot-identifier"
                      type="text"
                      placeholder="Enter username or email address"
                      value={forgotIdentifier}
                      onChange={(e) => setForgotIdentifier(e.target.value)}
                      required
                      autoFocus
                    />

                    <div className="forgot-actions-row">
                      <button
                        type="submit"
                        className="login-submit-btn"
                        disabled={loading || forgotCooldown > 0}
                      >
                        {loading ? "Sending..." : forgotCooldown > 0 ? `Try again in ${formatCooldown(forgotCooldown)}` : "Send Verification Code"}
                      </button>

                      <button
                        type="button"
                        className="back-to-login-link"
                        onClick={() => {
                          setIsForgotPassword(false);
                          setError("");
                          setSuccessMessage("");
                        }}
                      >
                        Back to Login
                      </button>
                    </div>
                  </form>
                )}

                {forgotStep === 2 && (
                  <form onSubmit={handleResetPassword}>
                    <label htmlFor="reset-code">6-Digit Verification Code</label>
                    <input
                      id="reset-code"
                      type="text"
                      placeholder="e.g. 482910"
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value.trim())}
                      maxLength={6}
                      required
                      autoFocus
                    />

                    <label htmlFor="new-password">New Password</label>
                    <div className="password-wrapper">
                      <input
                        id="new-password"
                        type={showPassword ? "text" : "password"}
                        placeholder="At least 6 characters"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? "◉" : "◌"}
                      </button>
                    </div>

                    <label htmlFor="confirm-password">Confirm New Password</label>
                    <input
                      id="confirm-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Re-type new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />

                    <div className="forgot-actions-row">
                      <button
                        type="submit"
                        className="login-submit-btn"
                        disabled={loading}
                      >
                        {loading ? "Saving..." : "Update Password"}
                      </button>

                      <button
                        type="button"
                        className="back-to-login-link"
                        onClick={() => {
                          setIsForgotPassword(false);
                          setForgotStep(1);
                          setError("");
                          setSuccessMessage("");
                        }}
                      >
                        Back to Login
                      </button>
                    </div>

                    <div className="resend-container">
                      <button
                        type="button"
                        className="resend-code-btn"
                        onClick={handleRequestResetCode}
                        disabled={loading}
                      >
                        Didn't receive code? Resend
                      </button>
                    </div>
                  </form>
                )}

                {forgotStep === 3 && (
                  <div className="reset-success-card">
                    <button
                      type="button"
                      className="login-submit-btn"
                      style={{ width: "100%", marginTop: "16px" }}
                      onClick={() => {
                        setIsForgotPassword(false);
                        setForgotStep(1);
                        setError("");
                        setSuccessMessage("");
                      }}
                    >
                      Back to Sign In
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Library Policies & Book Borrowing Agreement Modal */}
        <LibraryAgreementModal
          isOpen={showPolicyModal}
          onClose={() => setShowPolicyModal(false)}
          onAccept={() => setSignupAgreementAccepted(true)}
        />
      </div>
  );
}

export default Login;
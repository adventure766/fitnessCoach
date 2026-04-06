import { useEffect, useState } from "react";
import React from "react";
import { FcGoogle } from "react-icons/fc";
import { useNavigate, Link } from "react-router-dom";
import { MdEmail, MdLock, MdLogin } from "react-icons/md";
import { GiMuscleUp } from "react-icons/gi";
import { RiRobot2Line } from "react-icons/ri";
import { FaAppleAlt, FaBolt } from "react-icons/fa";
import { IoMailOutline } from "react-icons/io5";
import { MdArrowBack } from "react-icons/md";
import "./forms.css";
import SucessMessage from "../componenets/success";
import FailMessage from "../componenets/fail";
import { supabase } from "../supabase/connection.js";

const Login = () => {
  const navigate = useNavigate();

  // stage: "login" | "forgot" | "reset_sent"
  const [stage, setStage]           = useState("login");
  const [sucessShow, setShow]       = useState(false);
  const [failShow, setFailShow]     = useState(false);
  const [errorMsg, setErrorMsg]     = useState("");
  const [loading, setLoading]       = useState(false);
  const [unverified, setUnverified] = useState(false);
  const [resendLoading, setResendLoading]   = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendDone, setResendDone] = useState(false);
  const [resetCooldown, setResetCooldown]   = useState(0);
  const [user, setUser]   = useState({ email: "", password: "" });
  const [resetEmail, setResetEmail] = useState("");

  useEffect(() => {
    if (!sucessShow) return;
    const t = setTimeout(() => setShow(false), 3000);
    return () => clearTimeout(t);
  }, [sucessShow]);

  useEffect(() => {
    if (!failShow) return;
    const t = setTimeout(() => setFailShow(false), 4000);
    return () => clearTimeout(t);
  }, [failShow]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  useEffect(() => {
    if (resetCooldown <= 0) return;
    const t = setTimeout(() => setResetCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [resetCooldown]);

  // ── Login ──────────────────────────────────────────────────────
  const loginUser = async () => {
    if (loading) return;
    if (!user.email.trim() || !user.password.trim()) {
      setErrorMsg("Please enter your email and password.");
      setFailShow(true);
      return;
    }
    setLoading(true);
    setUnverified(false);

    const { error } = await supabase.auth.signInWithPassword({
      email:    user.email,
      password: user.password,
    });

    if (error) {
      if (error.message?.toLowerCase().includes("email not confirmed")) {
        setUnverified(true);
      } else {
        setErrorMsg(error.status === 429 ? "Too many attempts. Try again later." : error.message);
        setFailShow(true);
      }
    } else {
      setShow(true);
      setTimeout(() => navigate("/"), 1000);
    }

    setLoading(false);
  };

  // ── Resend verification ────────────────────────────────────────
  const resendVerification = async () => {
    if (resendLoading || resendCooldown > 0) return;
    setResendLoading(true);

    const { error } = await supabase.auth.resend({
      type:    "signup",
      email:   user.email,
      options: { emailRedirectTo: `${window.location.origin}/login` },
    });

    if (error) {
      setErrorMsg(error.message);
      setFailShow(true);
    } else {
      setResendDone(true);
      setResendCooldown(60);
    }
    setResendLoading(false);
  };

  // ── Send password reset ────────────────────────────────────────
  const sendResetEmail = async () => {
    if (loading) return;
    if (!resetEmail.trim()) {
      setErrorMsg("Please enter your email address.");
      setFailShow(true);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resetEmail)) {
      setErrorMsg("Please enter a valid email address.");
      setFailShow(true);
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.resetPasswordForEmail(resetEmail, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) {
      setErrorMsg(error.status === 429 ? "Too many attempts. Try again later." : error.message);
      setFailShow(true);
    } else {
      setStage("reset_sent");
      setResetCooldown(60);
    }

    setLoading(false);
  };

  const handleKey      = (e) => { if (e.key === "Enter") loginUser(); };
  const handleResetKey = (e) => { if (e.key === "Enter") sendResetEmail(); };

  // ── Left panel (shared) ────────────────────────────────────────
  const LeftPanel = () => (
    <div className="auth-left">
      <div className="auth-brand">
        <GiMuscleUp className="auth-brand-icon" />
        <span className="auth-brand-name">AI Fitness Coach</span>
      </div>
      <h1 className="auth-headline">
        Your personal<br /><span>AI-powered</span><br />fitness coach
      </h1>
      <p className="auth-desc">
        Get personalized workout plans, diet advice, and real-time coaching tailored to your goals and lifestyle.
      </p>
      <div className="auth-features">
        <div className="auth-feature-item">
          <div className="auth-feature-icon"><RiRobot2Line /></div>
          AI-powered personalized coaching
        </div>
        <div className="auth-feature-item">
          <div className="auth-feature-icon"><FaAppleAlt /></div>
          Custom diet & nutrition plans
        </div>
        <div className="auth-feature-item">
          <div className="auth-feature-icon"><FaBolt /></div>
          Adaptive workout programs
        </div>
      </div>
    </div>
  );

  // ── Forgot password form ───────────────────────────────────────
  if (stage === "forgot") {
    return (
      <div className="auth-page">
        <LeftPanel />
        <div className="auth-right">
          <button className="auth-back-btn" onClick={() => setStage("login")}>
            <MdArrowBack /> Back to Sign In
          </button>

          <h2 className="auth-form-title">Reset password</h2>
          <p className="auth-form-subtitle">
            Enter your email and we'll send you a reset link
          </p>

          <div className="auth-field">
            <label>Email Address</label>
            <div className="auth-input-wrap">
              <MdEmail className="auth-input-icon" />
              <input
                type="email"
                placeholder="you@example.com"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                onKeyDown={handleResetKey}
                autoFocus
              />
            </div>
          </div>

          <button className="auth-submit-btn" onClick={sendResetEmail} disabled={loading}>
            <MdEmail /> {loading ? "Sending..." : "Send Reset Link"}
          </button>

          <p className="auth-footer">
            Remembered it? <span
              onClick={() => setStage("login")}
              style={{ color: "var(--green-bright)", cursor: "pointer", fontWeight: 500 }}
            >
              Sign in
            </span>
          </p>
        </div>

        <FailMessage falseOrTrue={failShow} message={errorMsg} onClick={() => setFailShow(false)} />
      </div>
    );
  }

  // ── Reset email sent confirmation ──────────────────────────────
  if (stage === "reset_sent") {
    return (
      <div className="auth-page">
        <LeftPanel />
        <div className="auth-right">
          <div className="auth-verify-icon"><IoMailOutline /></div>
          <h2 className="auth-form-title">Check your inbox</h2>
          <p className="auth-form-subtitle">We sent a password reset link to</p>

          <div className="auth-verify-email">{resetEmail}</div>

          <div className="auth-verify-steps">
            <div className="auth-verify-step">
              <span className="auth-step-num">1</span>
              Open the email from AI Fitness Coach
            </div>
            <div className="auth-verify-step">
              <span className="auth-step-num">2</span>
              Click the "Reset Password" link
            </div>
            <div className="auth-verify-step">
              <span className="auth-step-num">3</span>
              Set your new password
            </div>
          </div>

          <button
            className="auth-submit-btn"
            onClick={sendResetEmail}
            disabled={loading || resetCooldown > 0}
          >
            <MdEmail />
            {resetCooldown > 0
              ? `Resend in ${resetCooldown}s`
              : loading ? "Sending..." : "Resend Reset Email"}
          </button>

          <p className="auth-footer" style={{ marginTop: 16 }}>
            <span
              onClick={() => { setStage("login"); setResetEmail(""); }}
              style={{ color: "var(--green-bright)", cursor: "pointer", fontWeight: 500 }}
            >
              Back to Sign In
            </span>
          </p>
        </div>

        <FailMessage falseOrTrue={failShow} message={errorMsg} onClick={() => setFailShow(false)} />
      </div>
    );
  }

  // ── Login form ─────────────────────────────────────────────────
  return (
    <div className="auth-page">
      <LeftPanel />

      <div className="auth-right">
        <h2 className="auth-form-title">Welcome back</h2>
        <p className="auth-form-subtitle">Sign in to continue your fitness journey</p>

        {unverified && (
          <div className="auth-unverified-banner">
            <div className="auth-unverified-title">
              <MdEmail /> Email not verified
            </div>
            <p className="auth-unverified-text">
              Please confirm your email before signing in.
              {resendDone && " A new confirmation email has been sent."}
            </p>
            <button
              className="auth-resend-btn"
              onClick={resendVerification}
              disabled={resendLoading || resendCooldown > 0}
            >
              {resendCooldown > 0
                ? `Resend in ${resendCooldown}s`
                : resendLoading ? "Sending..." : "Resend confirmation email"}
            </button>
          </div>
        )}

        <div className="auth-field">
          <label>Email Address</label>
          <div className="auth-input-wrap">
            <MdEmail className="auth-input-icon" />
            <input type="email" placeholder="you@example.com" value={user.email}
              onChange={(e) => setUser({ ...user, email: e.target.value })}
              onKeyDown={handleKey} />
          </div>
        </div>

        <div className="auth-field">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <label>Password</label>
            <button className="auth-forgot-link" onClick={() => {
              setResetEmail(user.email);
              setStage("forgot");
            }}>
              Forgot password?
            </button>
          </div>
          <div className="auth-input-wrap">
            <MdLock className="auth-input-icon" />
            <input type="password" placeholder="Enter your password" value={user.password}
              onChange={(e) => setUser({ ...user, password: e.target.value })}
              onKeyDown={handleKey} />
          </div>
        </div>

        <button className="auth-submit-btn" onClick={loginUser} disabled={loading}>
          <MdLogin /> {loading ? "Signing in..." : "Sign In"}
        </button>

        <div className="auth-divider">
          <div className="auth-divider-line" />
          <span>or continue with</span>
          <div className="auth-divider-line" />
        </div>

        <button className="auth-google-btn" onClick={() => supabase.auth.signInWithOAuth({ provider: "google" })}>
          <FcGoogle className="auth-google-icon" /> Continue with Google
        </button>

        <p className="auth-footer">
          Don't have an account? <Link to="/register">Create one</Link>
        </p>
      </div>

      <SucessMessage falseOrTrue={sucessShow} message="Login successful!" onClick={() => setShow(false)} />
      <FailMessage   falseOrTrue={failShow}   message={errorMsg}          onClick={() => setFailShow(false)} />
    </div>
  );
};

export default Login;

import { useState, useEffect } from "react";
import React from "react";
import { useNavigate } from "react-router-dom";
import { MdLock, MdCheckCircle } from "react-icons/md";
import { GiMuscleUp } from "react-icons/gi";
import "./forms.css";
import FailMessage from "../componenets/fail";
import { supabase } from "../supabase/connection.js";

const ResetPassword = () => {
  const navigate = useNavigate();
  const [password, setPassword]     = useState("");
  const [confirm, setConfirm]       = useState("");
  const [loading, setLoading]       = useState(false);
  const [done, setDone]             = useState(false);
  const [failShow, setFailShow]     = useState(false);
  const [errorMsg, setErrorMsg]     = useState("");
  const [sessionReady, setSessionReady] = useState(false);

  const getStrength = (pwd) => {
    if (!pwd) return null;
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    if (score <= 1) return { level: 1, label: "Weak",   color: "#e53935" };
    if (score === 2) return { level: 2, label: "Fair",   color: "#fb8c00" };
    if (score === 3) return { level: 3, label: "Good",   color: "#43a047" };
    return              { level: 4, label: "Strong", color: "rgb(8,200,8)" };
  };

  const strength = getStrength(password);

  // Supabase fires PASSWORD_RECOVERY event when user lands from reset link
  useEffect(() => {
    // Check if there's already a session with recovery type
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) setSessionReady(true);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || (event === "SIGNED_IN" && session)) {
        setSessionReady(true);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!failShow) return;
    const t = setTimeout(() => setFailShow(false), 4000);
    return () => clearTimeout(t);
  }, [failShow]);

  const handleReset = async () => {
    if (loading) return;

    if (!password.trim()) {
      setErrorMsg("Please enter a new password.");
      setFailShow(true);
      return;
    }
    if (password.length < 6) {
      setErrorMsg("Password must be at least 6 characters.");
      setFailShow(true);
      return;
    }
    if (password !== confirm) {
      setErrorMsg("Passwords do not match.");
      setFailShow(true);
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      setErrorMsg(error.message);
      setFailShow(true);
    } else {
      await supabase.auth.signOut(); // clear recovery session
      setDone(true);
      setTimeout(() => navigate("/login"), 3000);
    }

    setLoading(false);
  };

  // ── Success screen ─────────────────────────────────────────────
  if (done) {
    return (
      <div className="auth-page">
        <div className="auth-left">
          <div className="auth-brand">
            <GiMuscleUp className="auth-brand-icon" />
            <span className="auth-brand-name">AI Fitness Coach</span>
          </div>
          <h1 className="auth-headline">Password<br /><span>updated!</span></h1>
          <p className="auth-desc">Your password has been changed successfully. You can now sign in with your new password.</p>
        </div>
        <div className="auth-right" style={{ alignItems: "center", justifyContent: "center" }}>
          <div style={{ textAlign: "center" }}>
            <MdCheckCircle style={{ fontSize: 64, color: "var(--green-bright)", marginBottom: 16 }} />
            <h2 className="auth-form-title">Password changed!</h2>
            <p className="auth-form-subtitle">Redirecting you to sign in...</p>
          </div>
        </div>
      </div>
    );
  }

  // ── Invalid / expired link ─────────────────────────────────────
  if (!sessionReady) {
    return (
      <div className="auth-page">
        <div className="auth-left">
          <div className="auth-brand">
            <GiMuscleUp className="auth-brand-icon" />
            <span className="auth-brand-name">AI Fitness Coach</span>
          </div>
          <h1 className="auth-headline">Reset your<br /><span>password</span></h1>
        </div>
        <div className="auth-right">
          <div className="auth-verify-icon" style={{ color: "#ffa726" }}>
            <MdLock />
          </div>
          <h2 className="auth-form-title">Waiting for link...</h2>
          <p className="auth-form-subtitle">
            This page is only accessible via the password reset link sent to your email.
            If you arrived here directly, please request a new reset link.
          </p>
          <button className="auth-submit-btn" onClick={() => navigate("/login")} style={{ marginTop: 8 }}>
            Back to Sign In
          </button>
        </div>
      </div>
    );
  }

  // ── Reset form ─────────────────────────────────────────────────
  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-brand">
          <GiMuscleUp className="auth-brand-icon" />
          <span className="auth-brand-name">AI Fitness Coach</span>
        </div>
        <h1 className="auth-headline">Reset your<br /><span>password</span></h1>
        <p className="auth-desc">Choose a strong password to keep your account secure.</p>
      </div>

      <div className="auth-right">
        <h2 className="auth-form-title">Set new password</h2>
        <p className="auth-form-subtitle">Enter and confirm your new password below</p>

        <div className="auth-field">
          <label>New Password</label>
          <div className="auth-input-wrap">
            <MdLock className="auth-input-icon" />
            <input
              type="password"
              placeholder="Min. 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
            />
          </div>
          {strength && (
            <div className="pwd-strength">
              <div className="pwd-bars">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="pwd-bar"
                    style={{ background: i <= strength.level ? strength.color : "#2a2a2a" }} />
                ))}
              </div>
              <span style={{ color: strength.color }}>{strength.label}</span>
            </div>
          )}
        </div>

        <div className="auth-field">
          <label>Confirm Password</label>
          <div className="auth-input-wrap">
            <MdLock className="auth-input-icon" />
            <input
              type="password"
              placeholder="Repeat your password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleReset(); }}
              style={{ borderColor: confirm && confirm !== password ? "#ef5350" : "" }}
            />
          </div>
          {confirm && confirm !== password && (
            <span style={{ fontSize: 12, color: "#ef5350", marginTop: 4 }}>Passwords do not match</span>
          )}
        </div>

        <button className="auth-submit-btn" onClick={handleReset} disabled={loading}>
          <MdLock /> {loading ? "Updating..." : "Update Password"}
        </button>
      </div>

      <FailMessage falseOrTrue={failShow} message={errorMsg} onClick={() => setFailShow(false)} />
    </div>
  );
};

export default ResetPassword;

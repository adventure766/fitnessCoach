import { useEffect, useState } from "react";
import React from "react";
import { FcGoogle } from "react-icons/fc";
import { useNavigate, Link } from "react-router-dom";
import { MdEmail, MdLock, MdPhone, MdPersonAdd } from "react-icons/md";
import { FaUser } from "react-icons/fa";
import { GiMuscleUp } from "react-icons/gi";
import { RiRobot2Line } from "react-icons/ri";
import { FaAppleAlt, FaBolt } from "react-icons/fa";
import { IoMailOutline } from "react-icons/io5";
import "./forms.css";
import FailMessage from "../componenets/fail";
import { supabase } from "../supabase/connection.js";

const Registration = () => {
  const navigate  = useNavigate();
  const [stage, setStage]     = useState("form"); // "form" | "verify"
  const [failShow, setFailShow] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading]   = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [user, setUser] = useState({ name: "", email: "", password: "", phone: "" });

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

  const strength = getStrength(user.password);

  // Cooldown timer for resend button
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  useEffect(() => {
    if (!failShow) return;
    const t = setTimeout(() => setFailShow(false), 4000);
    return () => clearTimeout(t);
  }, [failShow]);

  const registerUser = async () => {
    if (loading) return;

    if (!user.name.trim() || !user.email.trim() || !user.password.trim()) {
      setErrorMsg("Please fill in all required fields.");
      setFailShow(true);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email)) {
      setErrorMsg("Please enter a valid email address.");
      setFailShow(true);
      return;
    }
    if (user.password.length < 6) {
      setErrorMsg("Password must be at least 6 characters.");
      setFailShow(true);
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.signUp({
      email:    user.email,
      password: user.password,
      options: {
        data:            { name: user.name, phone: user.phone },
        emailRedirectTo: `${window.location.origin}/login`,
      },
    });

    if (error) {
      setErrorMsg(error.status === 429 ? "Too many attempts. Try again later." : error.message);
      setFailShow(true);
    } else {
      setStage("verify");
    }

    setLoading(false);
  };

  const resendEmail = async () => {
    if (resendLoading || resendCooldown > 0) return;
    setResendLoading(true);

    const { error } = await supabase.auth.resend({
      type:  "signup",
      email: user.email,
      options: { emailRedirectTo: `${window.location.origin}/login` },
    });

    if (error) {
      setErrorMsg(error.message);
      setFailShow(true);
    } else {
      setResendCooldown(60); // 60s cooldown
    }

    setResendLoading(false);
  };

  // ── Verify screen ──────────────────────────────────────────────
  if (stage === "verify") {
    return (
      <div className="auth-page">
        <div className="auth-left">
          <div className="auth-brand">
            <GiMuscleUp className="auth-brand-icon" />
            <span className="auth-brand-name">AI Fitness Coach</span>
          </div>
          <h1 className="auth-headline">
            Almost<br /><span>there!</span>
          </h1>
          <p className="auth-desc">
            One last step — verify your email to activate your account and keep it secure.
          </p>
        </div>

        <div className="auth-right">
          <div className="auth-verify-icon"><IoMailOutline /></div>
          <h2 className="auth-form-title">Check your inbox</h2>
          <p className="auth-form-subtitle">
            We sent a confirmation link to
          </p>
          <div className="auth-verify-email">{user.email}</div>

          <div className="auth-verify-steps">
            <div className="auth-verify-step">
              <span className="auth-step-num">1</span>
              Open the email from AI Fitness Coach
            </div>
            <div className="auth-verify-step">
              <span className="auth-step-num">2</span>
              Click the confirmation link
            </div>
            <div className="auth-verify-step">
              <span className="auth-step-num">3</span>
              You'll be redirected back to sign in
            </div>
          </div>

          <button
            className="auth-submit-btn"
            onClick={resendEmail}
            disabled={resendLoading || resendCooldown > 0}
            style={{ marginTop: 8 }}
          >
            <MdEmail />
            {resendCooldown > 0
              ? `Resend in ${resendCooldown}s`
              : resendLoading
              ? "Sending..."
              : "Resend Email"}
          </button>

          <p className="auth-footer" style={{ marginTop: 16 }}>
            Wrong email? <span
              onClick={() => setStage("form")}
              style={{ color: "var(--green-bright)", cursor: "pointer", fontWeight: 500 }}
            >
              Go back
            </span>
          </p>

          <p className="auth-footer">
            Already confirmed? <Link to="/login">Sign in</Link>
          </p>
        </div>

        <FailMessage falseOrTrue={failShow} message={errorMsg} onClick={() => setFailShow(false)} />
      </div>
    );
  }

  // ── Registration form ──────────────────────────────────────────
  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-brand">
          <GiMuscleUp className="auth-brand-icon" />
          <span className="auth-brand-name">AI Fitness Coach</span>
        </div>
        <h1 className="auth-headline">
          Start your<br /><span>transformation</span><br />today
        </h1>
        <p className="auth-desc">
          Join thousands of users getting fit with AI-powered coaching. Set your goals, follow your plan, and track your progress.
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

      <div className="auth-right">
        <h2 className="auth-form-title">Create account</h2>
        <p className="auth-form-subtitle">Fill in your details to get started</p>

        <div className="auth-field">
          <label>Full Name</label>
          <div className="auth-input-wrap">
            <FaUser className="auth-input-icon" />
            <input type="text" placeholder="John Doe" value={user.name}
              onChange={(e) => setUser({ ...user, name: e.target.value })} />
          </div>
        </div>

        <div className="auth-field">
          <label>Email Address</label>
          <div className="auth-input-wrap">
            <MdEmail className="auth-input-icon" />
            <input type="email" placeholder="you@example.com" value={user.email}
              onChange={(e) => setUser({ ...user, email: e.target.value })} />
          </div>
        </div>

        <div className="auth-field">
          <label>Mobile Number</label>
          <div className="auth-input-wrap">
            <MdPhone className="auth-input-icon" />
            <input type="tel" placeholder="+91 00000 00000" value={user.phone}
              onChange={(e) => setUser({ ...user, phone: e.target.value })} />
          </div>
        </div>

        <div className="auth-field">
          <label>Password</label>
          <div className="auth-input-wrap">
            <MdLock className="auth-input-icon" />
            <input type="password" placeholder="Min. 6 characters" value={user.password}
              onChange={(e) => setUser({ ...user, password: e.target.value })} />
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

        <button className="auth-submit-btn" onClick={registerUser} disabled={loading}>
          <MdPersonAdd /> {loading ? "Creating account..." : "Create Account"}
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
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>

      <FailMessage falseOrTrue={failShow} message={errorMsg} onClick={() => setFailShow(false)} />
    </div>
  );
};

export default Registration;

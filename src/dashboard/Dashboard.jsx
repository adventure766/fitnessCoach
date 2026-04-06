import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "../supabase/connection";
import { GiMuscleUp, GiWeightScale, GiBodyHeight, GiNightSleep } from "react-icons/gi";
import { MdOutlineFitnessCenter, MdOutlineRestaurant, MdPublic, MdPerson } from "react-icons/md";
import { RiRobot2Line, RiDashboardLine } from "react-icons/ri";
import { FiLogOut, FiTarget } from "react-icons/fi";
import { FaBolt, FaFire, FaRunning, FaChartLine } from "react-icons/fa";
import { IoMdBody } from "react-icons/io";
import "./dashboard.css";
import PageLoader from "../components/PageLoader";
import ProgressForm from "./ProgressForm";
import ProgressList from "./ProgressList";
import ProgressChart from "./ProgressChart";
import { calculateBMI, getBMICategory, calculateBMR, calculateCalories } from "../utils/fitness";

// ── Helpers ──────────────────────────────────────────────────────
const isToday = (isoString) => {
  const d = new Date(isoString);
  const t = new Date();
  return d.getFullYear() === t.getFullYear() &&
         d.getMonth()    === t.getMonth()    &&
         d.getDate()     === t.getDate();
};

// ── Sub-components ────────────────────────────────────────────────
const StatCard = ({ icon, value, label }) => (
  <div className="dash-stat">
    <div className="dash-stat-icon">{icon}</div>
    <div className="dash-stat-value">{value}</div>
    <div className="dash-stat-label">{label}</div>
  </div>
);

const Card = ({ icon, title, children }) => (
  <div className="dash-card">
    <div className="dash-card-header">
      <div className="dash-card-icon">{icon}</div>
      <span className="dash-card-title">{title}</span>
    </div>
    {children}
  </div>
);

const Row = ({ icon, label, value }) => (
  <div className="dash-row">
    <span className="dash-row-label">{icon}{label}</span>
    <span className="dash-row-value">{value}</span>
  </div>
);

// ── Main Dashboard ────────────────────────────────────────────────
const Dashboard = ({ fitnessData: propFitness }) => {
  const navigate = useNavigate();
  const [profile, setProfile]         = useState(null);
  const [fitness, setFitness]         = useState(propFitness ?? null);
  const [loading, setLoading]         = useState(!propFitness);
  const [userId, setUserId]           = useState(null);
  const [logs, setLogs]               = useState([]);
  const [logsLoading, setLogsLoading] = useState(true);
  const [loggedToday, setLoggedToday] = useState(true); // optimistic — avoids flash

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { navigate("/login"); return; }
      setUserId(user.id);

      const fetches = [
        supabase.from("progress_logs")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: true }),
      ];

      if (!propFitness) {
        fetches.push(
          supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
          supabase.from("user_fitness_data").select("*").eq("user_id", user.id).maybeSingle()
        );
      }

      const results = await Promise.all(fetches);
      const logsData = results[0].data || [];
      setLogs(logsData);
      setLoggedToday(logsData.some(l => isToday(l.created_at)));
      setLogsLoading(false);

      if (!propFitness) {
        setProfile(results[1]?.data ?? null);
        setFitness(results[2]?.data ?? null);
        setLoading(false);
      }
    };

    init();
  }, [navigate, propFitness]);

  useEffect(() => {
    if (propFitness) setLoading(false);
  }, [propFitness]);

  const logout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const handleNewLog = (newLog) => {
    setLogs((prev) => [...prev, newLog]);
    setLoggedToday(true);
  };

  if (loading) return <PageLoader />;

  const bmi    = fitness ? calculateBMI(fitness.weight, fitness.height) : null;
  const bmiCat = bmi ? getBMICategory(Number(bmi)) : null;
  const bmr    = fitness ? calculateBMR(fitness.weight, fitness.height, fitness.age, fitness.gender) : null;
  const tdee   = fitness ? calculateCalories(bmr, fitness.activity_level) : null;
  const name   = profile?.name || fitness?.name || "User";

  // Latest logged weight for stat strip
  const sortedLogs   = [...logs].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  const latestLog    = sortedLogs[0];
  const latestWeight = latestLog?.weight ?? fitness?.weight ?? null;

  return (
    <div className="dash-layout">
      {/* Sidebar */}
      <aside className="dash-sidebar">
        <div className="dash-brand">
          <GiMuscleUp className="dash-brand-icon" />
          <span className="dash-brand-name">AI Fitness</span>
        </div>

        <div className="dash-nav-item active">
          <RiDashboardLine className="dash-nav-icon" /> Dashboard
        </div>

        <Link to="/chatbot" className="dash-nav-item">
          <RiRobot2Line className="dash-nav-icon" /> AI Coach
        </Link>

        <button className="dash-nav-logout" onClick={logout}>
          <FiLogOut /> Sign Out
        </button>
      </aside>

      {/* Main */}
      <main className="dash-main">
        {/* Header */}
        <div className="dash-header">
          <div className="dash-greeting">
            Good day, <span>{name}</span> 👋
          </div>
          <div className="dash-subtext">Here's your fitness overview</div>
        </div>

        {/* Stat Strip */}
        <div className="dash-stat-strip">
          <StatCard icon={<GiWeightScale />}         value={`${latestWeight ?? "—"} kg`}          label="Current Weight"  />
          <StatCard icon={<GiBodyHeight />}           value={`${fitness?.height ?? "—"} cm`}        label="Height"          />
          <StatCard icon={<FaFire />}                 value={`${tdee ?? "—"} kcal`}                 label="Daily Calories"  />
          <StatCard icon={<MdOutlineFitnessCenter />} value={`${fitness?.workout_days ?? "—"}x`}    label="Workouts / Week" />
        </div>

        {/* Cards Grid */}
        <div className="dash-grid">
          <Card icon={<MdPerson />} title="Basic Information">
            <Row icon={<MdPerson />}      label="Name"   value={name} />
            <Row icon={<IoMdBody />}      label="Age"    value={`${fitness?.age ?? "—"} yrs`} />
            <Row icon={<IoMdBody />}      label="Gender" value={fitness?.gender ? fitness.gender.charAt(0).toUpperCase() + fitness.gender.slice(1) : "—"} />
            <Row icon={<GiBodyHeight />}  label="Height" value={`${fitness?.height ?? "—"} cm`} />
            <Row icon={<GiWeightScale />} label="Weight" value={`${fitness?.weight ?? "—"} kg`} />
          </Card>

          <Card icon={<FaFire />} title="Body Metrics">
            <Row label="BMI" value={
              bmi ? (
                <span>
                  {bmi}
                  <span className="dash-bmi-badge" style={{ color: bmiCat.color, background: bmiCat.bg, border: `1px solid ${bmiCat.color}40` }}>
                    {bmiCat.label}
                  </span>
                </span>
              ) : "—"
            } />
            <Row label="BMR"                   value={bmr  ? `${bmr} kcal / day`  : "—"} />
            <Row label="Daily Calories (TDEE)" value={tdee ? `${tdee} kcal / day` : "—"} />
            <Row label="Target Weight"         value={fitness?.target_weight ? `${fitness.target_weight} kg` : "—"} />
          </Card>

          <Card icon={<FiTarget />} title="Fitness Goals">
            <Row label="Goal" value={
              fitness?.goal_type
                ? <span className="dash-goal-badge">{fitness.goal_type.replace("_", " ")}</span>
                : "—"
            } />
            <Row label="Target Weight" value={fitness?.target_weight ? `${fitness.target_weight} kg` : "—"} />
            <Row label="Timeline"      value={fitness?.timeline      ? `${fitness.timeline} weeks`   : "—"} />
            <Row label="Budget"        value={fitness?.budget        ? fitness.budget.charAt(0).toUpperCase() + fitness.budget.slice(1) : "—"} />
            <Row icon={<MdPublic />} label="Country" value={fitness?.country ?? "—"} />
          </Card>

          <Card icon={<FaRunning />} title="Lifestyle">
            <Row icon={<FaBolt />}                label="Activity Level"  value={fitness?.activity_level?.replace("_", " ") ?? "—"} />
            <Row icon={<MdOutlineFitnessCenter />} label="Workout Days"   value={fitness?.workout_days ? `${fitness.workout_days} days / week` : "—"} />
            <Row icon={<GiNightSleep />}           label="Sleep"          value={fitness?.sleep_hours  ? `${fitness.sleep_hours} hrs / night`  : "—"} />
            <Row icon={<MdOutlineRestaurant />}    label="Diet"           value={fitness?.diet_preference?.replace("_", " ") ?? "—"} />
            <Row label="Allergies"                value={fitness?.allergies || "None"} />
            <Row icon={<MdOutlineFitnessCenter />} label="Gym Access"    value={fitness?.gym_access ? fitness.gym_access.charAt(0).toUpperCase() + fitness.gym_access.slice(1) : "—"} />
            <Row label="Equipment"               value={fitness?.equipment_type?.replace("_", " ") ?? "—"} />
          </Card>
        </div>

        {/* ── Progress Tracking ── */}
        <div className="prog-section-title">
          <FaChartLine /> Track Your Progress
        </div>

        <ProgressForm
          userId={userId}
          onSaved={handleNewLog}
          loggedToday={loggedToday}
        />

        {logsLoading ? (
          <div className="prog-empty">Loading progress data...</div>
        ) : (
          <>
            <ProgressList logs={logs} />
            <ProgressChart
              logs={logs}
              targetWeight={fitness?.target_weight ?? null}
            />
          </>
        )}

      </main>
    </div>
  );
};

export default Dashboard;

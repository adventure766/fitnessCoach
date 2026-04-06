import React from "react";
import { FaArrowUp, FaArrowDown, FaMinus, FaDumbbell, FaFire } from "react-icons/fa";
import { GiWeightScale } from "react-icons/gi";
import { MdEventNote } from "react-icons/md";

const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

const fmtShort = (iso) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });

// ── Trend calculations (pure JS, no AI) ──────────────────────────
const computeTrends = (logs) => {
  if (!logs || logs.length === 0) return null;

  const sorted = [...logs].sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  const latest = sorted[sorted.length - 1];

  // Weight trend: compare last 7 days vs previous 7 days
  const now     = new Date();
  const last7   = sorted.filter(l => (now - new Date(l.created_at)) / 86400000 <= 7);
  const prev7   = sorted.filter(l => {
    const days = (now - new Date(l.created_at)) / 86400000;
    return days > 7 && days <= 14;
  });

  const avgWeight = (arr) =>
    arr.length ? (arr.reduce((s, l) => s + Number(l.weight), 0) / arr.length).toFixed(1) : null;

  const last7Avg = avgWeight(last7);
  const prev7Avg = avgWeight(prev7);
  const weightDiff = last7Avg && prev7Avg
    ? (Number(last7Avg) - Number(prev7Avg)).toFixed(1)
    : null;

  // Average calories last 7 days
  const calLogs = last7.filter(l => l.calories_intake != null);
  const avgCal  = calLogs.length
    ? Math.round(calLogs.reduce((s, l) => s + l.calories_intake, 0) / calLogs.length)
    : null;

  // Workout consistency last 7 days
  const workoutDays    = last7.filter(l => l.workout_done).length;
  const consistencyPct = last7.length > 0
    ? Math.round((workoutDays / last7.length) * 100)
    : 0;

  return { latest, weightDiff, avgCal, workoutDays, consistencyPct, last7Avg };
};

// ── Latest Status Card ───────────────────────────────────────────
const LatestCard = ({ latest }) => (
  <div className="prog-latest-card">
    <div className="prog-latest-header">
      <span className="prog-latest-title"><GiWeightScale /> Your Latest Status</span>
      <span className="prog-latest-date">{fmtDate(latest.created_at)}</span>
    </div>
    <div className="prog-latest-grid">
      <div className="prog-latest-item">
        <span className="prog-latest-label">Weight</span>
        <span className="prog-latest-val">{latest.weight} kg</span>
      </div>
      <div className="prog-latest-item">
        <span className="prog-latest-label">Calories</span>
        <span className="prog-latest-val">{latest.calories_intake ?? "—"} {latest.calories_intake ? "kcal" : ""}</span>
      </div>
      <div className="prog-latest-item">
        <span className="prog-latest-label">Workout</span>
        <span className={`prog-latest-val ${latest.workout_done ? "green" : "muted"}`}>
          {latest.workout_done
            ? `✓ Done${latest.workout_intensity ? ` (${latest.workout_intensity})` : ""}`
            : "✗ Rest day"}
        </span>
      </div>
      <div className="prog-latest-item">
        <span className="prog-latest-label">Notes</span>
        <span className="prog-latest-val muted">{latest.notes || "—"}</span>
      </div>
    </div>
  </div>
);

// ── Trend Summary ────────────────────────────────────────────────
const TrendSummary = ({ trends }) => {
  const { weightDiff, avgCal, workoutDays, consistencyPct } = trends;

  const weightDir = weightDiff === null ? null : Number(weightDiff) > 0 ? "up" : Number(weightDiff) < 0 ? "down" : "neutral";

  return (
    <div className="prog-trend-summary">
      <div className="prog-trend-card">
        <div className="prog-trend-icon"><GiWeightScale /></div>
        <div className="prog-trend-info">
          <span className="prog-trend-label">Weight This Week</span>
          {weightDiff !== null ? (
            <span className={`prog-trend-val ${weightDir}`}>
              {weightDir === "up"      ? <FaArrowUp />   : null}
              {weightDir === "down"    ? <FaArrowDown /> : null}
              {weightDir === "neutral" ? <FaMinus />     : null}
              {Number(weightDiff) > 0 ? "+" : ""}{weightDiff} kg vs last week
            </span>
          ) : (
            <span className="prog-trend-val muted">Not enough data</span>
          )}
        </div>
      </div>

      <div className="prog-trend-card">
        <div className="prog-trend-icon" style={{ color: "rgba(255,120,0,0.85)" }}><FaFire /></div>
        <div className="prog-trend-info">
          <span className="prog-trend-label">Avg Calories (7 days)</span>
          <span className="prog-trend-val">
            {avgCal !== null ? `${avgCal} kcal / day` : "No data"}
          </span>
        </div>
      </div>

      <div className="prog-trend-card">
        <div className="prog-trend-icon" style={{ color: "rgba(100,160,255,0.85)" }}><FaDumbbell /></div>
        <div className="prog-trend-info">
          <span className="prog-trend-label">Workout Consistency</span>
          <span className="prog-trend-val">
            {workoutDays} / 7 days &nbsp;
            <span className={`prog-consistency-badge ${consistencyPct >= 70 ? "good" : consistencyPct >= 40 ? "ok" : "low"}`}>
              {consistencyPct}%
            </span>
          </span>
        </div>
      </div>
    </div>
  );
};

// ── History Table ────────────────────────────────────────────────
const HistoryTable = ({ logs }) => {
  const recent = [...logs]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 7);

  return (
    <div className="prog-history-card">
      <div className="prog-chart-header">
        <div className="prog-chart-title">
          <div className="prog-chart-icon"><MdEventNote /></div>
          Recent Entries
        </div>
        <span className="prog-history-count">{logs.length} total</span>
      </div>
      <div className="prog-history-table-wrap">
        <table className="prog-history-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Weight</th>
              <th>Calories</th>
              <th>Workout</th>
              <th>Intensity</th>
            </tr>
          </thead>
          <tbody>
            {recent.map((log) => (
              <tr key={log.id}>
                <td>{fmtShort(log.created_at)}</td>
                <td>{log.weight} kg</td>
                <td>{log.calories_intake ? `${log.calories_intake} kcal` : "—"}</td>
                <td>
                  <span className={`prog-workout-badge ${log.workout_done ? "done" : "rest"}`}>
                    {log.workout_done ? "Done" : "Rest"}
                  </span>
                </td>
                <td className="prog-intensity-cell">
                  {log.workout_intensity
                    ? <span className={`prog-intensity-badge ${log.workout_intensity}`}>{log.workout_intensity}</span>
                    : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ── Main ProgressList ────────────────────────────────────────────
const ProgressList = ({ logs }) => {
  if (!logs || logs.length === 0) return null;

  const sorted  = [...logs].sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  const trends  = computeTrends(sorted);

  return (
    <div className="prog-list-wrapper">
      <LatestCard latest={trends.latest} />
      <TrendSummary trends={trends} />
      <HistoryTable logs={logs} />
    </div>
  );
};

export default ProgressList;

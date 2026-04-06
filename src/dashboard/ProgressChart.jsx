import React from "react";
import {
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine, Cell,
} from "recharts";
import { GiWeightScale } from "react-icons/gi";
import { FaFire, FaArrowUp, FaArrowDown, FaMinus, FaDumbbell } from "react-icons/fa";

const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });

const CustomTooltip = ({ active, payload, label, unit }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="prog-tooltip">
      <div className="prog-tooltip-date">{label}</div>
      <div className="prog-tooltip-val">{payload[0].value} {unit}</div>
    </div>
  );
};

const TrendBadge = ({ logs, field }) => {
  if (logs.length < 2) return null;
  const first = logs[0][field];
  const last  = logs[logs.length - 1][field];
  if (first == null || last == null) return null;
  const diff = (last - first).toFixed(1);
  const up   = diff > 0;
  const same = diff == 0;
  return (
    <span className={`prog-trend ${same ? "neutral" : up ? "up" : "down"}`}>
      {same ? <FaMinus /> : up ? <FaArrowUp /> : <FaArrowDown />}
      {same ? "No change" : `${up ? "+" : ""}${diff} ${field === "weight" ? "kg" : "kcal"}`}
    </span>
  );
};

const ProgressChart = ({ logs, targetWeight }) => {
  if (!logs || logs.length === 0) {
    return (
      <div className="prog-empty">
        No progress entries yet. Start logging above to see your charts.
      </div>
    );
  }

  const sorted = [...logs].sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

  const chartData = sorted.map((l) => ({
    date:     fmtDate(l.created_at),
    weight:   l.weight,
    calories: l.calories_intake ?? null,
    workout:  l.workout_done ? 1 : 0,
  }));

  const hasCalories = sorted.some((l) => l.calories_intake != null);
  const latestWeight = sorted[sorted.length - 1].weight;
  const startWeight  = sorted[0].weight;

  return (
    <div className="prog-charts-wrapper">

      {/* ── Weight Chart ── */}
      <div className="prog-chart-card">
        <div className="prog-chart-header">
          <div className="prog-chart-title">
            <div className="prog-chart-icon"><GiWeightScale /></div>
            Weight Progress
          </div>
          <TrendBadge logs={sorted} field="weight" />
        </div>

        <div className="prog-stats-row">
          <div className="prog-mini-stat">
            <span className="prog-mini-label">Start</span>
            <span className="prog-mini-val">{startWeight} kg</span>
          </div>
          <div className="prog-mini-stat">
            <span className="prog-mini-label">Latest</span>
            <span className="prog-mini-val" style={{ color: "var(--green-bright)" }}>{latestWeight} kg</span>
          </div>
          {targetWeight && (
            <div className="prog-mini-stat">
              <span className="prog-mini-label">Target</span>
              <span className="prog-mini-val" style={{ color: "#ffa726" }}>{targetWeight} kg</span>
            </div>
          )}
          <div className="prog-mini-stat">
            <span className="prog-mini-label">Entries</span>
            <span className="prog-mini-val">{sorted.length}</span>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={chartData} margin={{ top: 8, right: 16, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: "var(--text-3)" }} tickLine={false} axisLine={{ stroke: "var(--border)" }} />
            <YAxis tick={{ fontSize: 11, fill: "var(--text-3)" }} tickLine={false} axisLine={false} domain={["auto", "auto"]} unit=" kg" />
            <Tooltip content={<CustomTooltip unit="kg" />} />
            {targetWeight && (
              <ReferenceLine y={targetWeight} stroke="#ffa726" strokeDasharray="4 4" label={{ value: "Target", fill: "#ffa726", fontSize: 10 }} />
            )}
            <Line type="monotone" dataKey="weight" stroke="rgb(8,200,8)" strokeWidth={2.5}
              dot={{ r: 4, fill: "rgb(8,200,8)", strokeWidth: 0 }} activeDot={{ r: 6 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* ── Calories Chart ── */}
      {hasCalories && (
        <div className="prog-chart-card">
          <div className="prog-chart-header">
            <div className="prog-chart-title">
              <div className="prog-chart-icon" style={{ background: "rgba(255,100,0,0.12)", border: "1px solid rgba(255,100,0,0.25)", color: "rgba(255,100,0,0.9)" }}>
                <FaFire />
              </div>
              Calorie Intake
            </div>
            <TrendBadge logs={sorted.filter(l => l.calories_intake != null)} field="calories_intake" />
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData} margin={{ top: 8, right: 16, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "var(--text-3)" }} tickLine={false} axisLine={{ stroke: "var(--border)" }} />
              <YAxis tick={{ fontSize: 11, fill: "var(--text-3)" }} tickLine={false} axisLine={false} domain={["auto", "auto"]} unit=" kcal" />
              <Tooltip content={<CustomTooltip unit="kcal" />} />
              <Line type="monotone" dataKey="calories" stroke="rgba(255,120,0,0.9)" strokeWidth={2.5}
                dot={{ r: 4, fill: "rgba(255,120,0,0.9)", strokeWidth: 0 }} activeDot={{ r: 6 }} connectNulls />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* ── Workout Activity Bar Chart ── */}
      <div className="prog-chart-card" style={{ gridColumn: hasCalories ? "1 / -1" : "auto" }}>
        <div className="prog-chart-header">
          <div className="prog-chart-title">
            <div className="prog-chart-icon" style={{ background: "rgba(100,160,255,0.12)", border: "1px solid rgba(100,160,255,0.25)", color: "rgba(100,160,255,0.85)" }}>
              <FaDumbbell />
            </div>
            Workout Activity
          </div>
          <span className="prog-trend neutral">
            {sorted.filter(l => l.workout_done).length} / {sorted.length} days
          </span>
        </div>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={chartData} margin={{ top: 4, right: 16, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: "var(--text-3)" }} tickLine={false} axisLine={false} />
            <YAxis hide domain={[0, 1]} />
            <Tooltip
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                return (
                  <div className="prog-tooltip">
                    <div className="prog-tooltip-date">{label}</div>
                    <div className="prog-tooltip-val">{payload[0].value ? "Workout done ✓" : "Rest day"}</div>
                  </div>
                );
              }}
            />
            <Bar dataKey="workout" radius={[4, 4, 0, 0]}>
              {chartData.map((entry, i) => (
                <Cell key={i} fill={entry.workout ? "rgb(8,200,8)" : "var(--border)"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

    </div>
  );
};

export default ProgressChart;

import React from "react";
import { calculateBMR, calculateCalories } from "../../utils/fitness";

const Step3Lifestyle = ({ data, update }) => {
  const RadioGroup = ({ field, options }) => (
    <div className="msf-radio-group">
      {options.map((opt) => (
        <label key={opt.value} className={data[field] === opt.value ? "selected" : ""}>
          <input
            type="radio"
            value={opt.value}
            checked={data[field] === opt.value}
            onChange={() => update(field, opt.value)}
          />
          {opt.label}
        </label>
      ))}
    </div>
  );

  const bmr     = calculateBMR(Number(data.weight), Number(data.height), Number(data.age), data.gender);
  const calories = calculateCalories(bmr, data.activity_level);

  return (
    <div>
      <h3 className="msf-step-title">Step 3 — Lifestyle</h3>

      <div className="msf-field">
        <label>Activity Level</label>
        <RadioGroup
          field="activity_level"
          options={[
            { value: "sedentary",   label: "Sedentary"   },
            { value: "light",       label: "Light"       },
            { value: "moderate",    label: "Moderate"    },
            { value: "active",      label: "Active"      },
            { value: "very_active", label: "Very Active" },
          ]}
        />
      </div>

      <div className="msf-row">
        <div className="msf-field">
          <label>Workout Days per Week</label>
          <input
            type="number"
            placeholder="e.g. 4"
            min="1"
            max="7"
            value={data.workout_days}
            onChange={(e) => update("workout_days", e.target.value)}
          />
        </div>
        <div className="msf-field">
          <label>Sleep Hours per Night</label>
          <input
            type="number"
            placeholder="e.g. 7"
            min="1"
            max="12"
            value={data.sleep_hours}
            onChange={(e) => update("sleep_hours", e.target.value)}
          />
        </div>
      </div>

      {bmr && (
        <div className="msf-metric-box" style={{ borderColor: "rgb(8,122,8)" }}>
          <div className="msf-metric-row">
            <span className="msf-metric-label">Basal Metabolic Rate (BMR)</span>
            <span className="msf-metric-value" style={{ color: "rgb(8,200,8)" }}>{bmr} kcal/day</span>
          </div>
          {calories && (
            <div className="msf-metric-row" style={{ marginTop: 8 }}>
              <span className="msf-metric-label">Estimated Daily Calories (TDEE)</span>
              <span className="msf-metric-value" style={{ color: "#ffa726" }}>{calories} kcal/day</span>
            </div>
          )}
          <p className="msf-metric-tip">
            BMR is the calories your body burns at rest. TDEE includes your activity level.
          </p>
        </div>
      )}
    </div>
  );
};

export default Step3Lifestyle;

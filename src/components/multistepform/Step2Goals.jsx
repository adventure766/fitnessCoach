import React from "react";

const Step2Goals = ({ data, update }) => {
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

  return (
    <div>
      <h3 className="msf-step-title">Step 2 — Fitness Goals</h3>

      <div className="msf-field">
        <label>Goal Type</label>
        <RadioGroup
          field="goal_type"
          options={[
            { value: "fat_loss", label: "Fat Loss" },
            { value: "muscle_gain", label: "Muscle Gain" },
            { value: "maintain", label: "Maintain" },
          ]}
        />
      </div>

      <div className="msf-row">
        <div className="msf-field">
          <label>Target Weight (kg)</label>
          <input
            type="number"
            placeholder="e.g. 65"
            value={data.target_weight}
            onChange={(e) => update("target_weight", e.target.value)}
          />
        </div>
        <div className="msf-field">
          <label>Timeline (weeks)</label>
          <input
            type="number"
            placeholder="e.g. 12"
            value={data.timeline}
            onChange={(e) => update("timeline", e.target.value)}
          />
        </div>
      </div>
    </div>
  );
};

export default Step2Goals;

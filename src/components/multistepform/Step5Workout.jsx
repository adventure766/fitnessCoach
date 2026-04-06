import React from "react";

const Step5Workout = ({ data, update }) => {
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
      <h3 className="msf-step-title">Step 5 — Workout Setup</h3>

      <div className="msf-field">
        <label>Do you have gym access?</label>
        <RadioGroup
          field="gym_access"
          options={[
            { value: "yes", label: "Yes" },
            { value: "no", label: "No" },
          ]}
        />
      </div>

      <div className="msf-field">
        <label>Equipment Type</label>
        <RadioGroup
          field="equipment_type"
          options={[
            { value: "full_gym", label: "Full Gym" },
            { value: "dumbbells", label: "Dumbbells" },
            { value: "resistance_bands", label: "Resistance Bands" },
            { value: "bodyweight", label: "Bodyweight Only" },
          ]}
        />
      </div>
    </div>
  );
};

export default Step5Workout;

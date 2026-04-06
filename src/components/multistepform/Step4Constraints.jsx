import React from "react";

const Step4Constraints = ({ data, update }) => {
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
      <h3 className="msf-step-title">Step 4 — Constraints</h3>

      <div className="msf-field">
        <label>Budget</label>
        <RadioGroup
          field="budget"
          options={[
            { value: "low", label: "Low" },
            { value: "medium", label: "Medium" },
            { value: "high", label: "High" },
          ]}
        />
      </div>

      <div className="msf-field">
        <label>Country</label>
        <input
          type="text"
          placeholder="e.g. India"
          value={data.country}
          onChange={(e) => update("country", e.target.value)}
        />
      </div>

      <div className="msf-field">
        <label>Diet Preference</label>
        <RadioGroup
          field="diet_preference"
          options={[
            { value: "vegetarian", label: "Vegetarian" },
            { value: "vegan", label: "Vegan" },
            { value: "non_vegetarian", label: "Non-Vegetarian" },
            { value: "keto", label: "Keto" },
          ]}
        />
      </div>

      <div className="msf-field">
        <label>Allergies (optional)</label>
        <input
          type="text"
          placeholder="e.g. nuts, dairy"
          value={data.allergies}
          onChange={(e) => update("allergies", e.target.value)}
        />
      </div>
    </div>
  );
};

export default Step4Constraints;

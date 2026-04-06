import React from "react";
import { calculateBMI, getBMICategory } from "../../utils/fitness";

const Step1BasicInfo = ({ data, update }) => {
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

  const bmi = calculateBMI(Number(data.weight), Number(data.height));
  const cat = bmi ? getBMICategory(bmi) : null;

  return (
    <div>
      <h3 className="msf-step-title">Step 1 — Basic Info</h3>

      <div className="msf-field">
        <label>Full Name</label>
        <input
          type="text"
          placeholder="Enter your name"
          value={data.name}
          onChange={(e) => update("name", e.target.value)}
        />
      </div>

      <div className="msf-row">
        <div className="msf-field">
          <label>Age</label>
          <input
            type="number"
            placeholder="e.g. 22"
            value={data.age}
            onChange={(e) => update("age", e.target.value)}
          />
        </div>
        <div className="msf-field">
          <label>Gender</label>
          <RadioGroup
            field="gender"
            options={[
              { value: "male",   label: "Male"   },
              { value: "female", label: "Female" },
              { value: "other",  label: "Other"  },
            ]}
          />
        </div>
      </div>

      <div className="msf-row">
        <div className="msf-field">
          <label>Height (cm)</label>
          <input
            type="number"
            placeholder="e.g. 175"
            value={data.height}
            onChange={(e) => update("height", e.target.value)}
          />
        </div>
        <div className="msf-field">
          <label>Weight (kg)</label>
          <input
            type="number"
            placeholder="e.g. 70"
            value={data.weight}
            onChange={(e) => update("weight", e.target.value)}
          />
        </div>
      </div>

      {bmi && cat && (
        <div className="msf-metric-box" style={{ borderColor: cat.color }}>
          <div className="msf-metric-row">
            <span className="msf-metric-label">Your BMI</span>
            <span className="msf-metric-value" style={{ color: cat.color }}>
              {bmi}
              <span className="msf-metric-badge" style={{ background: cat.color + "22", color: cat.color, border: `1px solid ${cat.color}55` }}>
                {cat.label}
              </span>
            </span>
          </div>
          <p className="msf-metric-tip">{cat.tip}</p>
        </div>
      )}
    </div>
  );
};

export default Step1BasicInfo;

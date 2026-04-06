import React from "react";

const STEP_LABELS = ["Basic Info", "Goals", "Lifestyle", "Constraints", "Workout"];

const FormProgress = ({ currentStep }) => {
  const percent = ((currentStep - 1) / (STEP_LABELS.length - 1)) * 100;

  return (
    <div className="msf-progress">
      <div className="msf-steps-indicator">
        {STEP_LABELS.map((label, i) => {
          const stepNum = i + 1;
          const isDone = stepNum < currentStep;
          const isActive = stepNum === currentStep;
          return (
            <div
              key={stepNum}
              className={`msf-step-dot ${isDone ? "done" : ""} ${isActive ? "active" : ""}`}
            >
              <div className="msf-dot-circle">{isDone ? "✓" : stepNum}</div>
              <span>{label}</span>
            </div>
          );
        })}
      </div>
      <div className="msf-bar-track">
        <div className="msf-bar-fill" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
};

export default FormProgress;

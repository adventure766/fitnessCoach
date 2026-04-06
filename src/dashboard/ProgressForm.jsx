import React, { useState } from "react";
import { supabase } from "../supabase/connection";
import { GiWeightScale } from "react-icons/gi";
import { FaFire, FaDumbbell, FaStickyNote, FaBolt } from "react-icons/fa";
import { MdSave } from "react-icons/md";
import SuccessMessage from "../componenets/success";
import FailMessage from "../componenets/fail";

const EMPTY = {
  weight: "",
  calories_intake: "",
  workout_done: false,
  workout_intensity: "",
  notes: "",
};

const INTENSITY_OPTIONS = [
  { value: "",         label: "— Select —"  },
  { value: "light",    label: "Light"       },
  { value: "moderate", label: "Moderate"    },
  { value: "intense",  label: "Intense"     },
];

const ProgressForm = ({ userId, onSaved, loggedToday }) => {
  const [form, setForm]       = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [fail, setFail]       = useState(false);
  const [errMsg, setErrMsg]   = useState("");

  const update = (field, value) => setForm((p) => ({ ...p, [field]: value }));

  const handleSave = async () => {
    if (!form.weight || isNaN(Number(form.weight)) || Number(form.weight) <= 0) {
      setErrMsg("Please enter a valid weight.");
      setFail(true);
      return;
    }

    setLoading(true);
    const { data, error } = await supabase.from("progress_logs").insert({
      user_id:           userId,
      weight:            Number(form.weight),
      calories_intake:   form.calories_intake ? Number(form.calories_intake) : null,
      workout_done:      form.workout_done,
      workout_intensity: form.workout_done ? (form.workout_intensity || null) : null,
      notes:             form.notes.trim() || null,
    }).select().single();

    if (error) {
      setErrMsg(error.message);
      setFail(true);
    } else {
      setSuccess(true);
      setForm(EMPTY);
      if (onSaved) onSaved(data);
      setTimeout(() => setSuccess(false), 3000);
    }

    setLoading(false);
  };

  return (
    <div className="prog-form-card">
      <div className="prog-form-title">
        <GiWeightScale /> Log Today's Progress
      </div>

      {/* Daily reminder banner — non-blocking */}
      {!loggedToday && (
        <div className="prog-reminder-banner">
          💪 You haven't logged your progress today. Stay consistent!
        </div>
      )}

      <div className="prog-form-grid">
        {/* Weight */}
        <div className="prog-field">
          <label><GiWeightScale /> Weight (kg) *</label>
          <input
            type="number"
            placeholder="e.g. 75.5"
            value={form.weight}
            onChange={(e) => update("weight", e.target.value)}
          />
        </div>

        {/* Calories */}
        <div className="prog-field">
          <label><FaFire /> Calories Intake (optional)</label>
          <input
            type="number"
            placeholder="e.g. 2100"
            value={form.calories_intake}
            onChange={(e) => update("calories_intake", e.target.value)}
          />
        </div>

        {/* Workout done */}
        <div className="prog-field">
          <label><FaDumbbell /> Workout Done Today?</label>
          <div className="prog-toggle-row">
            {["Yes", "No"].map((opt) => (
              <button
                key={opt}
                className={`prog-toggle-btn ${form.workout_done === (opt === "Yes") ? "active" : ""}`}
                onClick={() => update("workout_done", opt === "Yes")}
                type="button"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {/* Workout intensity — only shown when workout done */}
        <div className="prog-field">
          <label><FaBolt /> Workout Intensity</label>
          <select
            value={form.workout_intensity}
            onChange={(e) => update("workout_intensity", e.target.value)}
            disabled={!form.workout_done}
            style={{ opacity: form.workout_done ? 1 : 0.4 }}
          >
            {INTENSITY_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        {/* Notes */}
        <div className="prog-field prog-field-notes">
          <label><FaStickyNote /> Notes (optional)</label>
          <textarea
            placeholder="How did you feel today?"
            value={form.notes}
            onChange={(e) => update("notes", e.target.value)}
            rows={2}
          />
        </div>
      </div>

      <button className="prog-save-btn" onClick={handleSave} disabled={loading}>
        <MdSave /> {loading ? "Saving..." : "Save Progress"}
      </button>

      <SuccessMessage falseOrTrue={success} message="Progress logged!" onClick={() => setSuccess(false)} />
      <FailMessage    falseOrTrue={fail}    message={errMsg}            onClick={() => setFail(false)} />
    </div>
  );
};

export default ProgressForm;

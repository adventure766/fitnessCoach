import React, { useState } from "react";
import "./form.css";
import FormProgress from "./FormProgress";
import Step1BasicInfo from "./Step1BasicInfo";
import Step2Goals from "./Step2Goals";
import Step3Lifestyle from "./Step3Lifestyle";
import Step4Constraints from "./Step4Constraints";
import Step5Workout from "./Step5Workout";
import { supabase } from "../../supabase/connection";
import SucessMessage from "../../componenets/success";
import FailMessage from "../../componenets/fail";
import { computeMetrics } from "../../utils/fitness";

const EMPTY = {
  name: "", age: "", gender: "", height: "", weight: "",
  goal_type: "", target_weight: "", timeline: "",
  activity_level: "", workout_days: "", sleep_hours: "",
  budget: "", country: "", diet_preference: "", allergies: "",
  gym_access: "", equipment_type: "",
};

const REQUIRED = {
  1: ["name", "age", "gender", "height", "weight"],
  2: ["goal_type", "target_weight", "timeline"],
  3: ["activity_level", "workout_days", "sleep_hours"],
  4: ["budget", "country", "diet_preference"],
  5: ["gym_access", "equipment_type"],
};

const MultiStepForm = ({ prefill = null, onDone }) => {
  const [step, setStep]           = useState(1);
  const [form, setForm]           = useState(prefill ? { ...EMPTY, ...prefill } : EMPTY);
  const [loading, setLoading]     = useState(false);
  const [successShow, setSuccessShow] = useState(false);
  const [failShow, setFailShow]   = useState(false);
  const [errorMsg, setErrorMsg]   = useState("");

  const update       = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));
  const isStepValid  = () => REQUIRED[step].every((f) => String(form[f]).trim() !== "");
  const next         = () => { if (isStepValid()) setStep((s) => s + 1); };
  const back         = () => setStep((s) => s - 1);

  const handleSubmit = async () => {
    if (!isStepValid() || loading) return;
    setLoading(true);

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      setErrorMsg("You must be logged in.");
      setFailShow(true);
      setLoading(false);
      return;
    }

    const { error: profileError } = await supabase.from("profiles").upsert(
      { id: user.id, name: form.name, phone: user.user_metadata?.phone || "" },
      { onConflict: "id" }
    );
    if (profileError) {
      setErrorMsg(profileError.message);
      setFailShow(true);
      setLoading(false);
      return;
    }

    // Compute JS-side metrics — never let AI do this
    const { bmi, bmi_category, bmr, daily_calories } = computeMetrics(form);

    const payload = {
      user_id:       user.id,
      age:           Number(form.age),
      gender:        form.gender,
      height:        Number(form.height),
      weight:        Number(form.weight),
      goal_type:     form.goal_type,
      target_weight: Number(form.target_weight),
      timeline:      Number(form.timeline),
      activity_level: form.activity_level,
      workout_days:  Number(form.workout_days),
      sleep_hours:   Number(form.sleep_hours),
      budget:        form.budget,
      country:       form.country,
      diet_preference: form.diet_preference,
      allergies:     form.allergies,
      gym_access:    form.gym_access,
      equipment_type: form.equipment_type,
      // Computed metrics stored in DB
      bmi,
      bmi_category,
      bmr,
      daily_calories,
    };

    const { data: saved, error } = await supabase
      .from("user_fitness_data")
      .upsert(payload, { onConflict: "user_id" })
      .select()
      .single();

    if (error) {
      setErrorMsg(error.message);
      setFailShow(true);
    } else {
      setSuccessShow(true);
      if (onDone) onDone(saved);
    }

    setLoading(false);
  };

  const stepProps = { data: form, update };

  return (
    <div className="msf-wrapper">
      <h1 className="msf-title">AI Fitness Coaching System</h1>
      <p className="msf-subtitle">Complete your profile to get a personalized plan</p>

      <FormProgress currentStep={step} />

      <div className="msf-card">
        {step === 1 && <Step1BasicInfo {...stepProps} />}
        {step === 2 && <Step2Goals     {...stepProps} />}
        {step === 3 && <Step3Lifestyle {...stepProps} />}
        {step === 4 && <Step4Constraints {...stepProps} />}
        {step === 5 && <Step5Workout   {...stepProps} />}

        <div className="msf-nav">
          {step > 1 && <button className="msf-btn-back" onClick={back}>← Back</button>}
          {step < 5 ? (
            <button className="msf-btn-next" onClick={next} disabled={!isStepValid()}>Next →</button>
          ) : (
            <button className="msf-btn-submit" onClick={handleSubmit} disabled={!isStepValid() || loading}>
              {loading ? "Saving..." : "Save & Continue ✓"}
            </button>
          )}
        </div>
      </div>

      <SucessMessage falseOrTrue={successShow} message="Profile saved!" onClick={() => setSuccessShow(false)} />
      <FailMessage   falseOrTrue={failShow}    message={errorMsg}        onClick={() => setFailShow(false)}    />
    </div>
  );
};

export default MultiStepForm;

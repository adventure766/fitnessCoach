// ── BMI ──────────────────────────────────────────────
export const calculateBMI = (weightKg, heightCm) => {
  if (!weightKg || !heightCm) return null;
  const h = heightCm / 100;
  return parseFloat((weightKg / (h * h)).toFixed(1));
};

export const getBMICategory = (bmi) => {
  if (bmi < 18.5) return { label: "Underweight", color: "#42a5f5", bg: "rgba(66,165,245,0.15)",   tip: "You are underweight. Focus on a calorie surplus with nutrient-dense foods." };
  if (bmi < 25)   return { label: "Normal",      color: "rgb(8,200,8)",  bg: "rgba(8,200,8,0.12)",    tip: "Your weight is in the healthy range. Maintain it with balanced diet and exercise." };
  if (bmi < 30)   return { label: "Overweight",  color: "#ffa726", bg: "rgba(255,167,38,0.15)", tip: "You are slightly overweight. A moderate calorie deficit and regular exercise will help." };
  return               { label: "Obese",       color: "#ef5350", bg: "rgba(239,83,80,0.15)",  tip: "Your BMI indicates obesity. Consult a professional and start with low-impact exercise." };
};

// ── BMR (Mifflin-St Jeor) ────────────────────────────
export const calculateBMR = (weightKg, heightCm, age, gender) => {
  if (!weightKg || !heightCm || !age || !gender) return null;
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return Math.round(gender === "male" ? base + 5 : base - 161);
};

// ── TDEE ─────────────────────────────────────────────
const ACTIVITY_MULTIPLIERS = {
  sedentary:   1.2,
  light:       1.375,
  moderate:    1.55,
  active:      1.725,
  very_active: 1.9,
};

export const calculateCalories = (bmr, activityLevel) => {
  if (!bmr || !activityLevel) return null;
  return Math.round(bmr * (ACTIVITY_MULTIPLIERS[activityLevel] ?? 1.2));
};

// ── Compute all metrics at once ───────────────────────
export const computeMetrics = (form) => {
  const bmi            = calculateBMI(Number(form.weight), Number(form.height));
  const bmi_category   = bmi ? getBMICategory(bmi).label : null;
  const bmr            = calculateBMR(Number(form.weight), Number(form.height), Number(form.age), form.gender);
  const daily_calories = calculateCalories(bmr, form.activity_level);
  return { bmi, bmi_category, bmr, daily_calories };
};

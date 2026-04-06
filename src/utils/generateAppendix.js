import {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  HeadingLevel, AlignmentType, WidthType, BorderStyle, ShadingType,
  PageBreak, TableOfContents,
} from "docx";
import { saveAs } from "file-saver";

// ── Helpers ──────────────────────────────────────────────────────

const GREEN = "087A08";
const DARK  = "1A1A1A";
const GRAY  = "555555";
const LIGHT_GREEN_BG = "E8F5E9";
const HEADER_BG = "1B5E20";

const h1 = (text) =>
  new Paragraph({
    text,
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 400, after: 200 },
    run: { color: GREEN, bold: true, size: 32 },
  });

const h2 = (text) =>
  new Paragraph({
    text,
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 300, after: 150 },
    run: { color: GREEN, bold: true, size: 26 },
  });

const h3 = (text) =>
  new Paragraph({
    children: [new TextRun({ text, bold: true, size: 24, color: DARK })],
    spacing: { before: 240, after: 100 },
  });

const para = (text, opts = {}) =>
  new Paragraph({
    children: [new TextRun({ text, size: 22, color: GRAY, ...opts })],
    spacing: { before: 80, after: 80 },
  });

const bullet = (text) =>
  new Paragraph({
    children: [new TextRun({ text, size: 22, color: GRAY })],
    bullet: { level: 0 },
    spacing: { before: 60, after: 60 },
  });

const code = (text) =>
  new Paragraph({
    children: [new TextRun({ text, font: "Courier New", size: 18, color: "2E7D32" })],
    spacing: { before: 40, after: 40 },
    indent: { left: 360 },
    shading: { type: ShadingType.SOLID, color: "F1F8E9", fill: "F1F8E9" },
  });

const divider = () =>
  new Paragraph({
    border: { bottom: { color: "CCCCCC", space: 1, style: BorderStyle.SINGLE, size: 6 } },
    spacing: { before: 200, after: 200 },
  });

const pageBreak = () =>
  new Paragraph({ children: [new PageBreak()] });

// ── Table builder ────────────────────────────────────────────────

const makeTable = (headers, rows) => {
  const headerCells = headers.map((h) =>
    new TableCell({
      children: [new Paragraph({
        children: [new TextRun({ text: h, bold: true, color: "FFFFFF", size: 20 })],
        alignment: AlignmentType.CENTER,
      })],
      shading: { type: ShadingType.SOLID, color: HEADER_BG, fill: HEADER_BG },
      margins: { top: 80, bottom: 80, left: 120, right: 120 },
    })
  );

  const dataRows = rows.map((row, ri) =>
    new TableRow({
      children: row.map((cell) =>
        new TableCell({
          children: [new Paragraph({
            children: [new TextRun({ text: String(cell), size: 20, color: DARK })],
          })],
          shading: {
            type: ShadingType.SOLID,
            color: ri % 2 === 0 ? "FFFFFF" : LIGHT_GREEN_BG,
            fill:  ri % 2 === 0 ? "FFFFFF" : LIGHT_GREEN_BG,
          },
          margins: { top: 60, bottom: 60, left: 120, right: 120 },
        })
      ),
    })
  );

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [new TableRow({ children: headerCells, tableHeader: true }), ...dataRows],
    margins: { top: 100, bottom: 100 },
  });
};

// ── Cover Page ───────────────────────────────────────────────────

const coverPage = () => [
  new Paragraph({ spacing: { before: 1200 } }),
  new Paragraph({
    children: [new TextRun({ text: "AI FITNESS COACHING SYSTEM", bold: true, size: 52, color: GREEN })],
    alignment: AlignmentType.CENTER,
    spacing: { before: 200, after: 200 },
  }),
  new Paragraph({
    children: [new TextRun({ text: "Project Report — Appendices", size: 36, color: GRAY })],
    alignment: AlignmentType.CENTER,
    spacing: { before: 100, after: 600 },
  }),
  new Paragraph({
    children: [new TextRun({ text: "─────────────────────────────────────", color: GREEN, size: 24 })],
    alignment: AlignmentType.CENTER,
    spacing: { before: 100, after: 100 },
  }),
  new Paragraph({
    children: [new TextRun({ text: "React  ·  Supabase  ·  Google Gemini AI", size: 22, color: GRAY })],
    alignment: AlignmentType.CENTER,
    spacing: { before: 200, after: 1200 },
  }),
  pageBreak(),
];

// ── Appendix A ───────────────────────────────────────────────────

const appendixA = () => [
  h1("Appendix A — Code Snippets"),
  para("The following snippets are extracted from the actual implementation. Each snippet is limited to the core logic only."),
  divider(),

  h2("A.1 — BMI Calculation"),
  para("File: src/utils/fitness.js"),
  code("export const calculateBMI = (weightKg, heightCm) => {"),
  code("  if (!weightKg || !heightCm) return null;"),
  code("  const h = heightCm / 100;"),
  code("  return parseFloat((weightKg / (h * h)).toFixed(1));"),
  code("};"),
  divider(),

  h2("A.2 — BMI Category Logic"),
  para("File: src/utils/fitness.js"),
  code("export const getBMICategory = (bmi) => {"),
  code("  if (bmi < 18.5) return { label: 'Underweight', color: '#42a5f5' };"),
  code("  if (bmi < 25)   return { label: 'Normal',      color: 'rgb(8,200,8)' };"),
  code("  if (bmi < 30)   return { label: 'Overweight',  color: '#ffa726' };"),
  code("  return               { label: 'Obese',       color: '#ef5350' };"),
  code("};"),
  divider(),

  h2("A.3 — BMR Calculation (Mifflin-St Jeor)"),
  para("File: src/utils/fitness.js"),
  code("export const calculateBMR = (weightKg, heightCm, age, gender) => {"),
  code("  if (!weightKg || !heightCm || !age || !gender) return null;"),
  code("  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;"),
  code("  return Math.round(gender === 'male' ? base + 5 : base - 161);"),
  code("};"),
  divider(),

  h2("A.4 — Daily Calorie Calculation (TDEE)"),
  para("File: src/utils/fitness.js"),
  code("const ACTIVITY_MULTIPLIERS = {"),
  code("  sedentary: 1.2,  light: 1.375, moderate: 1.55,"),
  code("  active: 1.725,   very_active: 1.9,"),
  code("};"),
  code("export const calculateCalories = (bmr, activityLevel) => {"),
  code("  if (!bmr || !activityLevel) return null;"),
  code("  return Math.round(bmr * (ACTIVITY_MULTIPLIERS[activityLevel] ?? 1.2));"),
  code("};"),
  divider(),

  h2("A.5 — Route Protection Logic"),
  para("File: src/App.js"),
  code("<Route path='/' element={"),
  code("  !user        ? <Navigate to='/login' />      :"),
  code("  fitnessData  ? <Navigate to='/chatbot' />    :"),
  code("                 <Navigate to='/onboarding' />"),
  code("} />"),
  code("<Route path='/chatbot' element={"),
  code("  !user        ? <Navigate to='/login' />      :"),
  code("  !fitnessData ? <Navigate to='/onboarding' /> :"),
  code("  <ChatBot fitnessData={fitnessData} />"),
  code("} />"),
  divider(),

  h2("A.6 — Supabase Signup"),
  para("File: src/user/registration.jsx"),
  code("const { error } = await supabase.auth.signUp({"),
  code("  email:    user.email,"),
  code("  password: user.password,"),
  code("  options: {"),
  code("    data:            { name: user.name, phone: user.phone },"),
  code("    emailRedirectTo: `${window.location.origin}/login`,"),
  code("  },"),
  code("});"),
  divider(),

  h2("A.7 — Supabase Login"),
  para("File: src/user/login.jsx"),
  code("const { error } = await supabase.auth.signInWithPassword({"),
  code("  email:    user.email,"),
  code("  password: user.password,"),
  code("});"),
  divider(),

  h2("A.8 — Chatbot System Prompt (buildPrompt)"),
  para("File: src/chatBot/bot.jsx"),
  code("const buildPrompt = (profile, question) =>"),
  code("  `You are an AI Fitness and Diet Coach. Refuse anything unrelated."),
  code(""),
  code("Always respond using one of these exact JSON structures:"),
  code("Plans:  {\"type\":\"plan\",\"planType\":\"diet\",\"data\":{\"title\":\"...\",\"items\":[...]}}"),
  code("Advice: {\"type\":\"advice\",\"data\":{\"text\":\"...\"}}"),
  code("Error:  {\"type\":\"error\",\"data\":{\"text\":\"...\"}}"),
  code(""),
  code("User: ${profile.name}, ${profile.age}y, ${profile.gender}"),
  code("Weight: ${profile.weight}kg | Height: ${profile.height}cm"),
  code("Goal: ${profile.goal_type} | Target: ${profile.target_weight}kg"),
  code("BMI: ${profile.bmi} | BMR: ${profile.bmr} | TDEE: ${profile.daily_calories}"),
  code("Diet: ${profile.diet_preference} | Country: ${profile.country}"),
  code("Question: ${question}`;"),
  pageBreak(),
];

// ── Appendix B ───────────────────────────────────────────────────

const appendixB = () => [
  h1("Appendix B — Database Structure"),
  para("The following tables are defined in Supabase (PostgreSQL). Columns are extracted from the actual upsert payloads and select queries in the codebase."),
  divider(),

  h2("Table: profiles"),
  makeTable(
    ["Column", "Type", "Description"],
    [
      ["id",    "uuid (PK)",  "References auth.users.id"],
      ["name",  "text",       "User's full name"],
      ["phone", "text",       "User's phone number (optional)"],
    ]
  ),
  divider(),

  h2("Table: user_fitness_data"),
  makeTable(
    ["Column", "Type", "Description"],
    [
      ["user_id",        "uuid (PK/FK)", "References auth.users.id"],
      ["age",            "integer",      "User's age in years"],
      ["gender",         "text",         "male, female, or other"],
      ["height",         "numeric",      "Height in centimetres"],
      ["weight",         "numeric",      "Weight in kilograms"],
      ["goal_type",      "text",         "fat_loss, muscle_gain, or maintain"],
      ["target_weight",  "numeric",      "Target weight in kilograms"],
      ["timeline",       "integer",      "Goal timeline in weeks"],
      ["activity_level", "text",         "sedentary, light, moderate, active, very_active"],
      ["workout_days",   "integer",      "Workout days per week"],
      ["sleep_hours",    "numeric",      "Sleep hours per night"],
      ["budget",         "text",         "low, medium, or high"],
      ["country",        "text",         "User's country"],
      ["diet_preference","text",         "vegetarian, vegan, non_vegetarian, or keto"],
      ["allergies",      "text",         "Food allergies (optional)"],
      ["gym_access",     "text",         "yes or no"],
      ["equipment_type", "text",         "full_gym, dumbbells, resistance_bands, bodyweight"],
      ["bmi",            "numeric",      "Computed BMI value"],
      ["bmi_category",   "text",         "Underweight, Normal, Overweight, or Obese"],
      ["bmr",            "integer",      "Computed Basal Metabolic Rate (kcal/day)"],
      ["daily_calories", "integer",      "Computed TDEE (kcal/day)"],
    ]
  ),
  divider(),

  h2("Table: progress_logs"),
  makeTable(
    ["Column", "Type", "Description"],
    [
      ["id",                 "uuid (PK)",     "Auto-generated log ID"],
      ["user_id",            "uuid (FK)",     "References auth.users.id"],
      ["weight",             "numeric",       "Logged weight in kilograms"],
      ["calories_intake",    "integer",       "Calorie intake for the day (optional)"],
      ["workout_done",       "boolean",       "Whether a workout was completed"],
      ["workout_intensity",  "text",          "light, moderate, or intense (nullable)"],
      ["notes",              "text",          "Free-text notes for the day (optional)"],
      ["created_at",         "timestamptz",   "Auto-set timestamp of the log entry"],
    ]
  ),
  pageBreak(),
];

// ── Appendix C ───────────────────────────────────────────────────

const appendixC = () => [
  h1("Appendix C — Screenshots (Structure Only)"),
  para("The following figures should be captured from the running application and inserted at the positions indicated below."),
  divider(),
  makeTable(
    ["Figure", "Label", "Description"],
    [
      ["Figure A1",  "Registration Page",                  "Sign-up form with name, email, phone, password fields, strength indicator, and Google OAuth button"],
      ["Figure A2",  "Email Verification Screen",          "Post-registration screen showing verification email prompt with resend option"],
      ["Figure A3",  "Login Page",                         "Sign-in form with email/password, forgot password link, and Google OAuth button"],
      ["Figure A4",  "Password Reset Flow",                "Forgot password form and reset-link-sent confirmation screen"],
      ["Figure A5",  "Onboarding — Step 1 Basic Info",     "Name, age, gender, height, weight form with live BMI display"],
      ["Figure A6",  "Onboarding — Step 2 Goals",          "Goal type, target weight, and timeline form"],
      ["Figure A7",  "Onboarding — Step 3 Lifestyle",      "Activity level, workout days, sleep hours with live BMR/TDEE display"],
      ["Figure A8",  "Onboarding — Step 4 Constraints",    "Budget, country, diet preference, and allergies form"],
      ["Figure A9",  "Onboarding — Step 5 Workout Setup",  "Gym access and equipment type selection"],
      ["Figure A10", "Chatbot Interface",                   "AI chat window with sidebar, quick-prompt chips, message bubbles, and send bar"],
      ["Figure A11", "Chatbot — Plan Response",             "Structured plan rendered as a table with PDF download button"],
      ["Figure A12", "Dashboard — Overview",                "Stat strip (weight, height, calories, workout days) and profile info cards"],
      ["Figure A13", "Dashboard — Body Metrics Card",       "BMI badge with colour coding, BMR, TDEE, and target weight"],
      ["Figure A14", "Dashboard — Progress Log Form",       "Daily progress entry form (weight, calories, workout toggle, intensity, notes)"],
      ["Figure A15", "Dashboard — Progress Charts",         "Weight line chart with target reference line, calorie chart, and workout bar chart"],
      ["Figure A16", "Dashboard — Progress History Table",  "Recent 7-entry log table with trend summary cards"],
    ]
  ),
  pageBreak(),
];

// ── Appendix D ───────────────────────────────────────────────────

const appendixD = () => [
  h1("Appendix D — Sample Data"),
  divider(),

  h2("D.1 — Example user_fitness_data Record"),
  code("{"),
  code('  "user_id":        "a1b2c3d4-e5f6-7890-abcd-ef1234567890",'),
  code('  "age":            22,'),
  code('  "gender":         "male",'),
  code('  "height":         175,'),
  code('  "weight":         82,'),
  code('  "goal_type":      "fat_loss",'),
  code('  "target_weight":  72,'),
  code('  "timeline":       16,'),
  code('  "activity_level": "moderate",'),
  code('  "workout_days":   4,'),
  code('  "sleep_hours":    7,'),
  code('  "budget":         "medium",'),
  code('  "country":        "India",'),
  code('  "diet_preference":"non_vegetarian",'),
  code('  "allergies":      "none",'),
  code('  "gym_access":     "yes",'),
  code('  "equipment_type": "full_gym",'),
  code('  "bmi":            26.8,'),
  code('  "bmi_category":   "Overweight",'),
  code('  "bmr":            1894,'),
  code('  "daily_calories": 2936'),
  code("}"),
  divider(),

  h2("D.2 — Example progress_logs Record"),
  code("{"),
  code('  "id":                 "f7e6d5c4-b3a2-1098-fedc-ba9876543210",'),
  code('  "user_id":            "a1b2c3d4-e5f6-7890-abcd-ef1234567890",'),
  code('  "weight":             80.5,'),
  code('  "calories_intake":    2400,'),
  code('  "workout_done":       true,'),
  code('  "workout_intensity":  "moderate",'),
  code('  "notes":              "Felt strong today. Completed all sets.",'),
  code('  "created_at":         "2025-07-15T08:30:00.000Z"'),
  code("}"),
  divider(),

  h2("D.3 — Example AI JSON Response (Diet Plan)"),
  code("{"),
  code('  "type": "plan",'),
  code('  "planType": "diet",'),
  code('  "data": {'),
  code('    "title": "Fat Loss Diet Plan — Non-Vegetarian (India, Medium Budget)",'),
  code('    "items": ['),
  code('      {'),
  code('        "name": "Breakfast",'),
  code('        "time": "7:00 AM",'),
  code('        "details": ['),
  code('          "4 egg whites + 1 whole egg scrambled",'),
  code('          "2 whole wheat rotis",'),
  code('          "1 cup green tea (no sugar)"'),
  code('        ]'),
  code('      },'),
  code('      {'),
  code('        "name": "Lunch",'),
  code('        "time": "1:00 PM",'),
  code('        "details": ['),
  code('          "150g grilled chicken breast",'),
  code('          "1 cup brown rice",'),
  code('          "Mixed vegetable salad with lemon dressing"'),
  code('        ]'),
  code('      },'),
  code('      {'),
  code('        "name": "Dinner",'),
  code('        "time": "8:00 PM",'),
  code('        "details": ['),
  code('          "150g fish (rohu or tuna)",'),
  code('          "2 whole wheat rotis",'),
  code('          "1 cup dal"'),
  code('        ]'),
  code('      }'),
  code('    ]'),
  code('  }'),
  code("}"),
  divider(),

  h2("D.4 — Example AI JSON Response (Advice)"),
  code("{"),
  code('  "type": "advice",'),
  code('  "data": {'),
  code('    "text": "Based on your TDEE of 2936 kcal, aim for 2400-2500 kcal'),
  code('             daily to create a 400-500 kcal deficit. Combined with'),
  code('             4 workout days per week, this targets ~0.5 kg fat loss'),
  code('             per week, reaching 72 kg in 16 weeks."'),
  code('  }'),
  code("}"),
  pageBreak(),
];

// ── Appendix E ───────────────────────────────────────────────────

const appendixE = () => [
  h1("Appendix E — User Manual"),
  para("A step-by-step guide for new users. No technical knowledge required."),
  divider(),

  h2("1. How to Register"),
  bullet("Open the application and click Create one on the login page (or go to /register)."),
  bullet("Enter your Full Name, Email Address, Mobile Number, and Password."),
  bullet("Click Create Account. A confirmation email will be sent to your address."),
  bullet("Open the email from AI Fitness Coach and click the confirmation link."),
  bullet("You will be redirected to the login page. You can now sign in."),
  para("Tip: Click Continue with Google to register instantly without email verification.", { italics: true, color: GREEN }),
  divider(),

  h2("2. How to Login"),
  bullet("Go to the login page (/login)."),
  bullet("Enter your registered Email Address and Password."),
  bullet("Click Sign In. You will be redirected automatically on success."),
  bullet("If you forgot your password, click Forgot password?, enter your email, and follow the reset link sent to your inbox."),
  divider(),

  h2("3. How to Complete Onboarding"),
  para("After your first login you are taken to the 5-step onboarding form automatically."),
  makeTable(
    ["Step", "What to Fill"],
    [
      ["Step 1 — Basic Info",     "Name, age, gender, height, weight. Your BMI is shown live."],
      ["Step 2 — Fitness Goals",  "Goal type (fat loss / muscle gain / maintain), target weight, timeline."],
      ["Step 3 — Lifestyle",      "Activity level, workout days per week, sleep hours. BMR and TDEE shown live."],
      ["Step 4 — Constraints",    "Budget, country, diet preference, food allergies."],
      ["Step 5 — Workout Setup",  "Gym access availability and equipment type."],
    ]
  ),
  para("Click Next after each step. On the final step click Save & Continue. Your profile is saved and you are taken to the chatbot."),
  divider(),

  h2("4. How to Use the Chatbot"),
  bullet("After onboarding you land on the AI Coach page (/chatbot)."),
  bullet("Use the quick-prompt chips below the welcome message to ask common questions instantly."),
  bullet("Or type any fitness or diet question in the input bar and press Enter or click Send."),
  bullet("The AI responds with a structured plan (shown as a table) or text advice."),
  bullet("Click the PDF button on any plan response to download it as a PDF file."),
  bullet("Click the menu icon (top-left) to open the sidebar: view/edit your profile, go to Dashboard, toggle dark/light mode, or sign out."),
  divider(),

  h2("5. How to View the Dashboard"),
  bullet("From the chatbot sidebar click Dashboard, or navigate to /dashboard."),
  bullet("Stat strip — shows current weight, height, daily calories, and workout days per week."),
  bullet("Basic Information card — name, age, gender, height, weight."),
  bullet("Body Metrics card — BMI with colour-coded category badge, BMR, TDEE, target weight."),
  bullet("Fitness Goals card — goal type, target weight, timeline, budget, country."),
  bullet("Lifestyle card — activity level, workout days, sleep, diet preference, gym access, equipment."),
  divider(),

  h2("6. How to Log Progress"),
  bullet("Scroll down on the Dashboard to the Track Your Progress section."),
  bullet("Fill in the Log Today's Progress form: Weight (required), Calories Intake (optional), Workout Done toggle, Workout Intensity, and Notes."),
  bullet("Click Save Progress. The entry is saved to the database immediately."),
  bullet("Weight Progress chart — line chart with a target weight reference line."),
  bullet("Calorie Intake chart — line chart (shown only when calorie data exists)."),
  bullet("Workout Activity chart — bar chart showing workout vs rest days."),
  bullet("The Recent Entries table shows your last 7 logs with weekly trend summary cards."),
];

// ── Main export ──────────────────────────────────────────────────

export const downloadAppendixDocx = async () => {
  const doc = new Document({
    styles: {
      default: {
        document: {
          run: { font: "Calibri", size: 22, color: DARK },
        },
      },
    },
    sections: [
      {
        children: [
          ...coverPage(),
          ...appendixA(),
          ...appendixB(),
          ...appendixC(),
          ...appendixD(),
          ...appendixE(),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, "Project_Appendices.docx");
};

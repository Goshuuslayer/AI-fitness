/* =========================================================================
   STREAKR — AI Fitness Coach (Frontend-only Prototype)
   Pure vanilla JS + localStorage. No backend, no build step.
   ========================================================================= */
"use strict";

/* ---------------------------------------------------------------------
   0. CONSTANTS & SEED DATA
--------------------------------------------------------------------- */
const LS_USERS = "grit_users_v1";
const LS_SESSION = "grit_session_v1";
const LS_ADMIN_SESSION = "grit_admin_session_v1";
const LS_DATA_PREFIX = "grit_data_v1_";
const ADMIN_PASSCODE = "STREAKR-2026";

const FOODS = [
  // meal: breakfast/lunch/dinner/snack ; diet: any/vegetarian/vegan ; allergens: dairy,gluten,nuts,egg,soy,shellfish
  { id: "f1", name: "Greek Yogurt Bowl with Berries & Honey", meal: ["breakfast"], diet: "vegetarian", allergens: ["dairy"], cal: 320, p: 22, c: 40, f: 8 },
  { id: "f2", name: "Vegan Oats with Almond Milk & Banana", meal: ["breakfast"], diet: "vegan", allergens: ["nuts"], cal: 340, p: 10, c: 62, f: 7 },
  { id: "f3", name: "3-Egg Veggie Omelette with Whole Wheat Toast", meal: ["breakfast"], diet: "vegetarian", allergens: ["egg", "gluten", "dairy"], cal: 400, p: 28, c: 30, f: 18 },
  { id: "f4", name: "Tofu Scramble with Spinach", meal: ["breakfast"], diet: "vegan", allergens: ["soy"], cal: 310, p: 24, c: 18, f: 16 },
  { id: "f5", name: "Protein Smoothie (Whey, Oats, Peanut Butter)", meal: ["breakfast", "snack"], diet: "vegetarian", allergens: ["dairy", "nuts", "gluten"], cal: 420, p: 34, c: 42, f: 14 },
  { id: "f6", name: "Chicken Breast, Brown Rice & Broccoli", meal: ["lunch", "dinner"], diet: "any", allergens: [], cal: 520, p: 42, c: 55, f: 12 },
  { id: "f7", name: "Grilled Salmon with Quinoa & Asparagus", meal: ["lunch", "dinner"], diet: "any", allergens: ["shellfish"], cal: 560, p: 40, c: 42, f: 22 },
  { id: "f8", name: "Chickpea & Spinach Curry with Rice", meal: ["lunch", "dinner"], diet: "vegan", allergens: [], cal: 480, p: 18, c: 74, f: 10 },
  { id: "f9", name: "Paneer Tikka Bowl with Quinoa", meal: ["lunch", "dinner"], diet: "vegetarian", allergens: ["dairy"], cal: 500, p: 26, c: 48, f: 20 },
  { id: "f10", name: "Turkey & Avocado Wrap (Whole Wheat)", meal: ["lunch"], diet: "any", allergens: ["gluten"], cal: 460, p: 32, c: 40, f: 18 },
  { id: "f11", name: "Lentil Soup with Whole Grain Bread", meal: ["lunch", "dinner"], diet: "vegan", allergens: ["gluten"], cal: 410, p: 20, c: 60, f: 8 },
  { id: "f12", name: "Beef Stir-fry with Mixed Vegetables", meal: ["dinner"], diet: "any", allergens: ["soy"], cal: 540, p: 38, c: 34, f: 24 },
  { id: "f13", name: "Baked Tofu & Vegetable Stir-fry", meal: ["dinner"], diet: "vegan", allergens: ["soy"], cal: 430, p: 26, c: 36, f: 16 },
  { id: "f14", name: "Shrimp Tacos with Cabbage Slaw", meal: ["dinner"], diet: "any", allergens: ["shellfish", "gluten"], cal: 470, p: 30, c: 44, f: 16 },
  { id: "f15", name: "Grilled Chicken Caesar Salad", meal: ["lunch"], diet: "any", allergens: ["dairy", "egg"], cal: 440, p: 36, c: 18, f: 24 },
  { id: "f16", name: "Almonds & Apple Slices", meal: ["snack"], diet: "vegan", allergens: ["nuts"], cal: 210, p: 6, c: 22, f: 12 },
  { id: "f17", name: "Cottage Cheese with Pineapple", meal: ["snack"], diet: "vegetarian", allergens: ["dairy"], cal: 180, p: 18, c: 18, f: 4 },
  { id: "f18", name: "Hummus with Carrot & Cucumber Sticks", meal: ["snack"], diet: "vegan", allergens: [], cal: 190, p: 7, c: 20, f: 9 },
  { id: "f19", name: "Protein Bar (Soy-based)", meal: ["snack"], diet: "vegetarian", allergens: ["soy", "nuts"], cal: 220, p: 20, c: 22, f: 8 },
  { id: "f20", name: "Boiled Eggs & Whole Grain Crackers", meal: ["snack"], diet: "vegetarian", allergens: ["egg", "gluten"], cal: 230, p: 16, c: 16, f: 11 },
  { id: "f21", name: "Steel-Cut Oats with Chia & Mixed Berries", meal: ["breakfast"], diet: "vegan", allergens: [], cal: 300, p: 9, c: 55, f: 6 },
  { id: "f22", name: "Grilled Fish, Sweet Potato & Green Beans", meal: ["dinner"], diet: "any", allergens: ["shellfish"], cal: 500, p: 38, c: 46, f: 14 },
];

// Workout templates keyed by `${goal}_${location}`
const WORKOUT_TEMPLATES = {
  loss_home: [
    { day: "Day 1", focus: "Full Body Circuit", exercises: [{ n: "Bodyweight Squats", s: "4", r: "20" }, { n: "Push-ups", s: "4", r: "15" }, { n: "Mountain Climbers", s: "3", r: "40s" }, { n: "Jumping Jacks", s: "3", r: "45s" }, { n: "Plank Hold", s: "3", r: "40s" }] },
    { day: "Day 2", focus: "Cardio + Core", exercises: [{ n: "Brisk Walk / Jog", s: "1", r: "25 min" }, { n: "Bicycle Crunches", s: "3", r: "20" }, { n: "Russian Twists", s: "3", r: "20" }, { n: "High Knees", s: "3", r: "40s" }] },
    { day: "Day 3", focus: "Lower Body + HIIT", exercises: [{ n: "Reverse Lunges", s: "4", r: "14/leg" }, { n: "Glute Bridges", s: "4", r: "18" }, { n: "Burpees", s: "3", r: "12" }, { n: "Wall Sit", s: "3", r: "40s" }] },
    { day: "Day 4", focus: "Upper Body + Core", exercises: [{ n: "Incline Push-ups", s: "4", r: "15" }, { n: "Tricep Dips (chair)", s: "3", r: "15" }, { n: "Superman Hold", s: "3", r: "20" }, { n: "Side Plank", s: "3", r: "30s/side" }] },
  ],
  loss_gym: [
    { day: "Day 1", focus: "Full Body Strength", exercises: [{ n: "Goblet Squats", s: "4", r: "15" }, { n: "Lat Pulldown", s: "4", r: "12" }, { n: "Dumbbell Bench Press", s: "3", r: "12" }, { n: "Cable Crunch", s: "3", r: "20" }] },
    { day: "Day 2", focus: "Cardio Machines + Core", exercises: [{ n: "Treadmill Intervals", s: "1", r: "20 min" }, { n: "Rowing Machine", s: "1", r: "10 min" }, { n: "Hanging Leg Raise", s: "3", r: "15" }] },
    { day: "Day 3", focus: "Lower Body", exercises: [{ n: "Leg Press", s: "4", r: "15" }, { n: "Walking Lunges", s: "3", r: "16" }, { n: "Leg Curl Machine", s: "3", r: "15" }, { n: "Calf Raises", s: "3", r: "20" }] },
    { day: "Day 4", focus: "Upper Body + HIIT Finisher", exercises: [{ n: "Seated Row", s: "4", r: "12" }, { n: "Shoulder Press Machine", s: "3", r: "12" }, { n: "Battle Ropes", s: "4", r: "30s" }] },
  ],
  gain_home: [
    { day: "Day 1", focus: "Push (Chest/Shoulders)", exercises: [{ n: "Push-ups (weighted backpack)", s: "5", r: "12" }, { n: "Pike Push-ups", s: "4", r: "10" }, { n: "Dips (chair)", s: "4", r: "12" }] },
    { day: "Day 2", focus: "Pull (Back/Arms)", exercises: [{ n: "Doorframe Rows", s: "5", r: "12" }, { n: "Towel Bicep Curls", s: "4", r: "15" }, { n: "Superman Rows", s: "4", r: "15" }] },
    { day: "Day 3", focus: "Legs", exercises: [{ n: "Bulgarian Split Squats", s: "5", r: "12/leg" }, { n: "Single-leg Glute Bridge", s: "4", r: "14" }, { n: "Calf Raises", s: "4", r: "20" }] },
    { day: "Day 4", focus: "Core + Conditioning", exercises: [{ n: "Weighted Plank", s: "4", r: "45s" }, { n: "Hollow Body Hold", s: "4", r: "30s" }, { n: "Slow Mountain Climbers", s: "3", r: "20" }] },
  ],
  gain_gym: [
    { day: "Day 1", focus: "Push (Chest/Shoulders/Triceps)", exercises: [{ n: "Barbell Bench Press", s: "5", r: "8" }, { n: "Overhead Press", s: "4", r: "10" }, { n: "Cable Fly", s: "3", r: "12" }, { n: "Tricep Pushdown", s: "3", r: "12" }] },
    { day: "Day 2", focus: "Pull (Back/Biceps)", exercises: [{ n: "Deadlift", s: "5", r: "6" }, { n: "Pull-ups", s: "4", r: "8" }, { n: "Barbell Row", s: "4", r: "10" }, { n: "Barbell Curl", s: "3", r: "12" }] },
    { day: "Day 3", focus: "Legs", exercises: [{ n: "Back Squat", s: "5", r: "8" }, { n: "Romanian Deadlift", s: "4", r: "10" }, { n: "Leg Extension", s: "3", r: "15" }, { n: "Standing Calf Raise", s: "4", r: "15" }] },
    { day: "Day 4", focus: "Arms + Shoulders", exercises: [{ n: "Dumbbell Shoulder Press", s: "4", r: "10" }, { n: "Lateral Raise", s: "4", r: "15" }, { n: "Hammer Curl", s: "3", r: "12" }, { n: "Skull Crushers", s: "3", r: "12" }] },
  ],
  muscle_home: [
    { day: "Day 1", focus: "Upper Body Hypertrophy", exercises: [{ n: "Push-ups (slow tempo)", s: "5", r: "15" }, { n: "Pike Push-ups", s: "4", r: "12" }, { n: "Doorframe Rows", s: "5", r: "15" }] },
    { day: "Day 2", focus: "Lower Body Hypertrophy", exercises: [{ n: "Bulgarian Split Squats", s: "5", r: "15/leg" }, { n: "Jump Squats", s: "4", r: "15" }, { n: "Glute Bridges", s: "4", r: "20" }] },
    { day: "Day 3", focus: "Core & Stability", exercises: [{ n: "Weighted Plank", s: "4", r: "50s" }, { n: "Bicycle Crunches", s: "4", r: "25" }, { n: "Side Plank Reach", s: "3", r: "12/side" }] },
    { day: "Day 4", focus: "Full Body Pump", exercises: [{ n: "Burpee to Push-up", s: "4", r: "12" }, { n: "Reverse Lunges", s: "4", r: "16" }, { n: "Diamond Push-ups", s: "3", r: "10" }] },
    { day: "Day 5", focus: "Active Recovery", exercises: [{ n: "Mobility Flow / Stretch", s: "1", r: "20 min" }, { n: "Light Walk", s: "1", r: "20 min" }] },
  ],
  muscle_gym: [
    { day: "Day 1", focus: "Chest & Triceps", exercises: [{ n: "Barbell Bench Press", s: "5", r: "10" }, { n: "Incline Dumbbell Press", s: "4", r: "12" }, { n: "Cable Fly", s: "3", r: "15" }, { n: "Tricep Pushdown", s: "3", r: "15" }] },
    { day: "Day 2", focus: "Back & Biceps", exercises: [{ n: "Lat Pulldown", s: "5", r: "12" }, { n: "Barbell Row", s: "4", r: "10" }, { n: "Seated Cable Row", s: "3", r: "12" }, { n: "EZ-Bar Curl", s: "3", r: "12" }] },
    { day: "Day 3", focus: "Legs", exercises: [{ n: "Back Squat", s: "5", r: "10" }, { n: "Leg Press", s: "4", r: "12" }, { n: "Leg Curl", s: "3", r: "15" }, { n: "Calf Raise", s: "4", r: "18" }] },
    { day: "Day 4", focus: "Shoulders & Core", exercises: [{ n: "Overhead Press", s: "5", r: "10" }, { n: "Lateral Raise", s: "4", r: "15" }, { n: "Cable Crunch", s: "4", r: "20" }, { n: "Hanging Leg Raise", s: "3", r: "15" }] },
    { day: "Day 5", focus: "Arms Focus", exercises: [{ n: "Close-Grip Bench Press", s: "4", r: "10" }, { n: "Hammer Curl", s: "4", r: "12" }, { n: "Skull Crushers", s: "3", r: "12" }, { n: "Preacher Curl", s: "3", r: "12" }] },
  ],
  maintain_home: [
    { day: "Day 1", focus: "Full Body", exercises: [{ n: "Bodyweight Squats", s: "3", r: "15" }, { n: "Push-ups", s: "3", r: "12" }, { n: "Plank", s: "3", r: "35s" }] },
    { day: "Day 2", focus: "Cardio", exercises: [{ n: "Brisk Walk / Cycle", s: "1", r: "25 min" }, { n: "Stretch Flow", s: "1", r: "10 min" }] },
    { day: "Day 3", focus: "Full Body", exercises: [{ n: "Lunges", s: "3", r: "12/leg" }, { n: "Doorframe Rows", s: "3", r: "12" }, { n: "Bicycle Crunches", s: "3", r: "20" }] },
  ],
  maintain_gym: [
    { day: "Day 1", focus: "Full Body", exercises: [{ n: "Goblet Squat", s: "3", r: "12" }, { n: "Seated Row", s: "3", r: "12" }, { n: "Dumbbell Press", s: "3", r: "12" }] },
    { day: "Day 2", focus: "Cardio + Mobility", exercises: [{ n: "Elliptical", s: "1", r: "20 min" }, { n: "Mobility Circuit", s: "1", r: "10 min" }] },
    { day: "Day 3", focus: "Full Body", exercises: [{ n: "Leg Press", s: "3", r: "12" }, { n: "Lat Pulldown", s: "3", r: "12" }, { n: "Plank", s: "3", r: "40s" }] },
  ],
};

const CHAT_SUGGESTIONS = [
  "What's my calorie target?",
  "How's my streak?",
  "Give me a tip for today",
  "What's on today's workout?",
  "Am I making progress?",
];

/* ---------------------------------------------------------------------
   1. UTILITIES
--------------------------------------------------------------------- */
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));
const uid = (p = "id") => p + "_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const todayStr = () => new Date().toISOString().slice(0, 10);
const escapeHtml = (s = "") => String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
const fmtDate = (d) => new Date(d).toLocaleDateString(undefined, { month: "short", day: "numeric" });
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
function simpleHash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) { h = (h << 5) - h + str.charCodeAt(i); h |= 0; }
  return "h" + Math.abs(h).toString(36);
}
function toast(msg, type = "") {
  const wrap = $("#toastWrap");
  const el = document.createElement("div");
  el.className = "toast " + type;
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => { el.style.opacity = "0"; el.style.transition = "opacity .3s"; setTimeout(() => el.remove(), 300); }, 3200);
}
function daysBetween(a, b) {
  const d1 = new Date(a), d2 = new Date(b);
  return Math.round((d2 - d1) / 86400000);
}

/* ---------------------------------------------------------------------
   2. STORE — localStorage-backed persistence
--------------------------------------------------------------------- */
const Store = {
  getUsers() {
    try { return JSON.parse(localStorage.getItem(LS_USERS)) || []; } catch (e) { return []; }
  },
  saveUsers(users) { localStorage.setItem(LS_USERS, JSON.stringify(users)); },
  getUserById(id) { return this.getUsers().find(u => u.id === id); },
  getUserByEmail(email) { return this.getUsers().find(u => u.email.toLowerCase() === email.toLowerCase()); },
  upsertUser(user) {
    const users = this.getUsers();
    const idx = users.findIndex(u => u.id === user.id);
    if (idx >= 0) users[idx] = user; else users.push(user);
    this.saveUsers(users);
  },
  deleteUser(id) {
    this.saveUsers(this.getUsers().filter(u => u.id !== id));
    localStorage.removeItem(LS_DATA_PREFIX + id);
  },
  getData(userId) {
    try {
      const raw = localStorage.getItem(LS_DATA_PREFIX + userId);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return this.defaultData();
  },
  saveData(userId, data) { localStorage.setItem(LS_DATA_PREFIX + userId, JSON.stringify(data)); },
  defaultData() {
    return {
      profile: null, // set after onboarding
      onboardingComplete: false,
      dietPlan: null,
      workoutPlan: null,
      logs: {}, // date -> {water, meals:{breakfast,lunch,dinner,snack}, workoutDone, sleep}
      streak: 0,
      lastStreakDate: null,
      checkins: [], // {date, weight, note, photo}
      chatHistory: [],
    };
  },
  getSession() { return localStorage.getItem(LS_SESSION); },
  setSession(userId) { localStorage.setItem(LS_SESSION, userId); },
  clearSession() { localStorage.removeItem(LS_SESSION); },
  isAdminSession() { return sessionStorage.getItem(LS_ADMIN_SESSION) === "1"; },
  setAdminSession(v) { v ? sessionStorage.setItem(LS_ADMIN_SESSION, "1") : sessionStorage.removeItem(LS_ADMIN_SESSION); },
};

/* ---------------------------------------------------------------------
   3. AUTH
--------------------------------------------------------------------- */
const Auth = {
  signup(name, email, password) {
    if (!name || !email || !password) throw new Error("All fields are required.");
    if (password.length < 6) throw new Error("Password must be at least 6 characters.");
    if (Store.getUserByEmail(email)) throw new Error("An account with this email already exists.");
    const user = {
      id: uid("u"),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      passHash: simpleHash(password),
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
      status: "active", // active | suspended
      role: "user",
    };
    Store.upsertUser(user);
    Store.saveData(user.id, Store.defaultData());
    Store.setSession(user.id);
    return user;
  },
  login(email, password) {
    const user = Store.getUserByEmail(email);
    if (!user) throw new Error("No account found with this email.");
    if (user.passHash !== simpleHash(password)) throw new Error("Incorrect password.");
    if (user.status === "suspended") throw new Error("This account has been suspended. Contact support.");
    user.lastLogin = new Date().toISOString();
    Store.upsertUser(user);
    Store.setSession(user.id);
    return user;
  },
  logout() { Store.clearSession(); location.hash = "#/login"; },
  currentUser() {
    const id = Store.getSession();
    if (!id) return null;
    const u = Store.getUserById(id);
    if (!u || u.status === "suspended") return null;
    return u;
  },
  seedDemo() {
    if (Store.getUserByEmail("demo@grit.app")) return;
    const user = {
      id: uid("u"), name: "Alex Rivera", email: "demo@grit.app", passHash: simpleHash("demo1234"),
      createdAt: new Date(Date.now() - 20 * 86400000).toISOString(),
      lastLogin: new Date().toISOString(), status: "active", role: "user",
    };
    Store.upsertUser(user);
    const profile = {
      age: 27, gender: "male", heightCm: 178, weightKg: 82, goal: "loss",
      activity: "moderate", location: "gym", dietPref: "any", allergies: ["nuts"],
    };
    const data = Store.defaultData();
    data.profile = profile;
    data.onboardingComplete = true;
    data.dietPlan = DietGen.generate(profile);
    data.workoutPlan = WorkoutGen.generate(profile);
    // seed 9 days of logs + streak
    let streak = 0;
    for (let i = 9; i >= 1; i--) {
      const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
      const complete = i !== 4 && i !== 7; // two broken days
      data.logs[d] = {
        water: complete ? 8 : Math.floor(Math.random() * 5),
        meals: { breakfast: complete, lunch: complete, dinner: complete, snack: complete || Math.random() > 0.5 },
        workoutDone: complete,
        sleep: complete ? 7.5 : 5,
      };
      streak = complete ? streak + 1 : 0;
    }
    data.streak = streak;
    data.lastStreakDate = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    // seed checkins
    let w = profile.weightKg + 3.5;
    for (let i = 8; i >= 0; i--) {
      w -= (Math.random() * 0.5);
      data.checkins.push({ date: new Date(Date.now() - i * 7 * 86400000).toISOString().slice(0, 10), weight: Math.round(w * 10) / 10, note: "" });
    }
    Store.saveData(user.id, data);
  },
};

/* ---------------------------------------------------------------------
   4. CALCULATORS — BMI / BMR / TDEE / Macros (Mifflin-St Jeor)
--------------------------------------------------------------------- */
const Calc = {
  bmi(weightKg, heightCm) {
    const h = heightCm / 100;
    return Math.round((weightKg / (h * h)) * 10) / 10;
  },
  bmiCategory(bmi) {
    if (bmi < 18.5) return "Underweight";
    if (bmi < 25) return "Healthy range";
    if (bmi < 30) return "Overweight";
    return "Obese";
  },
  bmr(profile) {
    const { weightKg, heightCm, age, gender } = profile;
    const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
    return gender === "male" ? base + 5 : base - 161;
  },
  activityMultiplier(level) {
    return { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, veryActive: 1.9 }[level] || 1.375;
  },
  tdee(profile) { return this.bmr(profile) * this.activityMultiplier(profile.activity); },
  targetCalories(profile) {
    const tdee = this.tdee(profile);
    const adj = { loss: -500, gain: 350, muscle: 250, maintain: 0 }[profile.goal] || 0;
    return Math.round(tdee + adj);
  },
  macros(profile) {
    const cals = this.targetCalories(profile);
    const proteinFactor = { loss: 2.0, gain: 1.8, muscle: 2.2, maintain: 1.6 }[profile.goal] || 1.6;
    const proteinG = Math.round(profile.weightKg * proteinFactor);
    const fatCals = cals * 0.27;
    const fatG = Math.round(fatCals / 9);
    const proteinCals = proteinG * 4;
    const carbG = Math.max(0, Math.round((cals - fatCals - proteinCals) / 4));
    return { calories: cals, proteinG, carbG, fatG };
  },
  fitnessScore(data) {
    if (!data.profile) return 0;
    const logs = Object.values(data.logs || {});
    const recent = logs.slice(-7);
    if (!recent.length) return 20;
    let sum = 0;
    recent.forEach(l => {
      let s = 0;
      s += Math.min(l.water || 0, 8) / 8 * 25;
      const mealsC = l.meals ? Object.values(l.meals).filter(Boolean).length : 0;
      s += (mealsC / 4) * 25;
      s += l.workoutDone ? 30 : 0;
      s += Math.min(l.sleep || 0, 8) / 8 * 20;
      sum += s;
    });
    const base = sum / recent.length;
    const streakBonus = Math.min(data.streak || 0, 15);
    return Math.round(clamp(base + streakBonus, 0, 100));
  },
};

/* ---------------------------------------------------------------------
   5. DIET PLAN GENERATOR — rule-based, allergy-aware
--------------------------------------------------------------------- */
const DietGen = {
  eligible(profile, mealType) {
    return FOODS.filter(f => {
      if (!f.meal.includes(mealType)) return false;
      if (profile.dietPref === "vegan" && f.diet !== "vegan") return false;
      if (profile.dietPref === "vegetarian" && f.diet === "any") return false;
      const allergies = profile.allergies || [];
      if (f.allergens.some(a => allergies.includes(a))) return false;
      return true;
    });
  },
  pickClosest(options, targetCal, exclude = []) {
    const pool = options.filter(o => !exclude.includes(o.id));
    const use = pool.length ? pool : options;
    if (!use.length) return null;
    use.sort((a, b) => Math.abs(a.cal - targetCal) - Math.abs(b.cal - targetCal));
    // small randomization among top 3 closest for variety
    const top = use.slice(0, Math.min(3, use.length));
    return top[Math.floor(Math.random() * top.length)];
  },
  generate(profile, seedExclude = []) {
    const macroTarget = Calc.macros(profile);
    const cals = macroTarget.calories;
    const split = { breakfast: 0.25, lunch: 0.35, dinner: 0.30, snack: 0.10 };
    const plan = { generatedAt: new Date().toISOString(), targets: macroTarget, meals: {} };
    let totals = { cal: 0, p: 0, c: 0, f: 0 };
    ["breakfast", "lunch", "dinner", "snack"].forEach(mt => {
      const opts = this.eligible(profile, mt);
      const item = this.pickClosest(opts, cals * split[mt], seedExclude);
      plan.meals[mt] = item || null;
      if (item) { totals.cal += item.cal; totals.p += item.p; totals.c += item.c; totals.f += item.f; }
    });
    plan.totals = totals;
    plan.warning = Object.values(plan.meals).some(m => !m) ? "Limited matches for your diet + allergy filters — showing the closest available options." : null;
    return plan;
  },
};

/* ---------------------------------------------------------------------
   6. WORKOUT PLAN GENERATOR
--------------------------------------------------------------------- */
const WorkoutGen = {
  generate(profile) {
    const key = `${profile.goal}_${profile.location}`;
    const template = WORKOUT_TEMPLATES[key] || WORKOUT_TEMPLATES.maintain_home;
    const days = template.map(d => ({
      day: d.day, focus: d.focus,
      exercises: d.exercises.map(e => ({ id: uid("ex"), name: e.n, sets: e.s, reps: e.r })),
    }));
    return { generatedAt: new Date().toISOString(), goal: profile.goal, location: profile.location, days };
  },
};

/* ---------------------------------------------------------------------
   7. HABIT TRACKER LOGIC
--------------------------------------------------------------------- */
const Habits = {
  getLog(data, date = todayStr()) {
    if (!data.logs[date]) {
      data.logs[date] = { water: 0, meals: { breakfast: false, lunch: false, dinner: false, snack: false }, workoutDone: false, sleep: 0 };
    }
    return data.logs[date];
  },
  isComplete(log) {
    if (!log) return false;
    const mealsDone = log.meals && Object.values(log.meals).every(Boolean);
    return (log.water >= 8) && mealsDone && log.workoutDone && (log.sleep >= 7);
  },
  recomputeStreak(data) {
    // Walk backwards from today counting consecutive complete days (today optional if not finished yet)
    let streak = 0;
    let d = new Date();
    // don't penalize for "today" being incomplete while day is in progress; start check from yesterday backward,
    // then add today separately if complete.
    const todayLog = data.logs[todayStr()];
    let cursor = new Date();
    if (this.isComplete(todayLog)) {
      streak++;
    }
    cursor.setDate(cursor.getDate() - 1);
    while (true) {
      const key = cursor.toISOString().slice(0, 10);
      const log = data.logs[key];
      if (log && this.isComplete(log)) { streak++; cursor.setDate(cursor.getDate() - 1); }
      else break;
    }
    data.streak = streak;
    return streak;
  },
};

/* ---------------------------------------------------------------------
   8. PROGRESS TRACKING
--------------------------------------------------------------------- */
const Progress = {
  addCheckin(data, weight, note, photo) {
    data.checkins.push({ date: todayStr(), weight: Number(weight), note: note || "", photo: photo || null });
    data.checkins.sort((a, b) => new Date(a.date) - new Date(b.date));
  },
  trendInsight(checkins, goal) {
    if (checkins.length < 2) return "Log a couple more weekly check-ins and I'll start spotting trends for you.";
    const recent = checkins.slice(-4);
    const delta = recent[recent.length - 1].weight - recent[0].weight;
    const abs = Math.abs(delta).toFixed(1);
    if (Math.abs(delta) < 0.2) return `Your weight has held steady (±${abs} kg) over your last ${recent.length} check-ins.`;
    const direction = delta < 0 ? "down" : "up";
    let verdict = "";
    if (goal === "loss") verdict = delta < 0 ? "— right on track for your weight-loss goal." : "— trending the wrong way for a loss goal, consider tightening up meals or adding activity.";
    else if (goal === "gain" || goal === "muscle") verdict = delta > 0 ? "— good, that's the surplus doing its job." : "— you may need to eat a bit more to hit your goal.";
    else verdict = "— keep an eye on it relative to your maintenance target.";
    return `You're ${direction} ${abs} kg over your last ${recent.length} check-ins ${verdict}`;
  },
};

/* ---------------------------------------------------------------------
   9. CHATBOT (rule-based, reads real stored user data — lightweight RAG)
--------------------------------------------------------------------- */
const Chatbot = {
  respond(msg, data) {
    const m = msg.toLowerCase();
    const p = data.profile;
    if (!p) return "Finish onboarding first and I'll be able to give you personalized answers about your plan!";

    if (/calorie|cals\b|how much.*eat/.test(m)) {
      const t = Calc.macros(p);
      return `Your daily target is ${t.calories} kcal — roughly ${t.proteinG}g protein, ${t.carbG}g carbs, ${t.fatG}g fat. That's based on your Mifflin-St Jeor BMR and ${p.activity} activity level, adjusted for your ${this.goalLabel(p.goal)} goal.`;
    }
    if (/streak/.test(m)) {
      const s = data.streak || 0;
      if (s === 0) return "Your streak is at 0 right now — complete today's water, meals, workout, and sleep goals to start a new one.";
      return `You're on a ${s}-day streak 🔥. Keep hitting water, all 4 meals, your workout, and 7+ hrs sleep today to extend it.`;
    }
    if (/workout.*today|today.*workout|training today/.test(m)) {
      if (!data.workoutPlan) return "You don't have a workout plan yet — head to the Workout tab to generate one.";
      const idx = (this.dayIndexSinceStart(data)) % data.workoutPlan.days.length;
      const d = data.workoutPlan.days[idx];
      return `Today's session: ${d.day} — ${d.focus}. ${d.exercises.length} exercises: ${d.exercises.map(e => e.name).join(", ")}.`;
    }
    if (/progress|on track|doing (ok|okay|good|well)/.test(m)) {
      const insight = Progress.trendInsight(data.checkins, p.goal);
      const score = Calc.fitnessScore(data);
      return `Your fitness score is ${score}/100. ${insight}`;
    }
    if (/tip|advice|motivat/.test(m)) {
      return this.tipFor(p, data);
    }
    if (/water/.test(m)) {
      const log = data.logs[todayStr()];
      const w = log ? log.water : 0;
      return `You've logged ${w}/8 glasses of water today. ${w < 8 ? "A couple more glasses would round that out." : "Nicely hydrated today 👏"}`;
    }
    if (/bmi/.test(m)) {
      const bmi = Calc.bmi(p.weightKg, p.heightCm);
      return `Your current BMI is ${bmi} (${Calc.bmiCategory(bmi)}). Remember, BMI is a rough screening number, not a full picture of your fitness.`;
    }
    if (/diet plan|what.*eat|meal/.test(m)) {
      if (!data.dietPlan) return "No diet plan yet — generate one from the Diet Plan tab.";
      const meals = data.dietPlan.meals;
      return `Today's plan: Breakfast — ${meals.breakfast?.name || "—"}; Lunch — ${meals.lunch?.name || "—"}; Dinner — ${meals.dinner?.name || "—"}; Snack — ${meals.snack?.name || "—"}.`;
    }
    if (/hi|hello|hey/.test(m)) return `Hey ${data.profile ? "" : ""}! I'm your STREAKR coach. Ask me about your calories, streak, today's workout, or your progress trend.`;
    if (/thank/.test(m)) return "Anytime — that's what I'm here for. Go get today's session done 💪";
    return "I can help with your calorie target, streak, today's workout, water intake, BMI, or your progress trend — try asking me one of those!";
  },
  goalLabel(g) { return { loss: "weight loss", gain: "weight gain", muscle: "muscle building", maintain: "maintenance" }[g] || g; },
  dayIndexSinceStart(data) {
    if (!data.workoutPlan) return 0;
    const start = new Date(data.workoutPlan.generatedAt);
    const diff = Math.max(0, daysBetween(start, new Date()));
    return diff;
  },
  tipFor(p, data) {
    const tips = [
      "Prep tomorrow's meals tonight — future-you will thank you.",
      "Aim to hit protein first at each meal; it curbs cravings later.",
      "A 10-minute walk after meals can meaningfully help blood sugar and digestion.",
      "Consistency beats intensity — a done-at-70% workout still counts.",
      "Sleep is part of the plan, not separate from it. Protect your 7+ hours.",
      "Track your water intake early in the day so you're not chugging it at 9pm.",
    ];
    return tips[Math.floor(Math.random() * tips.length)];
  },
};

/* ---------------------------------------------------------------------
   10. ADMIN
--------------------------------------------------------------------- */
const Admin = {
  checkPasscode(code) { return code === ADMIN_PASSCODE; },
  analytics() {
    const users = Store.getUsers();
    const now = new Date();
    const active7 = users.filter(u => daysBetween(u.lastLogin, now) <= 7).length;
    const active1 = users.filter(u => daysBetween(u.lastLogin, now) <= 1).length;
    let scoreSum = 0, scoreCount = 0, completeCount = 0;
    users.forEach(u => {
      const d = Store.getData(u.id);
      if (d.onboardingComplete) {
        completeCount++;
        scoreSum += Calc.fitnessScore(d);
        scoreCount++;
      }
    });
    const avgScore = scoreCount ? Math.round(scoreSum / scoreCount) : 0;
    // signups per day, last 14 days
    const days = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now); d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const count = users.filter(u => (u.createdAt || "").slice(0, 10) === key).length;
      days.push({ date: key, count });
    }
    return {
      totalUsers: users.length,
      activeWeekly: active7,
      activeDaily: active1,
      onboardedRate: users.length ? Math.round((completeCount / users.length) * 100) : 0,
      avgScore,
      suspended: users.filter(u => u.status === "suspended").length,
      signupSeries: days,
    };
  },
  setStatus(userId, status) {
    const u = Store.getUserById(userId);
    if (!u) return;
    u.status = status;
    Store.upsertUser(u);
  },
  toggleRole(userId) {
    const u = Store.getUserById(userId);
    if (!u) return;
    u.role = u.role === "pro" ? "user" : "pro";
    Store.upsertUser(u);
  },
  deleteUser(userId) { Store.deleteUser(userId); },
};

/* ---------------------------------------------------------------------
   11. MODULE STATE (transient UI state, not persisted)
--------------------------------------------------------------------- */
const UI = {
  authTab: "login",
  onboardStep: 1,
  onboardDraft: {},
  adminTab: "overview",
  adminSearch: "",
  adminFilter: "all",
  dietExclude: [],
  chatDraft: "",
};

/* ---------------------------------------------------------------------
   12. SHARED LAYOUT CHROME
--------------------------------------------------------------------- */
const NAV_ITEMS = [
  { path: "/dashboard", label: "Dashboard", icon: "&#9679;" },
  { path: "/diet", label: "Diet Plan", icon: "&#127814;" },
  { path: "/workout", label: "Workout", icon: "&#127947;" },
  { path: "/tracker", label: "Habit Tracker", icon: "&#9989;" },
  { path: "/progress", label: "Progress", icon: "&#128200;" },
  { path: "/chat", label: "Coach Chat", icon: "&#128172;" },
  { path: "/profile", label: "Profile", icon: "&#128100;" },
];

function shell(contentHtml, activePath, user) {
  const initials = (user.name || "?").split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();
  return `
  <div class="shell">
    <aside class="sidebar">
      <div class="brand"><span class="flame">&#128293;</span><span class="brand-name">STREAKR</span></div>
      <nav>
        ${NAV_ITEMS.map(n => `
          <div class="nav-item ${activePath === n.path ? "active" : ""}" onclick="location.hash='#${n.path}'">
            <span class="nav-icon">${n.icon}</span><span>${n.label}</span>
          </div>`).join("")}
      </nav>
      <div class="sidebar-foot">
        <div class="nav-item" style="cursor:default;">
          <span class="avatar">${initials}</span>
          <span style="font-size:12.5px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(user.name)}</span>
        </div>
        <div class="nav-item" onclick="App.logout()"><span class="nav-icon">&#8617;</span><span>Log out</span></div>
      </div>
    </aside>
    <main class="main">${contentHtml}</main>
  </div>`;
}

function adminShellWrap(contentHtml, activeTab) {
  const tabs = [["overview", "Overview"], ["users", "Users"], ["logs", "Logs"]];
  return `
  <div class="shell">
    <aside class="sidebar">
      <div class="brand"><span class="flame">&#128737;</span><span class="brand-name">STREAKR ADMIN</span></div>
      <nav>
        ${tabs.map(([k, l]) => `<div class="nav-item ${activeTab === k ? "active" : ""}" onclick="App.setAdminTab('${k}')"><span class="nav-icon">&#9632;</span><span>${l}</span></div>`).join("")}
      </nav>
      <div class="sidebar-foot">
        <div class="nav-item" onclick="App.adminLogout()"><span class="nav-icon">&#8617;</span><span>Exit admin</span></div>
      </div>
    </aside>
    <main class="main">${contentHtml}</main>
  </div>`;
}

/* ---------------------------------------------------------------------
   13. SCREEN: AUTH (Login / Sign up)
--------------------------------------------------------------------- */
function renderAuth() {
  const tab = UI.authTab;
  return `
  <div style="display:flex; min-height:100vh;">
    <div class="bg-grid" style="flex:1.1; background-color:var(--ink-2); display:flex; flex-direction:column; justify-content:space-between; padding:52px; position:relative; overflow:hidden;">
      <div>
        <div style="display:flex; align-items:center; gap:10px;"><span style="font-size:26px;">&#128293;</span><span class="brand-name" style="font-size:28px;">STREAKR</span></div>
      </div>
      <div>
        <div class="eyebrow">Your Streak Starts Today</div>
        <h1 style="font-size:64px; line-height:.95; margin:6px 0 18px 0; max-width:520px;">Don't break<br>the chain.<br><span style="color:var(--blaze-2);">Just show up.</span></h1>
        <p style="color:var(--slate); max-width:420px; font-size:15px;">Body-aware diet plans, split-by-goal workouts, and a coach that actually reads your real progress data — one streak at a time. No fluff, no guesswork.</p>
      </div>
      <div class="grid grid-3" style="max-width:520px;">
        <div><div class="stat-num" style="font-size:24px;">4.9K+</div><div class="stat-label">Streaks lit &#128293;</div></div>
        <div><div class="stat-num" style="font-size:24px;">86%</div><div class="stat-label">Plan adherence</div></div>
        <div><div class="stat-num" style="font-size:24px;">7-day</div><div class="stat-label">Avg. streak</div></div>
      </div>
    </div>
    <div style="flex:1; display:flex; align-items:center; justify-content:center; padding:40px; background:var(--ink);">
      <div style="width:100%; max-width:380px;">
        <div class="tabbar">
          <button class="${tab === "login" ? "active" : ""}" onclick="App.setAuthTab('login')">Log in</button>
          <button class="${tab === "signup" ? "active" : ""}" onclick="App.setAuthTab('signup')">Sign up</button>
        </div>
        ${tab === "login" ? renderLoginForm() : renderSignupForm()}
        <div class="divider"></div>
        <div style="text-align:center;"><a href="#/admin-login" style="font-size:12.5px; color:var(--slate);">Admin access &rarr;</a></div>
      </div>
    </div>
  </div>`;
}

function renderLoginForm() {
  return `
  <form id="loginForm" onsubmit="App.handleLogin(event)">
    <h2 style="font-size:24px; margin:0 0 4px 0;">Welcome back</h2>
    <p style="color:var(--slate); font-size:13.5px; margin:0 0 22px 0;">Log in to pick up where you left off.</p>
    <div class="field"><label>Email</label><input type="email" id="loginEmail" placeholder="you@example.com" required></div>
    <div class="field"><label>Password</label><input type="password" id="loginPassword" placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;" required></div>
    <div class="error-text" id="loginError"></div>
    <button type="submit" class="btn btn-blaze btn-block">Log in</button>
    <button type="button" class="btn btn-outline btn-block" style="margin-top:10px;" onclick="App.fillDemo()">Use demo account</button>
  </form>`;
}
function renderSignupForm() {
  return `
  <form id="signupForm" onsubmit="App.handleSignup(event)">
    <h2 style="font-size:24px; margin:0 0 4px 0;">Create your account</h2>
    <p style="color:var(--slate); font-size:13.5px; margin:0 0 22px 0;">Free. Takes about a minute.</p>
    <div class="field"><label>Full name</label><input type="text" id="suName" placeholder="Jordan Lee" required></div>
    <div class="field"><label>Email</label><input type="email" id="suEmail" placeholder="you@example.com" required></div>
    <div class="field"><label>Password</label><input type="password" id="suPassword" placeholder="At least 6 characters" required></div>
    <div class="error-text" id="signupError"></div>
    <button type="submit" class="btn btn-blaze btn-block">Create account</button>
  </form>`;
}

/* ---------------------------------------------------------------------
   14. SCREEN: ONBOARDING WIZARD
--------------------------------------------------------------------- */
const ONBOARD_TOTAL_STEPS = 5;
function renderOnboarding(user) {
  const step = UI.onboardStep;
  const d = UI.onboardDraft;
  const stepLabels = ["Body stats", "Your goal", "Activity", "Where you train", "Diet & allergies"];
  let inner = "";
  if (step === 1) {
    inner = `
    <div class="grid grid-2">
      <div class="field"><label>Age</label><input type="number" id="ob_age" min="13" max="100" value="${d.age || ""}" placeholder="27" oninput="App.setOnboardSilent('age', this.value)"></div>
      <div class="field"><label>Gender (for BMR calc)</label>
        <div class="pill-group">
          <div class="pill-choice ${d.gender === "male" ? "active" : ""}" onclick="App.setOnboard('gender','male')">Male</div>
          <div class="pill-choice ${d.gender === "female" ? "active" : ""}" onclick="App.setOnboard('gender','female')">Female</div>
        </div>
      </div>
      <div class="field"><label>Height (cm)</label><input type="number" id="ob_height" min="120" max="230" value="${d.heightCm || ""}" placeholder="175" oninput="App.setOnboardSilent('heightCm', this.value)"></div>
      <div class="field"><label>Weight (kg)</label><input type="number" id="ob_weight" min="30" max="250" value="${d.weightKg || ""}" placeholder="72" oninput="App.setOnboardSilent('weightKg', this.value)"></div>
    </div>`;
  } else if (step === 2) {
    const goals = [["loss", "Weight Loss", "Trim down with a calorie deficit"], ["gain", "Weight Gain", "Build size with a surplus"], ["muscle", "Build Muscle", "Hypertrophy-focused split"], ["maintain", "Maintenance", "Stay consistent at current weight"]];
    inner = `<div class="grid grid-2">${goals.map(([k, t, s]) => `
      <div class="card-choice ${d.goal === k ? "active" : ""}" onclick="App.setOnboard('goal','${k}')">
        <div style="font-weight:700; margin-bottom:4px;">${t}</div><div style="font-size:12.5px; color:var(--slate);">${s}</div>
      </div>`).join("")}</div>`;
  } else if (step === 3) {
    const levels = [["sedentary", "Sedentary", "Little to no exercise"], ["light", "Light", "1-3 days / week"], ["moderate", "Moderate", "3-5 days / week"], ["active", "Active", "6-7 days / week"], ["veryActive", "Very Active", "Physical job + training"]];
    inner = `<div class="pill-group" style="flex-direction:column; align-items:stretch;">${levels.map(([k, t, s]) => `
      <div class="card-choice ${d.activity === k ? "active" : ""}" style="display:flex; justify-content:space-between; align-items:center;" onclick="App.setOnboard('activity','${k}')">
        <div><div style="font-weight:700;">${t}</div><div style="font-size:12.5px; color:var(--slate);">${s}</div></div>
      </div>`).join("")}</div>`;
  } else if (step === 4) {
    inner = `<div class="grid grid-2">
      <div class="card-choice ${d.location === "home" ? "active" : ""}" onclick="App.setOnboard('location','home')">
        <div style="font-weight:700; margin-bottom:4px;">&#127968; Home</div><div style="font-size:12.5px; color:var(--slate);">Bodyweight, minimal equipment</div></div>
      <div class="card-choice ${d.location === "gym" ? "active" : ""}" onclick="App.setOnboard('location','gym')">
        <div style="font-weight:700; margin-bottom:4px;">&#127947; Gym</div><div style="font-size:12.5px; color:var(--slate);">Full equipment access</div></div>
    </div>`;
  } else if (step === 5) {
    const diets = [["any", "Anything"], ["vegetarian", "Vegetarian"], ["vegan", "Vegan"]];
    const allergyList = ["dairy", "gluten", "nuts", "egg", "soy", "shellfish"];
    const allergies = d.allergies || [];
    inner = `
    <div class="field"><label>Diet preference</label>
      <div class="pill-group">${diets.map(([k, t]) => `<div class="pill-choice ${d.dietPref === k ? "active" : ""}" onclick="App.setOnboard('dietPref','${k}')">${t}</div>`).join("")}</div>
    </div>
    <div class="field"><label>Allergies / intolerances</label>
      <div class="pill-group">${allergyList.map(a => `<div class="pill-choice ${allergies.includes(a) ? "active" : ""}" onclick="App.toggleAllergy('${a}')">${a[0].toUpperCase() + a.slice(1)}</div>`).join("")}</div>
    </div>`;
  }
  const canNext = validateOnboardStep(step, d);
  return `
  <div style="min-height:100vh; display:flex; align-items:center; justify-content:center; padding:30px;">
    <div class="card" style="width:100%; max-width:560px;">
      <div class="eyebrow">Setup &middot; Step ${step} of ${ONBOARD_TOTAL_STEPS}</div>
      <h2 style="font-size:26px; margin:2px 0 20px 0;">${stepLabels[step - 1]}</h2>
      <div class="progress-track" style="margin-bottom:26px;"><div class="progress-fill" style="width:${(step / ONBOARD_TOTAL_STEPS) * 100}%;"></div></div>
      ${inner}
      <div style="display:flex; justify-content:space-between; margin-top:28px;">
        ${step > 1 ? `<button class="btn btn-outline" onclick="App.onboardBack()">Back</button>` : `<span></span>`}
        ${step < ONBOARD_TOTAL_STEPS
          ? `<button class="btn btn-blaze" id="obContinueBtn" ${canNext ? "" : "disabled"} onclick="App.onboardNext()">Continue</button>`
          : `<button class="btn btn-blaze" ${canNext ? "" : "disabled"} onclick="App.finishOnboarding()">Build my plan &#128293;</button>`}
      </div>
    </div>
  </div>`;
}
function validateOnboardStep(step, d) {
  if (step === 1) return d.age > 0 && d.gender && d.heightCm > 0 && d.weightKg > 0;
  if (step === 2) return !!d.goal;
  if (step === 3) return !!d.activity;
  if (step === 4) return !!d.location;
  if (step === 5) return !!d.dietPref;
  return true;
}

/* ---------------------------------------------------------------------
   15. SCREEN: DASHBOARD
--------------------------------------------------------------------- */
function renderDashboard(user, data) {
  const p = data.profile;
  const bmi = Calc.bmi(p.weightKg, p.heightCm);
  const macros = Calc.macros(p);
  const score = Calc.fitnessScore(data);
  const todayLog = Habits.getLog(data);
  const mealsDone = Object.values(todayLog.meals).filter(Boolean).length;
  const streak = data.streak || 0;
  const lastCheckin = data.checkins[data.checkins.length - 1];
  const firstCheckin = data.checkins[0];
  const weightDelta = lastCheckin && firstCheckin ? (lastCheckin.weight - firstCheckin.weight) : 0;

  return shell(`
    <div class="topbar">
      <div><div class="eyebrow">Welcome back</div><h1 style="font-size:30px; margin:0;">${escapeHtml(user.name.split(" ")[0])}</h1></div>
      <div class="card card-tight" style="display:flex; align-items:center; gap:10px;">
        <span style="font-size:22px;">&#128293;</span>
        <div><div class="stat-num" style="font-size:22px;">${streak}</div><div class="stat-label" style="margin-top:0;">Day streak</div></div>
      </div>
    </div>

    <div class="grid grid-4" style="margin-bottom:20px;">
      <div class="card"><div class="eyebrow">Fitness Score</div><div class="stat-num">${score}<span style="font-size:16px; color:var(--slate);">/100</span></div><div class="progress-track" style="margin-top:12px;"><div class="progress-fill" style="width:${score}%;"></div></div></div>
      <div class="card"><div class="eyebrow">Daily Target</div><div class="stat-num">${macros.calories}<span style="font-size:14px; color:var(--slate);"> kcal</span></div><div class="stat-label">P ${macros.proteinG}g &middot; C ${macros.carbG}g &middot; F ${macros.fatG}g</div></div>
      <div class="card"><div class="eyebrow">BMI</div><div class="stat-num">${bmi}</div><div class="stat-label">${Calc.bmiCategory(bmi)}</div></div>
      <div class="card"><div class="eyebrow">Weight Trend</div><div class="stat-num">${data.checkins.length ? (weightDelta <= 0 ? "" : "+") + weightDelta.toFixed(1) : "—"}<span style="font-size:14px; color:var(--slate);"> kg</span></div><div class="stat-label">${data.checkins.length ? "since first check-in" : "no check-ins yet"}</div></div>
    </div>

    <div class="grid grid-2">
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
          <div class="eyebrow" style="margin:0;">Today's Habits</div>
          <a href="#/tracker">Open tracker &rarr;</a>
        </div>
        <div class="stat-label" style="margin-bottom:10px;">${mealsDone}/4 meals &middot; ${todayLog.water}/8 water &middot; sleep ${todayLog.sleep || 0}h ${todayLog.workoutDone ? "&middot; workout done" : ""}</div>
        <div class="progress-track"><div class="progress-fill" style="width:${Math.round((mealsDone / 4) * 40 + (Math.min(todayLog.water, 8) / 8) * 30 + (todayLog.workoutDone ? 30 : 0))}%;"></div></div>
      </div>
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
          <div class="eyebrow" style="margin:0;">Today's Plan</div>
          <a href="#/workout">Open workout &rarr;</a>
        </div>
        ${data.workoutPlan ? (() => {
          const idx = Chatbot.dayIndexSinceStart(data) % data.workoutPlan.days.length;
          const d2 = data.workoutPlan.days[idx];
          return `<div style="font-weight:700; margin-bottom:4px;">${d2.day} — ${d2.focus}</div><div class="stat-label">${d2.exercises.length} exercises</div>`;
        })() : `<div class="stat-label">No workout plan yet.</div>`}
      </div>
    </div>

    <div class="card" style="margin-top:20px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
        <div class="eyebrow" style="margin:0;">Coach Says</div>
        <a href="#/chat">Chat with coach &rarr;</a>
      </div>
      <p style="margin:6px 0 0 0; color:var(--chalk-dim);">${escapeHtml(Progress.trendInsight(data.checkins, p.goal))}</p>
    </div>
  `, "/dashboard", user);
}

/* ---------------------------------------------------------------------
   16. SCREEN: DIET PLAN
--------------------------------------------------------------------- */
function renderDiet(user, data) {
  const plan = data.dietPlan;
  const p = data.profile;
  const mealOrder = [["breakfast", "Breakfast"], ["lunch", "Lunch"], ["dinner", "Dinner"], ["snack", "Snack"]];
  return shell(`
    <div class="topbar">
      <div><div class="eyebrow">Nutrition</div><h1 style="font-size:30px; margin:0;">Diet Plan</h1></div>
      <button class="btn btn-blaze" onclick="App.regenerateDiet()">&#8635; Regenerate</button>
    </div>
    ${plan ? `
    <div class="grid grid-4" style="margin-bottom:20px;">
      <div class="card"><div class="eyebrow">Target</div><div class="stat-num">${plan.targets.calories}</div><div class="stat-label">kcal / day</div></div>
      <div class="card"><div class="eyebrow">Protein</div><div class="stat-num">${plan.totals.p}g</div><div class="stat-label">of ${plan.targets.proteinG}g goal</div></div>
      <div class="card"><div class="eyebrow">Carbs</div><div class="stat-num">${plan.totals.c}g</div><div class="stat-label">of ${plan.targets.carbG}g goal</div></div>
      <div class="card"><div class="eyebrow">Fat</div><div class="stat-num">${plan.totals.f}g</div><div class="stat-label">of ${plan.targets.fatG}g goal</div></div>
    </div>
    ${plan.warning ? `<div class="card" style="border-color:var(--blaze); background:var(--blaze-dim); margin-bottom:20px;">${plan.warning}</div>` : ""}
    <div class="grid grid-2">
      ${mealOrder.map(([key, label]) => {
        const item = plan.meals[key];
        return `<div class="card">
          <div class="eyebrow">${label}</div>
          ${item ? `
            <div style="font-weight:700; font-size:16px; margin:6px 0 10px 0;">${escapeHtml(item.name)}</div>
            <div class="stat-label" style="margin-bottom:10px;">${item.cal} kcal &middot; P${item.p}g / C${item.c}g / F${item.f}g</div>
            ${item.allergens.length ? `<div style="font-size:11.5px; color:var(--slate-dim);">Contains: ${item.allergens.join(", ")}</div>` : ""}
          ` : `<div class="stat-label">No match found for your filters.</div>`}
        </div>`;
      }).join("")}
    </div>
    <div class="card" style="margin-top:20px;">
      <div class="eyebrow">Filters in use</div>
      <div class="pill-group" style="margin-top:8px;">
        <span class="badge badge-ok">${p.dietPref === "any" ? "No diet restriction" : p.dietPref}</span>
        ${(p.allergies || []).map(a => `<span class="badge badge-warn">No ${a}</span>`).join("")}
        ${(p.allergies || []).length === 0 ? `<span class="badge badge-off">No allergies set</span>` : ""}
      </div>
    </div>
    ` : `<div class="card empty-state"><div class="glyph">&#127814;</div>No diet plan yet.<br><button class="btn btn-blaze" style="margin-top:14px;" onclick="App.regenerateDiet()">Generate my plan</button></div>`}
  `, "/diet", user);
}

/* ---------------------------------------------------------------------
   17. SCREEN: WORKOUT PLAN
--------------------------------------------------------------------- */
function renderWorkout(user, data) {
  const plan = data.workoutPlan;
  const todayKey = todayStr();
  const doneSet = data.logs[todayKey]?.exerciseChecks || {};
  return shell(`
    <div class="topbar">
      <div><div class="eyebrow">Training</div><h1 style="font-size:30px; margin:0;">Workout Plan</h1></div>
      <button class="btn btn-blaze" onclick="App.regenerateWorkout()">&#8635; Regenerate</button>
    </div>
    ${plan ? `
    <div class="stat-label" style="margin-bottom:16px;">${plan.location === "home" ? "Home" : "Gym"} split &middot; built for ${Chatbot.goalLabel(plan.goal)}</div>
    <div class="grid grid-2">
      ${plan.days.map((d, di) => `
        <div class="card">
          <div class="eyebrow">${d.day}</div>
          <div style="font-weight:700; font-size:17px; margin:4px 0 14px 0;">${d.focus}</div>
          ${d.exercises.map(ex => `
            <label class="checkbox-row ${doneSet[ex.id] ? "done" : ""}">
              <input type="checkbox" ${doneSet[ex.id] ? "checked" : ""} onchange="App.toggleExercise('${ex.id}')">
              <div style="flex:1;"><div style="font-weight:600; font-size:13.5px;">${escapeHtml(ex.name)}</div></div>
              <div class="mono" style="font-size:12px; color:var(--slate);">${ex.sets} &times; ${ex.reps}</div>
            </label>
          `).join("")}
        </div>
      `).join("")}
    </div>
    <div class="card" style="margin-top:6px; margin-top:20px;">
      <label class="checkbox-row ${data.logs[todayKey]?.workoutDone ? "done" : ""}" style="margin-bottom:0;">
        <input type="checkbox" ${data.logs[todayKey]?.workoutDone ? "checked" : ""} onchange="App.setWorkoutDone(this.checked)">
        <div style="font-weight:700;">Mark today's workout as complete</div>
      </label>
    </div>
    ` : `<div class="card empty-state"><div class="glyph">&#127947;</div>No workout plan yet.<br><button class="btn btn-blaze" style="margin-top:14px;" onclick="App.regenerateWorkout()">Generate my plan</button></div>`}
  `, "/workout", user);
}

/* ---------------------------------------------------------------------
   18. SCREEN: HABIT TRACKER
--------------------------------------------------------------------- */
function renderTracker(user, data) {
  const log = Habits.getLog(data);
  const complete = Habits.isComplete(log);
  const last7 = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const l = data.logs[key];
    last7.push({ key, done: l ? Habits.isComplete(l) : false, isToday: i === 0 });
  }
  return shell(`
    <div class="topbar">
      <div><div class="eyebrow">Today &middot; ${fmtDate(new Date())}</div><h1 style="font-size:30px; margin:0;">Habit Tracker</h1></div>
      <div class="badge ${complete ? "badge-ok" : "badge-off"}">${complete ? "Day complete" : "In progress"}</div>
    </div>

    <div class="card" style="margin-bottom:18px;">
      <div class="eyebrow">Last 7 days</div>
      <div style="display:flex; gap:8px; margin-top:10px;">
        ${last7.map(d => `<div style="flex:1; text-align:center;">
          <div style="height:38px; border-radius:8px; background:${d.done ? "var(--volt)" : "var(--surface-3)"}; display:flex; align-items:center; justify-content:center; font-size:15px; ${d.isToday ? "border:2px solid var(--blaze-2);" : ""}">${d.done ? "&#10003;" : ""}</div>
          <div class="stat-label" style="margin-top:5px;">${new Date(d.key).toLocaleDateString(undefined, { weekday: "short" })}</div>
        </div>`).join("")}
      </div>
    </div>

    <div class="grid grid-2">
      <div class="card">
        <div class="eyebrow">Water Intake</div>
        <div style="display:flex; align-items:center; gap:14px; margin:14px 0;">
          <button class="btn btn-outline btn-sm" onclick="App.setWater(${Math.max(0, log.water - 1)})">&minus;</button>
          <div class="stat-num" style="min-width:70px; text-align:center;">${log.water}/8</div>
          <button class="btn btn-outline btn-sm" onclick="App.setWater(${Math.min(12, log.water + 1)})">+</button>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${Math.min(100, (log.water / 8) * 100)}%;"></div></div>
      </div>
      <div class="card">
        <div class="eyebrow">Sleep (hours)</div>
        <input type="range" min="0" max="10" step="0.5" value="${log.sleep}" oninput="App.setSleepPreview(this.value)" onchange="App.setSleep(this.value)" style="width:100%; margin-top:16px; accent-color:var(--blaze);">
        <div class="stat-num" id="sleepVal" style="margin-top:6px;">${log.sleep}h</div>
      </div>
    </div>

    <div class="card" style="margin-top:18px;">
      <div class="eyebrow" style="margin-bottom:12px;">Meals</div>
      ${["breakfast", "lunch", "dinner", "snack"].map(m => `
        <label class="checkbox-row ${log.meals[m] ? "done" : ""}">
          <input type="checkbox" ${log.meals[m] ? "checked" : ""} onchange="App.toggleMeal('${m}')">
          <div style="font-weight:600; text-transform:capitalize;">${m}</div>
        </label>
      `).join("")}
    </div>

    <div class="card" style="margin-top:18px;">
      <label class="checkbox-row ${log.workoutDone ? "done" : ""}" style="margin-bottom:0;">
        <input type="checkbox" ${log.workoutDone ? "checked" : ""} onchange="App.setWorkoutDone(this.checked)">
        <div style="font-weight:700;">Workout completed today</div>
      </label>
    </div>
  `, "/tracker", user);
}

/* ---------------------------------------------------------------------
   19. SCREEN: PROGRESS
--------------------------------------------------------------------- */
function renderProgress(user, data) {
  const checkins = data.checkins;
  const insight = Progress.trendInsight(checkins, data.profile.goal);
  return shell(`
    <div class="topbar">
      <div><div class="eyebrow">Long-term</div><h1 style="font-size:30px; margin:0;">Progress</h1></div>
      <button class="btn btn-blaze" onclick="App.openCheckinModal()">+ Weekly Check-in</button>
    </div>

    <div class="card" style="margin-bottom:20px;">
      <div class="eyebrow">Weight Trend</div>
      ${checkins.length >= 2 ? renderWeightChart(checkins) : `<div class="empty-state"><div class="glyph">&#128200;</div>Log at least 2 check-ins to see your trend chart.</div>`}
    </div>

    <div class="card" style="margin-bottom:20px;">
      <div class="eyebrow">Coach Insight</div>
      <p style="margin:8px 0 0 0; color:var(--chalk-dim);">${escapeHtml(insight)}</p>
    </div>

    <div class="card">
      <div class="eyebrow" style="margin-bottom:12px;">Check-in History</div>
      ${checkins.length ? `<table><thead><tr><th>Date</th><th>Weight</th><th>Photo</th><th>Note</th></tr></thead><tbody>
        ${checkins.slice().reverse().map(c => `<tr><td>${fmtDate(c.date)}</td><td class="mono">${c.weight} kg</td><td>${c.photo ? `<img src="${c.photo}" style="width:34px; height:34px; object-fit:cover; border-radius:6px;">` : "—"}</td><td>${escapeHtml(c.note || "—")}</td></tr>`).join("")}
      </tbody></table>` : `<div class="empty-state"><div class="glyph">&#128221;</div>No check-ins logged yet.</div>`}
    </div>
  `, "/progress", user);
}
function renderWeightChart(checkins) {
  const w = 640, h = 200, pad = 30;
  const weights = checkins.map(c => c.weight);
  const min = Math.min(...weights) - 1, max = Math.max(...weights) + 1;
  const pts = checkins.map((c, i) => {
    const x = pad + (i / (checkins.length - 1)) * (w - pad * 2);
    const y = h - pad - ((c.weight - min) / (max - min || 1)) * (h - pad * 2);
    return [x, y];
  });
  const path = pts.map((p, i) => (i === 0 ? "M" : "L") + p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
  const areaPath = path + ` L${pts[pts.length - 1][0]},${h - pad} L${pts[0][0]},${h - pad} Z`;
  const gridLines = Array.from({ length: 4 }, (_, i) => pad + (i * (h - pad * 2)) / 3);
  return `<svg viewBox="0 0 ${w} ${h}" style="width:100%; height:auto; overflow:visible;">
    ${gridLines.map(y => `<line x1="${pad}" y1="${y}" x2="${w - pad}" y2="${y}" stroke="var(--line-soft)" stroke-width="1"/>`).join("")}
    <path d="${areaPath}" fill="var(--blaze)" opacity="0.08"/>
    <path d="${path}" fill="none" stroke="var(--blaze-2)" stroke-width="2.5"/>
    ${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="var(--ink)" stroke="var(--blaze)" stroke-width="2"/>`).join("")}
    ${pts.map((p, i) => i % Math.ceil(pts.length / 6 || 1) === 0 ? `<text x="${p[0]}" y="${h - 6}" font-size="10" fill="var(--slate)" text-anchor="middle" font-family="IBM Plex Mono">${fmtDate(checkins[i].date)}</text>` : "").join("")}
  </svg>`;
}

/* ---------------------------------------------------------------------
   20. SCREEN: COACH CHAT
--------------------------------------------------------------------- */
function renderChat(user, data) {
  const hist = data.chatHistory || [];
  return shell(`
    <div class="topbar">
      <div><div class="eyebrow">AI Coach</div><h1 style="font-size:30px; margin:0;">Coach Chat</h1></div>
    </div>
    <div class="card" style="display:flex; flex-direction:column; height:62vh;">
      <div id="chatScroll" style="flex:1; overflow-y:auto; padding-right:4px;">
        ${hist.length === 0 ? `<div class="empty-state"><div class="glyph">&#128172;</div>Ask me about your plan, streak, or progress.</div>` : hist.map(m => `
          <div style="display:flex; ${m.role === "user" ? "justify-content:flex-end;" : ""} margin-bottom:12px;">
            <div style="max-width:75%; padding:11px 15px; border-radius:12px; font-size:13.8px; ${m.role === "user" ? "background:var(--blaze); color:var(--ink); font-weight:600;" : "background:var(--surface-2); color:var(--chalk-dim);"}">${escapeHtml(m.text)}</div>
          </div>`).join("")}
      </div>
      <div class="pill-group" style="margin:10px 0;">
        ${CHAT_SUGGESTIONS.map(s => `<div class="pill-choice" onclick="App.sendChat(${JSON.stringify(s)})">${s}</div>`).join("")}
      </div>
      <form onsubmit="App.submitChat(event)" style="display:flex; gap:10px;">
        <input type="text" id="chatInput" placeholder="Ask your coach anything..." autocomplete="off" style="flex:1;">
        <button class="btn btn-blaze" type="submit">Send</button>
      </form>
    </div>
  `, "/chat", user);
}

/* ---------------------------------------------------------------------
   21. SCREEN: PROFILE
--------------------------------------------------------------------- */
function renderProfile(user, data) {
  const p = data.profile;
  return shell(`
    <div class="topbar"><div><div class="eyebrow">Account</div><h1 style="font-size:30px; margin:0;">Profile</h1></div></div>
    <div class="grid grid-2">
      <div class="card">
        <div class="eyebrow">Account details</div>
        <div class="divider"></div>
        <div class="stat-label">Name</div><div style="margin-bottom:12px; font-weight:600;">${escapeHtml(user.name)}</div>
        <div class="stat-label">Email</div><div style="margin-bottom:12px; font-weight:600;">${escapeHtml(user.email)}</div>
        <div class="stat-label">Member since</div><div style="font-weight:600;">${fmtDate(user.createdAt)}</div>
      </div>
      <div class="card">
        <div class="eyebrow">Body stats & goal</div>
        <div class="divider"></div>
        <div class="grid grid-2">
          <div><div class="stat-label">Age</div><div style="font-weight:600;">${p.age}</div></div>
          <div><div class="stat-label">Gender</div><div style="font-weight:600; text-transform:capitalize;">${p.gender}</div></div>
          <div><div class="stat-label">Height</div><div style="font-weight:600;">${p.heightCm} cm</div></div>
          <div><div class="stat-label">Weight</div><div style="font-weight:600;">${p.weightKg} kg</div></div>
          <div><div class="stat-label">Goal</div><div style="font-weight:600;">${Chatbot.goalLabel(p.goal)}</div></div>
          <div><div class="stat-label">Trains at</div><div style="font-weight:600; text-transform:capitalize;">${p.location}</div></div>
        </div>
      </div>
    </div>
    <div class="card" style="margin-top:20px;">
      <div class="eyebrow">Update weight & re-run plans</div>
      <div class="divider"></div>
      <div style="display:flex; gap:14px; align-items:flex-end; flex-wrap:wrap;">
        <div class="field" style="margin-bottom:0;"><label>Current weight (kg)</label><input type="number" id="profWeight" value="${p.weightKg}" style="width:160px;"></div>
        <button class="btn btn-outline" onclick="App.updateWeight()">Update & regenerate plans</button>
      </div>
    </div>
    <div class="card" style="margin-top:20px; border-color:var(--danger);">
      <div class="eyebrow" style="color:var(--danger);">Danger zone</div>
      <div class="divider"></div>
      <button class="btn btn-danger" onclick="App.resetOnboarding()">Redo onboarding</button>
    </div>
  `, "/profile", user);
}

/* ---------------------------------------------------------------------
   22. SCREEN: ADMIN LOGIN
--------------------------------------------------------------------- */
function renderAdminLogin() {
  return `
  <div style="min-height:100vh; display:flex; align-items:center; justify-content:center; padding:20px;" class="bg-grid">
    <div class="card" style="width:100%; max-width:380px;">
      <div class="eyebrow">Restricted Area</div>
      <h2 style="font-size:24px; margin:2px 0 20px 0;">Admin Access</h2>
      <form onsubmit="App.handleAdminLogin(event)">
        <div class="field"><label>Admin passcode</label><input type="password" id="adminPasscode" placeholder="Enter passcode" required></div>
        <div class="error-text" id="adminError"></div>
        <button type="submit" class="btn btn-blaze btn-block">Enter admin panel</button>
      </form>
      <p class="hint" style="margin-top:16px;">Prototype passcode: <span class="mono">${ADMIN_PASSCODE}</span></p>
      <div class="divider"></div>
      <div style="text-align:center;"><a href="#/login">&larr; Back to user login</a></div>
    </div>
  </div>`;
}

/* ---------------------------------------------------------------------
   23. SCREEN: ADMIN DASHBOARD
--------------------------------------------------------------------- */
function renderAdmin() {
  const tab = UI.adminTab;
  let content = "";
  if (tab === "overview") content = renderAdminOverview();
  else if (tab === "users") content = renderAdminUsers();
  else if (tab === "logs") content = renderAdminLogs();
  return adminShellWrap(content, tab);
}

function renderAdminOverview() {
  const a = Admin.analytics();
  const maxCount = Math.max(1, ...a.signupSeries.map(d => d.count));
  return `
    <div class="topbar"><div><div class="eyebrow">Platform</div><h1 style="font-size:30px; margin:0;">Analytics Overview</h1></div></div>
    <div class="grid grid-4" style="margin-bottom:20px;">
      <div class="card"><div class="eyebrow">Total Users</div><div class="stat-num">${a.totalUsers}</div></div>
      <div class="card"><div class="eyebrow">Weekly Active (WAU)</div><div class="stat-num">${a.activeWeekly}</div></div>
      <div class="card"><div class="eyebrow">Daily Active (DAU)</div><div class="stat-num">${a.activeDaily}</div></div>
      <div class="card"><div class="eyebrow">Avg Fitness Score</div><div class="stat-num">${a.avgScore}</div></div>
    </div>
    <div class="grid grid-2">
      <div class="card">
        <div class="eyebrow">Signups &middot; last 14 days</div>
        <div style="display:flex; align-items:flex-end; gap:5px; height:120px; margin-top:16px;">
          ${a.signupSeries.map(d => `<div style="flex:1; background:var(--surface-3); border-radius:3px 3px 0 0; height:${Math.max(4, (d.count / maxCount) * 100)}%; position:relative;" title="${d.date}: ${d.count}">
            <div style="position:absolute; inset:0; background:var(--blaze); border-radius:3px 3px 0 0; opacity:${d.count ? 1 : 0};"></div>
          </div>`).join("")}
        </div>
      </div>
      <div class="card">
        <div class="eyebrow">Health</div>
        <div class="divider"></div>
        <div style="display:flex; justify-content:space-between; margin-bottom:10px;"><span class="stat-label">Onboarding completion</span><span class="mono">${a.onboardedRate}%</span></div>
        <div class="progress-track" style="margin-bottom:16px;"><div class="progress-fill" style="width:${a.onboardedRate}%;"></div></div>
        <div style="display:flex; justify-content:space-between;"><span class="stat-label">Suspended accounts</span><span class="mono">${a.suspended}</span></div>
      </div>
    </div>`;
}

function renderAdminUsers() {
  const users = Store.getUsers();
  const q = UI.adminSearch.toLowerCase();
  const filter = UI.adminFilter;
  const filtered = users.filter(u => {
    const matchesQ = !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    const matchesF = filter === "all" || u.status === filter || (filter === "pro" && u.role === "pro");
    return matchesQ && matchesF;
  }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return `
    <div class="topbar"><div><div class="eyebrow">Manage</div><h1 style="font-size:30px; margin:0;">Users (${users.length})</h1></div></div>
    <div class="card" style="margin-bottom:18px; display:flex; gap:12px; flex-wrap:wrap; align-items:center;">
      <input type="text" placeholder="Search name or email..." value="${escapeHtml(UI.adminSearch)}" oninput="App.setAdminSearch(this.value)" style="max-width:260px;">
      <div class="pill-group">
        ${[["all", "All"], ["active", "Active"], ["suspended", "Suspended"], ["pro", "Pro"]].map(([k, l]) => `<div class="pill-choice ${filter === k ? "active" : ""}" onclick="App.setAdminFilter('${k}')">${l}</div>`).join("")}
      </div>
    </div>
    <div class="card" style="padding:0; overflow-x:auto;">
      <table>
        <thead><tr><th>User</th><th>Status</th><th>Last login</th><th>Plan usage</th><th>Score</th><th>Actions</th></tr></thead>
        <tbody>
          ${filtered.length === 0 ? `<tr><td colspan="6"><div class="empty-state">No users match your filters.</div></td></tr>` : filtered.map(u => {
            const d = Store.getData(u.id);
            const score = d.onboardingComplete ? Calc.fitnessScore(d) : "—";
            const initials = u.name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();
            return `<tr>
              <td><div style="display:flex; align-items:center; gap:10px;"><span class="avatar">${initials}</span><div><div style="font-weight:600;">${escapeHtml(u.name)} ${u.role === "pro" ? '<span class="badge badge-warn">PRO</span>' : ""}</div><div class="stat-label" style="margin-top:2px;">${escapeHtml(u.email)}</div></div></div></td>
              <td><span class="badge ${u.status === "active" ? "badge-ok" : "badge-off"}">${u.status}</span></td>
              <td class="mono" style="font-size:12px;">${fmtDate(u.lastLogin)}</td>
              <td>${d.onboardingComplete ? `<span class="badge badge-ok">Onboarded</span>` : `<span class="badge badge-off">Pending</span>`}</td>
              <td class="mono">${score}</td>
              <td>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                  <button class="btn btn-outline btn-sm" onclick="App.viewUser('${u.id}')">View</button>
                  ${u.status === "active"
                    ? `<button class="btn btn-outline btn-sm" onclick="App.adminSuspend('${u.id}')">Suspend</button>`
                    : `<button class="btn btn-outline btn-sm" onclick="App.adminActivate('${u.id}')">Reactivate</button>`}
                  <button class="btn btn-danger btn-sm" onclick="App.adminDelete('${u.id}')">Delete</button>
                </div>
              </td>
            </tr>`;
          }).join("")}
        </tbody>
      </table>
    </div>`;
}

function renderAdminLogs() {
  const users = Store.getUsers().slice().sort((a, b) => new Date(b.lastLogin) - new Date(a.lastLogin));
  return `
    <div class="topbar"><div><div class="eyebrow">Audit</div><h1 style="font-size:30px; margin:0;">Activity Logs</h1></div></div>
    <div class="card" style="padding:0;">
      <table>
        <thead><tr><th>Event</th><th>User</th><th>When</th></tr></thead>
        <tbody>
          ${users.length === 0 ? `<tr><td colspan="3"><div class="empty-state">No activity yet.</div></td></tr>` : users.map(u => `
            <tr><td>Last login</td><td>${escapeHtml(u.email)}</td><td class="mono" style="font-size:12px;">${new Date(u.lastLogin).toLocaleString()}</td></tr>
            <tr><td>Account created</td><td>${escapeHtml(u.email)}</td><td class="mono" style="font-size:12px;">${new Date(u.createdAt).toLocaleString()}</td></tr>
          `).join("")}
        </tbody>
      </table>
    </div>
    <p class="hint" style="margin-top:14px;">This prototype derives logs from stored account timestamps — a production build would log discrete API events.</p>`;
}

function renderUserDetailModal(userId) {
  const u = Store.getUserById(userId);
  if (!u) return "";
  const d = Store.getData(userId);
  const p = d.profile;
  return `
  <div class="modal-backdrop" onclick="if(event.target===this) App.closeModal()">
    <div class="modal-box" style="max-width:520px; position:relative;">
      <button class="close-x" onclick="App.closeModal()">&times;</button>
      <div class="eyebrow">User Detail</div>
      <h2 style="font-size:22px; margin:2px 0 16px 0;">${escapeHtml(u.name)}</h2>
      <div class="stat-label">Email</div><div style="font-weight:600; margin-bottom:10px;">${escapeHtml(u.email)}</div>
      ${p ? `
      <div class="grid grid-2" style="margin-bottom:10px;">
        <div><div class="stat-label">Goal</div><div style="font-weight:600;">${Chatbot.goalLabel(p.goal)}</div></div>
        <div><div class="stat-label">Trains at</div><div style="font-weight:600; text-transform:capitalize;">${p.location}</div></div>
        <div><div class="stat-label">BMI</div><div style="font-weight:600;">${Calc.bmi(p.weightKg, p.heightCm)}</div></div>
        <div><div class="stat-label">Streak</div><div style="font-weight:600;">${d.streak} days</div></div>
      </div>
      <div class="stat-label">Diet plan today</div>
      <div style="font-size:13px; margin-bottom:10px;">${d.dietPlan ? Object.values(d.dietPlan.meals).filter(Boolean).map(m => m.name).join(" · ") : "No plan generated"}</div>
      ` : `<div class="empty-state">User has not completed onboarding yet.</div>`}
      <div class="divider"></div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button class="btn btn-outline btn-sm" onclick="App.adminTogglePro('${u.id}')">${u.role === "pro" ? "Revert to standard" : "Promote to Pro"}</button>
        ${u.status === "active" ? `<button class="btn btn-outline btn-sm" onclick="App.adminSuspend('${u.id}', true)">Suspend</button>` : `<button class="btn btn-outline btn-sm" onclick="App.adminActivate('${u.id}', true)">Reactivate</button>`}
        <button class="btn btn-danger btn-sm" onclick="App.adminDelete('${u.id}', true)">Delete account</button>
      </div>
    </div>
  </div>`;
}

/* ---------------------------------------------------------------------
   24. CHECK-IN MODAL
--------------------------------------------------------------------- */
let CHECKIN_PHOTO = null;
function renderCheckinModal() {
  return `
  <div class="modal-backdrop" onclick="if(event.target===this) App.closeModal()">
    <div class="modal-box" style="position:relative;">
      <button class="close-x" onclick="App.closeModal()">&times;</button>
      <div class="eyebrow">Weekly Check-in</div>
      <h2 style="font-size:22px; margin:2px 0 18px 0;">Log today's numbers</h2>
      <form onsubmit="App.submitCheckin(event)">
        <div class="field"><label>Weight (kg)</label><input type="number" step="0.1" id="ciWeight" required></div>
        <div class="field"><label>Progress photo (optional)</label><input type="file" id="ciPhoto" accept="image/*" onchange="App.handlePhotoPick(event)"></div>
        <div class="field"><label>Note (optional)</label><textarea id="ciNote" rows="2" placeholder="How are you feeling?"></textarea></div>
        <button type="submit" class="btn btn-blaze btn-block">Save check-in</button>
      </form>
    </div>
  </div>`;
}

/* ---------------------------------------------------------------------
   25. ROUTER
--------------------------------------------------------------------- */
let MODAL = null; // 'checkin' | {type:'userDetail', id}

function currentPath() {
  return (location.hash || "#/login").slice(1) || "/login";
}

function render() {
  const path = currentPath();

  // --- Admin area ---
  if (path.startsWith("/admin")) {
    if (path === "/admin-login") {
      if (Store.isAdminSession()) { location.hash = "#/admin"; return; }
      $("#app").innerHTML = renderAdminLogin();
      return;
    }
    if (!Store.isAdminSession()) { location.hash = "#/admin-login"; return; }
    $("#app").innerHTML = renderAdmin() + (MODAL && MODAL.type === "userDetail" ? renderUserDetailModal(MODAL.id) : "");
    return;
  }

  // --- User area ---
  const user = Auth.currentUser();
  if (!user) {
    if (path !== "/login") { location.hash = "#/login"; return; }
    $("#app").innerHTML = renderAuth();
    return;
  }
  const data = Store.getData(user.id);

  if (!data.onboardingComplete) {
    if (path !== "/onboarding") { location.hash = "#/onboarding"; return; }
    $("#app").innerHTML = renderOnboarding(user);
    return;
  }
  if (path === "/onboarding" || path === "/login") { location.hash = "#/dashboard"; return; }

  let html = "";
  switch (path) {
    case "/dashboard": html = renderDashboard(user, data); break;
    case "/diet": html = renderDiet(user, data); break;
    case "/workout": html = renderWorkout(user, data); break;
    case "/tracker": html = renderTracker(user, data); break;
    case "/progress": html = renderProgress(user, data); break;
    case "/chat": html = renderChat(user, data); break;
    case "/profile": html = renderProfile(user, data); break;
    default: location.hash = "#/dashboard"; return;
  }
  $("#app").innerHTML = html + (MODAL === "checkin" ? renderCheckinModal() : "");
  if (path === "/chat") {
    const sc = $("#chatScroll"); if (sc) sc.scrollTop = sc.scrollHeight;
  }
}

/* ---------------------------------------------------------------------
   26. APP CONTROLLER — event handlers bound from inline HTML
--------------------------------------------------------------------- */
const App = {
  // ---- auth ----
  setAuthTab(tab) { UI.authTab = tab; render(); },
  fillDemo() {
    UI.authTab = "login"; render();
    setTimeout(() => { $("#loginEmail").value = "demo@grit.app"; $("#loginPassword").value = "demo1234"; }, 20);
  },
  handleLogin(e) {
    e.preventDefault();
    const email = $("#loginEmail").value.trim();
    const pw = $("#loginPassword").value;
    try { const u = Auth.login(email, pw); toast(`Welcome back, ${u.name.split(" ")[0]}! Let's keep it going.`, "ok"); location.hash = "#/dashboard"; render(); }
    catch (err) { const e2 = $("#loginError"); e2.textContent = err.message; e2.style.display = "block"; }
  },
  handleSignup(e) {
    e.preventDefault();
    const name = $("#suName").value.trim(), email = $("#suEmail").value.trim(), pw = $("#suPassword").value;
    try { const u = Auth.signup(name, email, pw); toast("You're in! Let's build your plan.", "ok"); location.hash = "#/onboarding"; render(); }
    catch (err) { const e2 = $("#signupError"); e2.textContent = err.message; e2.style.display = "block"; }
  },
  logout() { Auth.logout(); toast("Logged out. See you tomorrow."); render(); },

  // ---- onboarding ----
  setOnboard(key, val) { UI.onboardDraft[key] = val; render(); },
  setOnboardSilent(key, val) {
    UI.onboardDraft[key] = key === "gender" ? val : Number(val);
    const btn = $("#obContinueBtn");
    if (btn) btn.disabled = !validateOnboardStep(UI.onboardStep, UI.onboardDraft);
  },
  toggleAllergy(a) {
    const list = UI.onboardDraft.allergies || [];
    UI.onboardDraft.allergies = list.includes(a) ? list.filter(x => x !== a) : [...list, a];
    render();
  },
  onboardNext() {
    if (!validateOnboardStep(UI.onboardStep, UI.onboardDraft)) return;
    UI.onboardStep = Math.min(ONBOARD_TOTAL_STEPS, UI.onboardStep + 1); render();
  },
  onboardBack() { UI.onboardStep = Math.max(1, UI.onboardStep - 1); render(); },
  finishOnboarding() {
    const user = Auth.currentUser(); if (!user) return;
    const d = UI.onboardDraft;
    const profile = {
      age: Number($("#ob_age") ? $("#ob_age").value || d.age : d.age),
      gender: d.gender, heightCm: Number($("#ob_height") ? $("#ob_height").value || d.heightCm : d.heightCm),
      weightKg: Number($("#ob_weight") ? $("#ob_weight").value || d.weightKg : d.weightKg),
      goal: d.goal, activity: d.activity, location: d.location, dietPref: d.dietPref, allergies: d.allergies || [],
    };
    const data = Store.getData(user.id);
    data.profile = profile;
    data.onboardingComplete = true;
    data.dietPlan = DietGen.generate(profile);
    data.workoutPlan = WorkoutGen.generate(profile);
    Store.saveData(user.id, data);
    UI.onboardStep = 1; UI.onboardDraft = {};
    toast("Your plan is ready! 🔥", "ok");
    location.hash = "#/dashboard"; render();
  },
  resetOnboarding() {
    const user = Auth.currentUser(); if (!user) return;
    if (!confirm("This clears your profile and plans. Continue?")) return;
    const data = Store.getData(user.id);
    data.onboardingComplete = false; data.profile = null; data.dietPlan = null; data.workoutPlan = null;
    Store.saveData(user.id, data);
    location.hash = "#/onboarding"; render();
  },

  // ---- diet / workout ----
  regenerateDiet() {
    const user = Auth.currentUser(); const data = Store.getData(user.id);
    data.dietPlan = DietGen.generate(data.profile);
    Store.saveData(user.id, data);
    toast("Fresh menu served. &#127869;", "ok"); render();
  },
  regenerateWorkout() {
    const user = Auth.currentUser(); const data = Store.getData(user.id);
    data.workoutPlan = WorkoutGen.generate(data.profile);
    Store.saveData(user.id, data);
    toast("New session loaded. Let's move. &#128170;", "ok"); render();
  },
  toggleExercise(exId) {
    const user = Auth.currentUser(); const data = Store.getData(user.id);
    const log = Habits.getLog(data);
    log.exerciseChecks = log.exerciseChecks || {};
    log.exerciseChecks[exId] = !log.exerciseChecks[exId];
    Habits.recomputeStreak(data);
    Store.saveData(user.id, data); render();
  },

  // ---- habit tracker ----
  setWater(v) {
    const user = Auth.currentUser(); const data = Store.getData(user.id);
    Habits.getLog(data).water = clamp(v, 0, 12);
    Habits.recomputeStreak(data);
    Store.saveData(user.id, data); render();
  },
  setSleepPreview(v) { const el = $("#sleepVal"); if (el) el.textContent = v + "h"; },
  setSleep(v) {
    const user = Auth.currentUser(); const data = Store.getData(user.id);
    Habits.getLog(data).sleep = Number(v);
    Habits.recomputeStreak(data);
    Store.saveData(user.id, data); render();
  },
  toggleMeal(meal) {
    const user = Auth.currentUser(); const data = Store.getData(user.id);
    const log = Habits.getLog(data);
    log.meals[meal] = !log.meals[meal];
    Habits.recomputeStreak(data);
    Store.saveData(user.id, data); render();
  },
  setWorkoutDone(val) {
    const user = Auth.currentUser(); const data = Store.getData(user.id);
    Habits.getLog(data).workoutDone = !!val;
    const wasStreak = data.streak;
    Habits.recomputeStreak(data);
    Store.saveData(user.id, data);
    if (data.streak > wasStreak) toast(`Streak extended to ${data.streak} days! 🔥`, "ok");
    render();
  },

  // ---- progress ----
  openCheckinModal() { MODAL = "checkin"; CHECKIN_PHOTO = null; render(); },
  closeModal() { MODAL = null; render(); },
  handlePhotoPick(e) {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { CHECKIN_PHOTO = reader.result; };
    reader.readAsDataURL(file);
  },
  submitCheckin(e) {
    e.preventDefault();
    const user = Auth.currentUser(); const data = Store.getData(user.id);
    const weight = $("#ciWeight").value, note = $("#ciNote").value;
    Progress.addCheckin(data, weight, note, CHECKIN_PHOTO);
    data.profile.weightKg = Number(weight);
    Store.saveData(user.id, data);
    MODAL = null; CHECKIN_PHOTO = null;
    toast("Logged. That's progress on the board.", "ok"); render();
  },

  // ---- chat ----
  submitChat(e) {
    e.preventDefault();
    const input = $("#chatInput"); const val = input.value.trim();
    if (!val) return;
    this.sendChat(val);
    input.value = "";
  },
  sendChat(text) {
    const user = Auth.currentUser(); const data = Store.getData(user.id);
    data.chatHistory = data.chatHistory || [];
    data.chatHistory.push({ role: "user", text });
    const reply = Chatbot.respond(text, data);
    data.chatHistory.push({ role: "coach", text: reply });
    Store.saveData(user.id, data);
    render();
  },

  // ---- profile ----
  updateWeight() {
    const user = Auth.currentUser(); const data = Store.getData(user.id);
    const w = Number($("#profWeight").value);
    if (!w || w <= 0) { toast("Enter a valid weight.", "err"); return; }
    data.profile.weightKg = w;
    data.dietPlan = DietGen.generate(data.profile);
    data.workoutPlan = WorkoutGen.generate(data.profile);
    Store.saveData(user.id, data);
    toast("Numbers updated — plans recalculated.", "ok"); render();
  },

  // ---- admin ----
  handleAdminLogin(e) {
    e.preventDefault();
    const code = $("#adminPasscode").value;
    if (Admin.checkPasscode(code)) { Store.setAdminSession(true); location.hash = "#/admin"; render(); }
    else { const err = $("#adminError"); err.textContent = "Incorrect passcode."; err.style.display = "block"; }
  },
  adminLogout() { Store.setAdminSession(false); location.hash = "#/login"; render(); },
  setAdminTab(t) { UI.adminTab = t; render(); },
  setAdminSearch(v) { UI.adminSearch = v; render(); },
  setAdminFilter(f) { UI.adminFilter = f; render(); },
  viewUser(id) { MODAL = { type: "userDetail", id }; render(); },
  adminSuspend(id, fromModal) { Admin.setStatus(id, "suspended"); toast("User suspended.", "ok"); if (!fromModal) render(); else { MODAL = null; render(); } },
  adminActivate(id, fromModal) { Admin.setStatus(id, "active"); toast("User reactivated.", "ok"); if (!fromModal) render(); else { MODAL = null; render(); } },
  adminTogglePro(id) { Admin.toggleRole(id); render(); },
  adminDelete(id, fromModal) {
    if (!confirm("Permanently delete this user and all their data?")) return;
    Admin.deleteUser(id); toast("User deleted.", "ok"); MODAL = null; render();
  },
};
window.App = App;

/* ---------------------------------------------------------------------
   27. INIT
--------------------------------------------------------------------- */
window.addEventListener("hashchange", render);
window.addEventListener("DOMContentLoaded", () => {
  Auth.seedDemo();
  if (!location.hash) location.hash = "#/login";
  render();
});

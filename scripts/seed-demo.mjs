// Creates the demo parent and two sample exams, so the grader can sign in
// and see something right away.
//
// Run with:  npm run seed
// (that runs: node --env-file=.env.local scripts/seed-demo.mjs)
//
// Needs in .env.local:
//   NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY, DEMO_USER_PASSWORD
//
// Safe to run again: it deletes the demo parent's exams and inserts them fresh,
// so there are never duplicates. It only touches the demo parent's data.
//
// This file runs on your computer only. It is never sent to the browser.

import { createClient } from "@supabase/supabase-js";

const DEMO_EMAIL = "demo@example.com";
const MIN_PASSWORD_LENGTH = 8;

// ── 1. Check settings before touching the database ──────────────
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secretKey = process.env.SUPABASE_SECRET_KEY;
const password = process.env.DEMO_USER_PASSWORD;

const missing = [];
if (!url) missing.push("NEXT_PUBLIC_SUPABASE_URL");
if (!secretKey) missing.push("SUPABASE_SECRET_KEY");
if (!password) missing.push("DEMO_USER_PASSWORD");
if (missing.length > 0) {
  fail(`Missing in .env.local: ${missing.join(", ")}. Nothing was created.`);
}
if (password.length < MIN_PASSWORD_LENGTH) {
  fail(
    `DEMO_USER_PASSWORD needs at least ${MIN_PASSWORD_LENGTH} characters. Nothing was created.`
  );
}

// The secret key skips Row Level Security, so this client may only run here.
const supabase = createClient(url, secretKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

// ── 2. The demo data ────────────────────────────────────────────
const DEMO_EXAMS = [
  {
    exam: {
      school_class: "Class 5",
      subject: "Mathematics",
      topics: ["fractions"],
      difficulty: "medium",
      num_questions: 5,
      language: "English",
      status: "approved",
    },
    questions: [
      ["What is 1/2 + 1/4?", "3/4"],
      ["Which is bigger: 2/3 or 3/5?", "2/3 (because 10/15 is bigger than 9/15)"],
      ["Write 6/8 in its simplest form.", "3/4"],
      ["What is 3/5 of 20?", "12"],
      ["What is 7/10 − 2/5?", "3/10"],
    ],
  },
  {
    exam: {
      school_class: "Class 3",
      subject: "German",
      topics: ["Nomen"],
      difficulty: "easy",
      num_questions: 5,
      language: "German",
      status: "draft",
    },
    questions: [
      ["Unterstreiche das Nomen: Der Hund bellt laut.", "Hund"],
      ["Wie heißt die Mehrzahl von „das Haus“?", "die Häuser"],
      ["Welcher Artikel passt: ___ Katze?", "die"],
      ["Schreibe richtig: der apfel ist rot.", "Der Apfel ist rot."],
      ["Finde zwei Nomen: Mama kauft Brot und Milch.", "Mama, Brot, Milch (zwei davon)"],
    ],
  },
];

// ── 3. Find or create the demo parent ───────────────────────────
async function findUserByEmail(email) {
  for (let page = 1; ; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw error;
    const user = data.users.find((u) => u.email?.toLowerCase() === email);
    if (user) return user;
    if (data.users.length < 1000) return null;
  }
}

async function ensureDemoUser() {
  const existing = await findUserByEmail(DEMO_EMAIL);
  if (existing) {
    // Keep the password in step with .env.local.
    const { error } = await supabase.auth.admin.updateUserById(existing.id, { password });
    if (error) throw error;
    console.log(`Found ${DEMO_EMAIL}, password updated from .env.local.`);
    return existing.id;
  }

  const { data, error } = await supabase.auth.admin.createUser({
    email: DEMO_EMAIL,
    password,
    email_confirm: true, // no confirmation email needed
  });
  if (error) throw error;
  console.log(`Created ${DEMO_EMAIL}.`);
  return data.user.id;
}

// ── 4. Replace the demo parent's exams ──────────────────────────
async function replaceDemoExams(ownerId) {
  // Deleting the exams also deletes their questions (on delete cascade).
  const { error: deleteError } = await supabase.from("exams").delete().eq("owner_id", ownerId);
  if (deleteError) throw deleteError;

  for (const { exam, questions } of DEMO_EXAMS) {
    const { data: inserted, error: examError } = await supabase
      .from("exams")
      .insert({ ...exam, owner_id: ownerId })
      .select("id")
      .single();
    if (examError) throw examError;

    const rows = questions.map(([question, answer], index) => ({
      exam_id: inserted.id,
      number: index + 1,
      question,
      answer,
    }));
    const { error: questionsError } = await supabase.from("questions").insert(rows);
    if (questionsError) throw questionsError;

    console.log(
      `Added ${exam.status} exam: ${exam.school_class} ${exam.subject} (${rows.length} questions).`
    );
  }
}

function fail(message) {
  console.error(`Seed stopped: ${message}`);
  process.exit(1);
}

try {
  const ownerId = await ensureDemoUser();
  await replaceDemoExams(ownerId);
  console.log(`Done. Sign in as ${DEMO_EMAIL} with the password from .env.local.`);
} catch (error) {
  // Only the message: never print keys or the password.
  fail(error?.message ?? String(error));
}

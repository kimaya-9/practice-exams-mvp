// The rules for a practice exam. For the form and the server, so they always agree.
export const CLASSES = Array.from({ length: 13 }, (_, index) => `Class ${index + 1}`);
export const DIFFICULTIES = ["easy", "medium", "hard"];
export const EXAM_LANGUAGES = ["English", "German"];
export const MIN_QUESTIONS = 5;
export const MAX_QUESTIONS = 20;
export const MAX_SUBJECT_LENGTH = 60;
export const MAX_TOPICS = 10;
export const MAX_TOPIC_LENGTH = 80;

export function isQuestionCountAllowed(count) {
  return Number.isInteger(count) && count >= MIN_QUESTIONS && count <= MAX_QUESTIONS;
}

// Checks and tidies what a parent asks for. Returns the exam, or null and an
// error word per field ("missing", "tooLong", "tooMany", "invalid"). Unknown
// fields, such as an owner, are dropped.
export function checkExamRequest(input) {
  const { schoolClass, subject, topics, difficulty, numQuestions, language } = input ?? {};
  const exam = {
    schoolClass,
    subject: cleanText(subject),
    topics: splitTopics(topics),
    difficulty,
    numQuestions,
    language,
  };

  const errors = {};
  if (!CLASSES.includes(schoolClass)) errors.schoolClass = "invalid";
  if (!exam.subject) errors.subject = "missing";
  else if (isLongerThan(exam.subject, MAX_SUBJECT_LENGTH)) errors.subject = "tooLong";
  if (exam.topics.length === 0) errors.topics = "missing";
  else if (exam.topics.length > MAX_TOPICS) errors.topics = "tooMany";
  else if (exam.topics.some((topic) => isLongerThan(topic, MAX_TOPIC_LENGTH))) errors.topics = "tooLong";
  if (!DIFFICULTIES.includes(difficulty)) errors.difficulty = "invalid";
  if (!isQuestionCountAllowed(numQuestions)) errors.numQuestions = "invalid";
  if (!EXAM_LANGUAGES.includes(language)) errors.language = "invalid";

  return { exam: Object.keys(errors).length === 0 ? exam : null, errors };
}

// "fractions, , decimals ,fractions" -> ["fractions", "decimals"]. A new line
// separates topics too, for lists pasted from a teacher's message.
export function splitTopics(value) {
  if (typeof value !== "string") return [];
  return [...new Set(value.split(/[,\r\n]/).map(cleanText).filter(Boolean))];
}

// One line without extra spaces, and without characters Postgres cannot store.
function cleanText(value) {
  if (typeof value !== "string") return "";
  return value.toWellFormed().replace(/\s+/g, " ").replace(/\p{Cc}/gu, "").trim();
}

// Counts characters as people do: "ä" and an emoji are one each.
export function isLongerThan(text, max) {
  return [...text].length > max;
}

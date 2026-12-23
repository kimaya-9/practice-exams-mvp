// Creates the questions of an exam. Everything about the AI provider belongs in
// this file, so it can be replaced. For the server only.

// code: "unavailable" (this mode cannot create exams) or "unusable" (bad result).
export class QuestionsError extends Error {
  constructor(code) {
    super(`Questions: ${code}`);
    this.code = code;
  }
}

// Without the setting AI_MODE, demo is used.
export function isDemoMode(mode = process.env.AI_MODE) {
  return (mode || "demo") === "demo";
}

// exam: the result of checkExamRequest() in exam.js.
export async function generateQuestions(exam, mode = process.env.AI_MODE) {
  if (!isDemoMode(mode)) throw new QuestionsError("unavailable");
  return checkQuestions(sampleQuestions(exam), exam.numQuestions);
}

// Whatever creates the questions, nothing is saved without passing this check.
export function checkQuestions(result, count) {
  if (!Array.isArray(result) || result.length !== count) throw new QuestionsError("unusable");
  return result.map((item) => {
    const question = readText(item?.question);
    const answer = readText(item?.answer);
    if (!question || !answer) throw new QuestionsError("unusable");
    return { question, answer };
  });
}

function readText(value) {
  return typeof value === "string" ? value.trim() : "";
}

// Demo mode: openly marked as samples, because a parent might print them.
const SAMPLES = {
  English: [
    (topic) => [`Sample question: Explain “${topic}” in your own words.`, `Sample answer: a short, correct explanation of “${topic}”.`],
    (topic) => [`Sample question: Give two examples of “${topic}”.`, `Sample answer: any two examples that fit “${topic}”.`],
    (topic) => [`Sample question: What is important to remember about “${topic}”?`, `Sample answer: the most important rule about “${topic}”.`],
    (topic) => [`Sample question: Write your own exercise about “${topic}” and solve it.`, `Sample answer: an exercise about “${topic}” with the right solution.`],
    (topic) => [`Sample question: Which mistake is easy to make with “${topic}”?`, `Sample answer: a typical mistake with “${topic}” and how to avoid it.`],
  ],
  German: [
    (topic) => [`Beispielfrage: Erkläre „${topic}“ mit eigenen Worten.`, `Beispielantwort: eine kurze, richtige Erklärung zu „${topic}“.`],
    (topic) => [`Beispielfrage: Nenne zwei Beispiele zu „${topic}“.`, `Beispielantwort: zwei beliebige Beispiele, die zu „${topic}“ passen.`],
    (topic) => [`Beispielfrage: Was musst du dir zu „${topic}“ merken?`, `Beispielantwort: die wichtigste Regel zu „${topic}“.`],
    (topic) => [`Beispielfrage: Denke dir eine Aufgabe zu „${topic}“ aus und löse sie.`, `Beispielantwort: eine Aufgabe zu „${topic}“ mit richtiger Lösung.`],
    (topic) => [`Beispielfrage: Welcher Fehler passiert bei „${topic}“ leicht?`, `Beispielantwort: ein typischer Fehler bei „${topic}“ und wie man ihn vermeidet.`],
  ],
};

// Goes through all topics with the first sentence, then with the second, and so on.
function sampleQuestions({ topics, numQuestions, language }) {
  const samples = SAMPLES[language];
  return Array.from({ length: numQuestions }, (_, index) => {
    const sample = samples[Math.floor(index / topics.length) % samples.length];
    const [question, answer] = sample(topics[index % topics.length]);
    return { question, answer };
  });
}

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

// exam: the result of checkExamRequest() in exam.js. For another version of an
// exam also its number in "version".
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

// Demo mode: every question and answer is openly marked as a sample, because a
// parent might print them. Different kinds, e.g. gap, true or false, choice.
const MARKS = {
  English: ["Sample question", "Sample answer"],
  German: ["Beispielfrage", "Beispielantwort"],
};
const SAMPLES = {
  English: [
    (topic) => [`Explain “${topic}” in your own words.`, `a short, correct explanation of “${topic}”.`],
    (topic) => [`Fill in the gap: “${topic}” is useful because ______.`, `any reason that fits “${topic}”.`],
    (topic) => [`True or false? You can only practise “${topic}” at school.`, `false. You can practise “${topic}” anywhere.`],
    (topic) => [`What helps most with “${topic}”? A) guessing B) looking at an example first C) giving up`, `B) looking at an example of “${topic}” first.`],
    (topic) => [`Find the mistake: If you get one task about “${topic}” wrong, you will never learn it.`, `mistakes with “${topic}” are normal, and practice helps.`],
    (topic) => [`Give two examples of “${topic}”.`, `any two examples that fit “${topic}”.`],
    (topic) => [`What is important to remember about “${topic}”?`, `the most important rule about “${topic}”.`],
    (topic) => [`Put in the right order for a task about “${topic}”: check – read – solve.`, `read, solve, check. This helps with “${topic}” too.`],
    (topic) => [`Which mistake is easy to make with “${topic}”?`, `a typical mistake with “${topic}” and how to avoid it.`],
    (topic) => [`Write down three words that belong to “${topic}”.`, `any three words that fit “${topic}”.`],
    (topic) => [`Write your own exercise about “${topic}” and solve it.`, `an exercise about “${topic}” with the right solution.`],
    (topic) => [`Draw a picture or a table that shows “${topic}”.`, `any drawing or table that fits “${topic}”.`],
    (topic) => [`Where do you find “${topic}” in everyday life?`, `any fitting example of “${topic}” from everyday life.`],
    (topic) => [`Write one true and one false sentence about “${topic}”.`, `one right and one wrong statement about “${topic}”.`],
    (topic) => [`How would you explain “${topic}” to a younger child?`, `a simple explanation of “${topic}” with an example.`],
  ],
  German: [
    (topic) => [`Erkläre „${topic}“ mit eigenen Worten.`, `eine kurze, richtige Erklärung zu „${topic}“.`],
    (topic) => [`Ergänze die Lücke: „${topic}“ ist nützlich, weil ______.`, `ein beliebiger Grund, der zu „${topic}“ passt.`],
    (topic) => [`Richtig oder falsch? „${topic}“ kann man nur in der Schule üben.`, `falsch. „${topic}“ kann man überall üben.`],
    (topic) => [`Was hilft bei „${topic}“ am meisten? A) raten B) zuerst ein Beispiel ansehen C) aufgeben`, `B) zuerst ein Beispiel zu „${topic}“ ansehen.`],
    (topic) => [`Finde den Fehler: Wer eine Aufgabe zu „${topic}“ falsch löst, lernt es nie.`, `Fehler bei „${topic}“ sind normal, und Üben hilft.`],
    (topic) => [`Nenne zwei Beispiele zu „${topic}“.`, `zwei beliebige Beispiele, die zu „${topic}“ passen.`],
    (topic) => [`Was musst du dir zu „${topic}“ merken?`, `die wichtigste Regel zu „${topic}“.`],
    (topic) => [`Bringe für eine Aufgabe zu „${topic}“ in die richtige Reihenfolge: prüfen – lesen – lösen.`, `lesen, lösen, prüfen. Das hilft auch bei „${topic}“.`],
    (topic) => [`Welcher Fehler passiert bei „${topic}“ leicht?`, `ein typischer Fehler bei „${topic}“ und wie man ihn vermeidet.`],
    (topic) => [`Schreibe drei Wörter auf, die zu „${topic}“ gehören.`, `drei beliebige Wörter, die zu „${topic}“ passen.`],
    (topic) => [`Denke dir eine Aufgabe zu „${topic}“ aus und löse sie.`, `eine Aufgabe zu „${topic}“ mit richtiger Lösung.`],
    (topic) => [`Zeichne ein Bild oder eine Tabelle zu „${topic}“.`, `ein beliebiges Bild oder eine Tabelle, die zu „${topic}“ passt.`],
    (topic) => [`Wo begegnet dir „${topic}“ im Alltag?`, `ein passendes Beispiel zu „${topic}“ aus dem Alltag.`],
    (topic) => [`Schreibe einen richtigen und einen falschen Satz zu „${topic}“.`, `eine richtige und eine falsche Aussage zu „${topic}“.`],
    (topic) => [`Wie würdest du „${topic}“ einem jüngeren Kind erklären?`, `eine einfache Erklärung zu „${topic}“ mit einem Beispiel.`],
  ],
};

// Goes through all topics with the first kind, then with the second, and so on.
// Another version of an exam starts with the kinds after those of the last one.
function sampleQuestions({ topics, numQuestions, language, version = 1 }) {
  const samples = SAMPLES[language];
  const [questionMark, answerMark] = MARKS[language];
  const start = (version - 1) * Math.ceil(numQuestions / topics.length);
  return Array.from({ length: numQuestions }, (_, index) => {
    const sample = samples[(start + Math.floor(index / topics.length)) % samples.length];
    const [question, answer] = sample(topics[index % topics.length]);
    return { question: `${questionMark}: ${question}`, answer: `${answerMark}: ${answer}` };
  });
}

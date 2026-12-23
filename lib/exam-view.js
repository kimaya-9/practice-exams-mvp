// How stored exam values are shown. texts: the "exam" part of lib/texts.

// The database stores "Class 5" in every language; the page shows "Klasse 5".
export function classLabel(value, texts) {
  const number = /^Class (\d+)$/.exec(value)?.[1];
  return number ? `${texts.schoolClass} ${number}` : value;
}

// The server does not know the parent's time zone, so German time is used.
export function dateLabel(value, texts) {
  return new Intl.DateTimeFormat(texts.dateLocale, {
    day: texts.dateLocale === "de-DE" ? "2-digit" : "numeric",
    month: texts.dateLocale === "de-DE" ? "2-digit" : "short",
    year: "numeric",
    timeZone: "Europe/Berlin",
  }).format(new Date(value));
}

// Anything else, like /exams/abc, would only make the database complain.
export function isExamId(value) {
  return /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value ?? "");
}

export function sortQuestions(questions) {
  return [...(questions ?? [])].sort((a, b) => a.number - b.number);
}

// The subjects offered for a class: { primary, secondary } in lib/texts. This is
// only a help. Schools differ, so parents can type in any other subject.
export function subjectsFor(schoolClass, { primary, secondary }) {
  const level = levelOf(schoolClass);
  if (!level) return [...new Set([...primary, ...secondary])];
  return level === "primary" ? primary : secondary;
}

// An example for the empty topics field. texts: the "newExam" part of lib/texts.
export function topicExampleFor(schoolClass, subject, { subjects, topicExamples, topicExample }) {
  const own = levelOf(schoolClass);
  for (const level of own ? [own] : ["secondary", "primary"]) {
    const index = subjects[level].indexOf(subject);
    if (index >= 0) return topicExamples[level][index];
  }
  return topicExample;
}

// Classes 1 to 4 are primary school. Without a class: null.
function levelOf(schoolClass) {
  const number = Number(/^Class (\d+)$/.exec(schoolClass)?.[1]);
  if (!number) return null;
  return number <= 4 ? "primary" : "secondary";
}

// The address of an exam. "created" makes its page say that it was just saved.
export function examAddress(id, { created = false } = {}) {
  return `/exams/${id}${created ? "?created=1" : ""}`;
}

export function isJustCreated(searchParams, status) {
  return searchParams.created === "1" && status === "draft";
}

// Most schools in Germany teach in German, except in the subject English. That
// subject has the same name as the language, e.g. "Englisch".
export function languageForSubject(subject, { languages }) {
  return subject === languages.English ? "English" : "German";
}

const LANGUAGE_CODES = { English: "en", German: "de" };

// For elements with questions and answers: names their language and stops
// browsers from translating them, so the parent checks what was really saved.
export function examTextProps(language) {
  return { lang: LANGUAGE_CODES[language], translate: "no" };
}

// "Topic" for exactly one, otherwise "Topics".
export function topicsLabel(topics, texts) {
  return topics.length === 1 ? texts.topic : texts.topics;
}

// A short exam fits on one laptop screen; a longer one scrolls.
export function isShortExam(count) {
  return count <= 10;
}

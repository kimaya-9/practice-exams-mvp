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

// "/exams/<id>", but not "/exams/new".
export function isExamPage(pathname) {
  const [, folder, id, ...rest] = pathname.split("/");
  return folder === "exams" && isExamId(id) && rest.length === 0;
}

// exams: newest first. Returns one list per exam with all its versions, starting
// with Version 1. The exam with the newest version comes first.
export function groupVersions(exams) {
  const groups = Map.groupBy(exams, (exam) => exam.series_id);
  return [...groups.values()].map((group) => group.toSorted((a, b) => a.version - b.version));
}

const EXAMS_PER_PAGE = 10;

// groups: the result of groupVersions(). wanted: the "page" from the address, so
// it can be anything. A page that does not exist becomes the nearest one.
export function pageOfExams(groups, wanted) {
  const pages = Math.max(1, Math.ceil(groups.length / EXAMS_PER_PAGE));
  const number = /^\d+$/.test(wanted) ? Number(wanted) : 1;
  const page = Math.min(Math.max(1, number), pages);
  return { page, pages, groups: groups.slice((page - 1) * EXAMS_PER_PAGE, page * EXAMS_PER_PAGE) };
}

// The address of a page of "My exams". approved: the id of an exam that was just
// approved, so the list confirms it.
export function listAddress(page, { approved } = {}) {
  if (approved) return `/?approved=${approved}`;
  return page > 1 ? `/?page=${page}` : "/";
}

// The exam that was just approved, or undefined. Its status counts, not the address.
export function justApproved(exams, { approved }) {
  return exams.find(({ id, status }) => id === approved && status === "approved");
}

// "Version 2 of Class 5 · English"
export function versionName(exam, texts) {
  const title = `${classLabel(exam.school_class, texts)} · ${exam.subject}`;
  return texts.versionName.replace("{version}", exam.version).replace("{exam}", () => title);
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

export function printAddress(id) {
  return `/exams/${id}/print`;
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

// Tests for what the exam pages show. Run with: node --test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CLASSES, DIFFICULTIES, EXAM_LANGUAGES, checkExamRequest } from "../lib/exam.js";
import { classLabel, dateLabel, examAddress, examTextProps, groupVersions, isExamId, isExamPage, isJustCreated, isShortExam, justApproved, languageForSubject, listAddress, pageOfExams, sortQuestions, subjectsFor, topicExampleFor, topicsLabel, versionName } from "../lib/exam-view.js";
import { SUBJECT_KINDS, subjectDesign } from "../lib/subject-design.js";
import en from "../lib/texts/en.js";
import de from "../lib/texts/de.js";

test("stored values are shown in the language of the app", () => {
  assert.equal(classLabel("Class 5", en.exam), "Class 5");
  assert.equal(classLabel("Class 13", de.exam), "Klasse 13");
  assert.equal(classLabel("Vorschule", de.exam), "Vorschule");
  assert.equal(CLASSES.length, 13);
  for (const { exam } of [en, de]) {
    for (const value of DIFFICULTIES) assert.ok(exam.difficulties[value], value);
    for (const value of EXAM_LANGUAGES) assert.ok(exam.languages[value], value);
    for (const value of ["draft", "approved"]) assert.ok(exam.statuses[value], value);
  }
});

test("the date is written as usual in each language, by German time", () => {
  const justAfterMidnight = "2027-01-04T23:30:00+00:00";
  assert.equal(dateLabel(justAfterMidnight, en.exam), "5 Jan 2027");
  assert.equal(dateLabel(justAfterMidnight, de.exam), "05.01.2027");
});

test("only a real exam id is looked up in the database", () => {
  assert.equal(isExamId("3f2b8c1e-6a4d-4e0f-9b7a-0123456789ab"), true);
  for (const id of ["abc", "", undefined, "3f2b8c1e-6a4d-4e0f-9b7a-0123456789ab,x", "3f2b8c1e6a4d4e0f9b7a0123456789ab"]) {
    assert.equal(isExamId(id), false, String(id));
  }
});

test("only the page of an exam has the short footer", () => {
  assert.equal(isExamPage("/exams/3f2b8c1e-6a4d-4e0f-9b7a-0123456789ab"), true);
  for (const path of ["/", "/exams/new", "/account", "/exams", "/exams/3f2b8c1e-6a4d-4e0f-9b7a-0123456789ab/more"]) {
    assert.equal(isExamPage(path), false, path);
  }
});

test("versions stand together, the exam with the newest version first", () => {
  const exam = (id, series_id, version) => ({ id, series_id, version });
  const newestFirst = [exam("d", "tense", 3), exam("c", "tense", 2), exam("b", "fractions", 1), exam("a", "tense", 1)];
  assert.deepEqual(groupVersions(newestFirst).map((group) => group.map(({ id }) => id)), [["a", "c", "d"], ["b"]]);
  assert.deepEqual(groupVersions([]), []);
});

test("every problem with another version has a message in both languages", () => {
  for (const word of ["signedOut", "notFound", "unavailable", "tryAgain"]) {
    for (const { exam } of [en, de]) assert.ok(exam.versions.errors[word], word);
  }
});

test("questions are shown in order", () => {
  assert.deepEqual(sortQuestions([{ number: 10 }, { number: 2 }, { number: 1 }]), [{ number: 1 }, { number: 2 }, { number: 10 }]);
  assert.deepEqual(sortQuestions(null), []);
});

test("every mistake in the form has a message in both languages", () => {
  const tooMuch = { subject: "a".repeat(61), topics: "b".repeat(81) };
  const tooMany = { topics: Array.from({ length: 11 }, (_, i) => i).join(",") };
  for (const input of [{}, tooMuch, tooMany]) {
    for (const [field, word] of Object.entries(checkExamRequest(input).errors)) {
      for (const { newExam } of [en, de]) assert.ok(newExam.fieldErrors[field]?.[word], `${field}: ${word}`);
    }
  }
  for (const word of ["signedOut", "invalid", "unavailable", "tryAgain"]) {
    for (const { newExam } of [en, de]) assert.ok(newExam.errors[word], word);
  }
});

test("the subjects fit the class", () => {
  for (const { newExam } of [en, de]) {
    const { primary, secondary } = newExam.subjects;
    for (const number of [1, 4]) assert.deepEqual(subjectsFor(`Class ${number}`, newExam.subjects), primary);
    for (const number of [5, 10, 13]) assert.deepEqual(subjectsFor(`Class ${number}`, newExam.subjects), secondary);
    // Without a class, every subject is offered once.
    assert.deepEqual(subjectsFor("", newExam.subjects).toSorted(), [...new Set([...primary, ...secondary])].toSorted());
  }
  assert.ok(de.newExam.subjects.primary.includes("Sachunterricht"));
  assert.ok(!de.newExam.subjects.primary.includes("Biologie"));
  assert.ok(!de.newExam.subjects.secondary.includes("Sachunterricht"));
});

test("every subject has its own example for the topics", () => {
  for (const { newExam } of [en, de]) {
    for (const [schoolClass, level] of [["Class 2", "primary"], ["Class 7", "secondary"]]) {
      assert.equal(newExam.topicExamples[level].length, newExam.subjects[level].length);
      newExam.subjects[level].forEach((subject, index) => {
        assert.equal(topicExampleFor(schoolClass, subject, newExam), newExam.topicExamples[level][index]);
      });
    }
    // The subject may be chosen before the class.
    for (const subject of subjectsFor("", newExam.subjects)) {
      assert.notEqual(topicExampleFor("", subject, newExam), newExam.topicExample, subject);
    }
    for (const subject of ["", "other"]) assert.equal(topicExampleFor("Class 7", subject, newExam), newExam.topicExample);
  }
});

test("the message after creating appears only for a draft that was just created", () => {
  const query = (address) => Object.fromEntries(new URL(address, "http://localhost").searchParams);
  assert.equal(isJustCreated(query(examAddress("exam-1", { created: true })), "draft"), true);
  assert.equal(isJustCreated(query(examAddress("exam-1", { created: true })), "approved"), false);
  assert.equal(examAddress("exam-1"), "/exams/exam-1");
  assert.equal(isJustCreated(query(examAddress("exam-1")), "draft"), false);
});

test("exams are in German, except for the subject English", () => {
  for (const { newExam, exam } of [en, de]) {
    for (const subject of ["", "other", ...subjectsFor("", newExam.subjects)]) {
      const expected = subject === exam.languages.English ? "English" : "German";
      assert.equal(languageForSubject(subject, exam), expected, subject);
    }
    for (const language of EXAM_LANGUAGES) assert.ok(newExam.languageNotes[language], language);
  }
  assert.equal(languageForSubject("Englisch", de.exam), "English");
});

// Regression: a browser translated the German questions into English, so the
// parent saw other words than the saved ones.
test("browsers do not translate the text of an exam", () => {
  assert.deepEqual(examTextProps("German"), { lang: "de", translate: "no" });
  assert.deepEqual(examTextProps("English"), { lang: "en", translate: "no" });
  assert.equal(examTextProps("French").translate, "no");
  for (const language of EXAM_LANGUAGES) assert.ok(examTextProps(language).lang, language);

  const source = (name) => readFileSync(new URL(`../components/${name}.js`, import.meta.url), "utf8");
  const details = source("exam-details");
  assert.match(details, /<p \{\.\.\.examText\}[^>]*>\{question\}</);
  assert.match(details, /<span \{\.\.\.examText\}>\{answer\}</);
  assert.match(details, /<span key="topics" translate="no">\{exam\.topics\.join/);
  assert.match(source("exam-list"), /<p translate="no"[^>]*>\{versions\[0\]\.topics\.join/);
});

test("one topic is called topic, several are called topics", () => {
  for (const [texts, one, several] of [[en, "Topic", "Topics"], [de, "Thema", "Themen"]]) {
    for (const part of [texts.newExam, texts.exam]) {
      assert.equal(topicsLabel(["Nomen"], part), one);
      assert.equal(topicsLabel(["Nomen", "Verben"], part), several);
      // The empty field invites the parent to enter several.
      assert.equal(topicsLabel([], part), several);
    }
  }
  const source = (name) => readFileSync(new URL(`../components/${name}.js`, import.meta.url), "utf8");
  assert.match(source("exam-details"), /topicsLabel\(exam\.topics, texts\)/);
  assert.match(source("new-exam-form"), /label=\{topicsLabel\(topics, texts\)\}/);
});

// The parent wants one list, not two columns. The height itself can only be
// measured in a browser.
test("questions are one list with one question per row", () => {
  const details = readFileSync(new URL("../components/exam-details.js", import.meta.url), "utf8");
  const list = /<ol className=\{([^\n]*)\}>/.exec(details)?.[1];
  assert.ok(list, "no list found");
  assert.doesNotMatch(list, /grid-cols-/);
  // No box with its own scrollbar: a long exam scrolls with the page.
  assert.doesNotMatch(details, /overflow-(y-)?(auto|scroll)|max-h-/);
});

test("the messages after creating and approving stand out and are announced", () => {
  const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
  const box = /role="status"\s+className="([^"]*)"/.exec(read("components/exam-notice.js"))?.[1] ?? "";
  assert.match(box, /border-2 border-primary/);
  assert.match(read("app/[lang]/(app)/exams/[id]/page.js"), /<ExamNotice title=\{texts.createdTitle\}/);
  assert.match(read("app/[lang]/(app)/page.js"), /<ExamNotice\s+title=\{exam.approving.doneTitle\}/);
});

// Regression: on a tall screen, 10 questions were small and half the page empty.
test("up to 10 questions fill the page, more scroll", () => {
  assert.equal(isShortExam(5), true);
  assert.equal(isShortExam(10), true);
  assert.equal(isShortExam(11), false);
  const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
  assert.match(read("app/[lang]/(app)/layout.js"), /has-\[\[data-fill\]\]:flex /);
  assert.match(read("app/[lang]/(app)/exams/[id]/page.js"), /<div data-fill /);
  // The text grows with the height of the window.
  assert.match(read("components/exam-details.js"), /md:text-\[clamp\([^\]]*vh/);
});

test("title, details and questions stand on one sheet, notes for the parent above it", () => {
  const details = readFileSync(new URL("../components/exam-details.js", import.meta.url), "utf8");
  const [above, sheet] = details.split("<article");
  assert.ok(sheet, "no sheet found");
  for (const part of ["{isDraft ? texts.reminder : texts.approving.note}", "{texts.back}"]) assert.ok(above.includes(part), part);
  for (const part of ["<h1", "<dl", "<ol"]) assert.ok(sheet.includes(part), part);
});

// Regression: with two columns it was not clear which version comes first.
test("the exams stand in one column", () => {
  const list = readFileSync(new URL("../components/exam-list.js", import.meta.url), "utf8");
  assert.match(list, /<ul className="grid /);
  assert.doesNotMatch(/<ul className="([^"]*)"/.exec(list)[1], /grid-cols|columns-/);
});

test("every offered subject has its own design, the same in both languages", () => {
  for (const level of ["primary", "secondary"]) {
    const designs = [en, de].map(({ newExam }) => newExam.subjects[level].map(subjectDesign));
    assert.deepEqual(designs[0], designs[1]);
    for (const part of ["kind", "tile", "edge"]) {
      assert.equal(new Set(designs[0].map((design) => design[part])).size, designs[0].length, part);
    }
    assert.ok(designs[0].every(({ kind }) => kind !== "other"));
  }
});

test("typed subjects get a fitting design, and every design has a picture", () => {
  const typed = { "Physical education": "sport", Musik: "music", Kunst: "art", Spanisch: "spanish", Latein: "latin", Italian: "italian", Religion: "other", "": "other" };
  for (const [subject, kind] of Object.entries(typed)) assert.equal(subjectDesign(subject).kind, kind, subject);
  const icons = readFileSync(new URL("../components/subject-icon.js", import.meta.url), "utf8");
  for (const kind of SUBJECT_KINDS) assert.match(icons, new RegExp(`\\n  ${kind}: `), kind);
  // Languages show their own letters, not the flag of a country.
  const letters = [...icons.matchAll(/<Letters>([^<{]+)<\/Letters>/g)].map((match) => match[1]);
  assert.equal(letters.length, 5);
  assert.equal(new Set(letters).size, 5);
  assert.doesNotMatch(icons, /flag/i);
});

test("texts that change places have an element, so a translated page does not crash", () => {
  const source = (name) => readFileSync(new URL(`../components/${name}.js`, import.meta.url), "utf8");
  assert.match(source("footer-text"), /<ShortFooterText \/> : <span>\{text\}<\/span>;/);
  assert.match(source("exam-details"), /<VersionLinks [^>]*\/> : <span key="version">\{exam\.version\}<\/span>\]/);
});

test("a page has 10 exams, and every exam is on exactly one page", () => {
  const exams = (count) => Array.from({ length: count }, (_, i) => [i]);
  for (const [count, pages] of [[0, 1], [1, 1], [10, 1], [11, 2], [20, 2], [25, 3]]) {
    const shown = Array.from({ length: pages }, (_, i) => pageOfExams(exams(count), String(i + 1)));
    assert.ok(shown.every((one, i) => one.page === i + 1 && one.pages === pages && one.groups.length <= 10), String(count));
    assert.deepEqual(shown.flatMap(({ groups }) => groups), exams(count));
  }
});

test("a page that does not exist becomes the nearest one", () => {
  const exams = Array.from({ length: 11 }, (_, i) => [i]);
  for (const wanted of [undefined, "", "0", "-1", "1.5", "abc", ["2", "1"], "1"]) assert.equal(pageOfExams(exams, wanted).page, 1, String(wanted));
  for (const wanted of ["2", "3", "9".repeat(400)]) assert.equal(pageOfExams(exams, wanted).page, 2, wanted);
  // The only exam of page 2 was deleted.
  assert.deepEqual(pageOfExams(exams.slice(1), "2"), { page: 1, pages: 1, groups: exams.slice(1) });
  assert.deepEqual([listAddress(1), listAddress(2)], ["/", "/?page=2"]);
});

test("the texts for deleting and for the pages have their placeholders", () => {
  for (const { exam, myExams } of [en, de]) {
    assert.match(exam.approving.doneText, /\{name\}/);
    assert.match(exam.versionName, /\{version\}.*\{exam\}/);
    for (const text of [exam.deleting.button, exam.deleting.question]) assert.match(text, /\{name\}/);
    assert.match(myExams.pages.current, /\{page\}.*\{pages\}/);
  }
});

test("the question before deleting opens without an old error message", () => {
  const source = readFileSync(new URL("../components/delete-exam.js", import.meta.url), "utf8");
  assert.match(source, /function ask\(\) \{\s*setProblem\(null\);\s*dialog\.current\.showModal\(\);/);
  assert.equal(source.split("showModal()").length, 2);
});

test("approving leads to the list, which confirms it only for an approved exam", () => {
  const exams = [{ id: "a", status: "approved" }, { id: "b", status: "draft" }];
  const query = (address) => Object.fromEntries(new URL(address, "http://localhost").searchParams);
  assert.equal(listAddress(1, { approved: "a" }), "/?approved=a");
  assert.equal(justApproved(exams, query(listAddress(1, { approved: "a" }))), exams[0]);
  for (const approved of ["b", "c", "", undefined, ["a", "b"]]) assert.equal(justApproved(exams, { approved }), undefined);
  assert.equal(versionName({ school_class: "Class 7", subject: "$& English", version: 2 }, en.exam), "Version 2 of Class 7 · $& English");
  const details = readFileSync(new URL("../components/exam-details.js", import.meta.url), "utf8");
  assert.match(details, /router\.push\(listAddress\(1, \{ approved: exam\.id \}\)\)/);
});

test("every page below another one starts with the way back", () => {
  const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
  for (const page of ["app/[lang]/(app)/account/page.js", "app/[lang]/(app)/exams/new/page.js", "components/exam-details.js"]) {
    const source = read(page);
    const back = source.search(/<BackLink href="\/">\{(exam|texts)\.back\}/);
    assert.ok(back > 0 && back < source.indexOf("<h1"), page);
  }
  for (const [page, href] of [["login", "/"], ["signup", "/"], ["forgot-password", "/login"]]) {
    assert.ok(read(`app/[lang]/(public)/${page}/page.js`).includes(`back={{ href: "${href}", label: `), page);
  }
});

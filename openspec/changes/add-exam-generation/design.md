# Design

## Context

The tables `exams` and `questions` with Row Level Security already exist, and so does the login check in `proxy.js`, which leaves `/api/*` to answer for itself. There is no AI code and no AI package yet. All texts exist in English and German.

## Goals / Non-Goals

**Goals:** the whole path from form to saved exam works, is safe, and costs nothing.

**Non-Goals:** real AI questions, editing, approving, versions, printing, deleting exams, limits.

## Decisions

**1. Demo mode first, real AI in its own change.** The path can be built and tested without a key or costs. `lib/ai.js` has one function that takes the settings and returns questions; only its inside changes later. The check of the result sits outside the demo part, so real AI answers go through the same one. Until then `AI_MODE=live` is refused with a clear message instead of quietly returning samples.

**2. Sample questions are honest.** They are built from a few sentence patterns per language with the parent's topics filled in, and each starts with "Sample question" or "Beispielfrage". Invented subject questions could be wrong or not fit the topic, and a parent might print them.

**3. `/api/generate` instead of a server action.** The project rules reserve API routes for the AI call. It accepts JSON only, checks the login with `getUser()`, then the values, then creates, checks and saves. The form shows progress and opens the exam afterwards.

**4. One set of rules.** `lib/exam.js` holds the allowed classes, difficulties, languages and limits, and the function that checks and tidies a request. The form and the server both use it, so they cannot disagree.

**5. Fixed values in the database, translated on the page.** The database stores "Class 5", "medium" and "German", as the sample data already does. The page shows "Klasse 5", "mittel" and "Deutsch" in the German app. Subject and topics are shown as the parent wrote them.

**6. English and German exams only at first.** These are the two languages we can check ourselves. Another language is one more entry in the list once real AI is connected.

**7. Save the exam, then its questions, and undo if that fails.** All questions are saved in one step. If it fails, the new exam is deleted. A database function would do both at once, but needs a manual database change; this can come later.

**8. The list comes now.** It was planned together with editing. Without it, a parent who has just created an exam would read "Your practice exams will appear here" and could not find it again.

**9. No parent text in logs.** Errors are logged with a short code and the exam id, never with topics, questions or the email.

## Risks / Trade-offs

- If saving the questions fails and the undo fails too, an exam without questions stays → its page says that the questions are missing. Very unlikely, both use the same connection.
- Parents could create many exams → harmless in demo mode; a limit is needed before real AI is switched on.
- Topics may contain instructions meant for an AI → no effect in demo mode; the rule "topics are data" and its test belong to the change that connects real AI.

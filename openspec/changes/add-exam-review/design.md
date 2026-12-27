# Design: Check, edit and approve exams

## Context

The tables already have `status`, `version` and `series_id`, which all versions of an exam share. Row Level Security lets parents change only their own rows. A rule in the database already sets an approved exam back to draft when a question or answer changes. The exam page only shows an exam so far.

## Goals / Non-Goals

**Goals:** correct an exam, approve it and get more papers on the same topic; no typed text is lost; it stays clear which paper comes first.

**Non-Goals:** printing, a different number of questions, new settings for an existing exam, question kinds as their own data. They stay plain text, so printing and real AI questions work the same way.

## Decisions

**1. Edit the whole exam at once, on the same sheet.** One "Edit" button, then "Save" and "Cancel". Single fields that save by themselves were rejected: an exam could be half changed, and an approved exam would become a draft with the first letter.

**2. Saving and approving are server actions; another version uses `/api/generate`.** This follows the project rule that API routes are only for the AI call. For another version, the browser sends only the id. The server reads the settings from the database, so nobody can change them on the way.

**3. Only changed texts are saved, in one database command.** Either all of them are saved or none. Unchanged texts are left alone, so saving without a change keeps the approval. The server compares them with the stored exam and refuses numbers that do not exist.

**4. The database guards the version numbers.** A new unique index on owner, series and version refuses a second "Version 2". The server then tries once more with the next number and creates new questions for it. The button is also switched off while an exam is being created.

**5. Typing counts as use.** The automatic sign-out measures from the last page that was opened. While the parent types, the page tells the app at most every few minutes that it is in use, and the check for pages left open starts again. After 5 hours in another tab, it first asks whether the login is still valid. A copy of the text in the browser's storage was rejected: a child could find the answers there.

**6. Another version starts with other sample questions.** The version number decides with which kind the list starts, so no memory of earlier questions is needed. With 15 kinds, three versions with 5 questions about one topic are completely different. After that, kinds repeat.

**7. The message after approving.** It appears in "My exams", because the parent is finished with this exam. The address carries the id, and the message appears only if that exam is really approved. It says that the exam is approved and that printing is the next step. Until printing exists, it says that printing will follow soon; the next change puts the print button into the message.

The page sends the text it shows with the approval, and the server compares it with the stored text. A change saved within the milliseconds between this check and the approval is not noticed → acceptable: closing this gap needs a function in the database, for one parent who would have to do both at the same moment.

**8. The list is sorted in the app.** The page loads all exams of the parent anyway, so a small function groups the versions. It can be tested without a database.

**9. The database keeps the original text itself.** A rule copies the text into two extra columns at the first change, so no part of the app can forget it. An "Undo" that only works right after saving was rejected: parents notice mistakes later. A full history of all changes was rejected as too much for one parent and a few questions. For questions changed before this rule existed, the text at that time counts as the original.

**10. Deleting removes one version for good.** The confirmation names the version, the class, the subject and the topics, because two exams can look alike. A recycle bin was rejected: it would need its own page and rules. The browser's own dialog element keeps the keyboard inside the question; no new package is needed. An exam that is already gone counts as deleted, so two devices do not cause an error.

**11. The page number stands in the address (`/?page=2`).** So the browser's Back button returns to the same page. A page has 10 exams, not 10 versions, so versions of one exam are never split. A number that does not exist shows the nearest page. The app still loads the whole list and cuts it itself, because grouping needs all versions; a parent has at most a few hundred.

## Risks / Trade-offs

- Two devices edit the same text at the same time → the last save wins. Acceptable for one parent.
- After deleting the newest version, the next one gets its number again → acceptable, because the deleted one no longer exists.
- Ten questions no longer fit on one screen while editing → the page scrolls; reading still fits.
- Everyone who uses the shared demo account can change its exams → the script for the demo data restores them.
- Sample questions are general, not real tasks about the topic → they are marked as samples; real questions come with the AI.

## Migration Plan

1. The owner runs `supabase/schema.sql` in Supabase before merging. It only adds columns, rules and the index, and can be run again. The exam page needs the two columns, so this must happen first.
2. Merge; the live site updates by itself.

Rollback: revert the pull request. The additions can stay: the earlier app ignores the columns and never creates a second version.

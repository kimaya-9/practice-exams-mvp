// The way from the form to the paper, in order.
export const PROGRESS_STEPS = ["setUp", "generate", "review", "approve", "print"];

// "form" and "creating" belong to "New exam"; "draft" and "approved" are the status
// of an exam. "Approve" is never the current step: one click approves a draft, so it
// changes from next to done. Nobody knows whether the printer worked, so "print"
// stays the current step.
const CURRENT = { form: "setUp", creating: "generate", draft: "review", approved: "print" };

// The position of the current step in PROGRESS_STEPS.
export function currentStep(state) {
  return PROGRESS_STEPS.indexOf(CURRENT[state]);
}

import { LAST_USE_ADDRESS } from "./last-use.js";

// After a server action got no answer: "signedOut" or "tryAgain". At "/", a
// signed-out visitor is sent to the start page, which does not know the actions
// of "My exams". So the action itself cannot say that the login is over.
export async function whyActionFailed() {
  try {
    const response = await fetch(LAST_USE_ADDRESS, { cache: "no-store" });
    const { state } = await response.json();
    return state === "signedIn" ? "tryAgain" : "signedOut";
  } catch {
    return "tryAgain";
  }
}

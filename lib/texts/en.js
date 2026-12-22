import { MIN_PASSWORD_LENGTH } from "../password.js";

// All English texts of the app. Every text also needs its German version in
// de.js, under the same name; tests/texts.test.mjs checks this.
const en = {
  description: "AI practice exams for your child: generate, check, approve and print.",
  header: {
    home: "PrepPilot – go to My exams",
    mainNav: "Main",
    myExams: "My exams",
    newExam: "New exam",
    account: "Account",
    language: "Language",
  },
  footer: "PrepPilot – AI can make mistakes. Always check the questions.",
  passwordField: {
    show: "Show password",
    hide: "Hide password",
  },
  myExams: {
    title: "My exams",
    empty: "Your practice exams will appear here.",
  },
  newExam: {
    title: "New exam",
    description: "Here you will choose class, subject and topics for a new practice exam.",
  },
  account: {
    title: "Account",
    signedInAs: "Signed in as",
    signOut: "Sign out",
  },
  login: {
    title: "Sign in",
    description: "Welcome back! Sign in to create and print practice exams.",
    email: "Email",
    password: "Password",
    submit: "Sign in",
    pending: "Signing in…",
    newHere: "New here?",
    createAccount: "Create an account",
    forgotPassword: "Forgot your password?",
    noAccount: "No account yet?",
    createOne: "Create one",
  },
  signup: {
    title: "Create account",
    description: "Make practice exams for your child in a few clicks.",
    email: "Email",
    password: `Password (at least ${MIN_PASSWORD_LENGTH} characters)`,
    submit: "Create account",
    pending: "Creating account…",
    haveAccount: "Already have an account?",
    signIn: "Sign in",
  },
  forgotPassword: {
    title: "Forgot password",
    description: "Enter your email and we'll send you a link to set a new password.",
    email: "Email",
    submit: "Send reset link",
    pending: "Sending…",
    remembered: "Remembered it?",
    signIn: "Sign in",
  },
  resetPassword: {
    title: "Set new password",
    description: "Choose a new password for your PrepPilot account.",
    password: `New password (at least ${MIN_PASSWORD_LENGTH} characters)`,
    submit: "Save new password",
    pending: "Saving…",
    invalidLink: "This reset link is invalid or has expired.",
    linkHelp: "Reset links work once, for one hour, in the browser where you asked for them.",
    requestNewLink: "Request a new reset link",
  },
  notFound: {
    title: "Page not found",
    description: "This page does not exist, or it has moved.",
    home: "Go to My exams",
  },
  // Answers of the forms (server actions).
  messages: {
    enterEmailAndPassword: "Please enter your email and password.",
    wrongLogin: "Email or password is wrong.",
    enterEmail: "Please enter your email.",
    passwordTooShort: `Your password needs at least ${MIN_PASSWORD_LENGTH} characters.`,
    accountExists: "An account with this email already exists. Please sign in.",
    weakPassword: "This password is too weak. Please choose a longer one.",
    invalidEmail: "Please enter a valid email address.",
    signUpFailed: "Sign-up did not work. Please try again.",
    confirmEmail: "Almost done: please click the link in the email we sent you.",
    resetLinkSent: "If an account exists for this email, we sent a reset link.",
    newPasswordTooShort: `Your new password needs at least ${MIN_PASSWORD_LENGTH} characters.`,
    resetLinkExpired: "This reset link has expired.",
    samePassword: "Please choose a password that is different from your old one.",
    passwordChangeFailed: "Changing the password did not work. Please try again.",
  },
};

export default en;

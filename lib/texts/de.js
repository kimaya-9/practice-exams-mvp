import { MIN_PASSWORD_LENGTH } from "../password.js";

// All German texts of the app, under the same names as in en.js.
// Wording: "Sie" for parents, "Test" or "Übungstest" for an exam.
const de = {
  description: "KI-Übungstests für Ihr Kind: erstellen, prüfen, freigeben und drucken.",
  header: {
    home: "PrepPilot – zur Übersicht",
    mainNav: "Hauptmenü",
    myExams: "Meine Tests",
    newExam: "Neuer Test",
    account: "Konto",
    language: "Sprache",
  },
  footer: "PrepPilot – KI kann Fehler machen. Bitte prüfen Sie die Fragen immer.",
  passwordField: {
    show: "Passwort anzeigen",
    hide: "Passwort verbergen",
  },
  myExams: {
    title: "Meine Tests",
    empty: "Hier erscheinen Ihre Übungstests.",
  },
  newExam: {
    title: "Neuer Test",
    description: "Hier wählen Sie Klasse, Fach und Themen für einen neuen Übungstest.",
  },
  account: {
    title: "Konto",
    signedInAs: "Angemeldet als",
    signOut: "Abmelden",
  },
  login: {
    title: "Anmelden",
    description: "Willkommen zurück! Melden Sie sich an, um Übungstests zu erstellen und zu drucken.",
    email: "E-Mail",
    password: "Passwort",
    submit: "Anmelden",
    pending: "Anmeldung läuft…",
    newHere: "Neu hier?",
    createAccount: "Konto erstellen",
    forgotPassword: "Passwort vergessen?",
    noAccount: "Noch kein Konto?",
    createOne: "Jetzt erstellen",
  },
  signup: {
    title: "Konto erstellen",
    description: "Erstellen Sie mit wenigen Klicks Übungstests für Ihr Kind.",
    email: "E-Mail",
    password: `Passwort (mindestens ${MIN_PASSWORD_LENGTH} Zeichen)`,
    submit: "Konto erstellen",
    pending: "Konto wird erstellt…",
    haveAccount: "Sie haben schon ein Konto?",
    signIn: "Anmelden",
  },
  forgotPassword: {
    title: "Passwort vergessen",
    description: "Geben Sie Ihre E-Mail-Adresse ein. Wir senden Ihnen einen Link, mit dem Sie ein neues Passwort festlegen.",
    email: "E-Mail",
    submit: "Link senden",
    pending: "Wird gesendet…",
    remembered: "Wieder eingefallen?",
    signIn: "Anmelden",
  },
  resetPassword: {
    title: "Neues Passwort festlegen",
    description: "Wählen Sie ein neues Passwort für Ihr PrepPilot-Konto.",
    password: `Neues Passwort (mindestens ${MIN_PASSWORD_LENGTH} Zeichen)`,
    submit: "Neues Passwort speichern",
    pending: "Wird gespeichert…",
    invalidLink: "Dieser Link ist ungültig oder abgelaufen.",
    linkHelp: "Der Link funktioniert nur einmal, eine Stunde lang und in dem Browser, in dem Sie ihn angefordert haben.",
    requestNewLink: "Neuen Link anfordern",
  },
  notFound: {
    title: "Seite nicht gefunden",
    description: "Diese Seite gibt es nicht oder sie wurde verschoben.",
    home: "Zur Übersicht",
  },
  // Antworten der Formulare (server actions).
  messages: {
    enterEmailAndPassword: "Bitte geben Sie Ihre E-Mail-Adresse und Ihr Passwort ein.",
    wrongLogin: "E-Mail oder Passwort ist falsch.",
    enterEmail: "Bitte geben Sie Ihre E-Mail-Adresse ein.",
    passwordTooShort: `Ihr Passwort muss mindestens ${MIN_PASSWORD_LENGTH} Zeichen lang sein.`,
    accountExists: "Mit dieser E-Mail-Adresse gibt es schon ein Konto. Bitte melden Sie sich an.",
    weakPassword: "Dieses Passwort ist zu schwach. Bitte wählen Sie ein längeres.",
    invalidEmail: "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
    signUpFailed: "Das Konto konnte nicht erstellt werden. Bitte versuchen Sie es noch einmal.",
    confirmEmail: "Fast fertig: Bitte klicken Sie auf den Link in der E-Mail, die wir Ihnen gesendet haben.",
    resetLinkSent: "Wenn es zu dieser E-Mail-Adresse ein Konto gibt, haben wir einen Link gesendet.",
    newPasswordTooShort: `Ihr neues Passwort muss mindestens ${MIN_PASSWORD_LENGTH} Zeichen lang sein.`,
    resetLinkExpired: "Dieser Link ist abgelaufen.",
    samePassword: "Bitte wählen Sie ein anderes Passwort als bisher.",
    passwordChangeFailed: "Das Passwort konnte nicht geändert werden. Bitte versuchen Sie es noch einmal.",
  },
};

export default de;

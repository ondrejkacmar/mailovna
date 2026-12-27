import { isCloud } from "../config.js";
import { areFreeEmailsOn } from "../free-emails.js";

// Whether anyone can sign up. The site is public before that too (MAILOVNA_PRELAUNCH), with only ADMIN_EMAILS signing in.
export const IS_OPEN = isCloud();

// Where the marketing site's main buttons lead: sign-in, which also signs up, and opens the dashboard for who's signed in.
// Before sign-up opens, a page that says so and takes the visitor's email, as sign-in would turn them away.
export const START_PATH = "/zacit";
export const START = { href: IS_OPEN ? "/signin?start" : START_PATH, label: "Začít" };
// The same for the buttons on the pages, which have the room to say what it is.
export const TRY = { ...START, label: IS_OPEN && areFreeEmailsOn() ? "Vyzkoušet zdarma" : START.label };

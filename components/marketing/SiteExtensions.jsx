// Mailovna's parts of the shared pages: next.config.mjs puts this module in components/SiteExtensions.jsx' place.
// Whatever isn't here keeps the default, which renders nothing.
export * from "../SiteExtensions.jsx";
export { default as FooterNote } from "./FooterNote.jsx";
export { default as SigninAside } from "./SigninAside.jsx";
export { default as SiteAnalytics } from "./SiteAnalytics.jsx";
export { default as SigninTerms } from "./SigninTerms.jsx";
export { default as SiteTopbar } from "./SiteTopbar.jsx";

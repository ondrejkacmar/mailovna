import { getAppUrl } from "../config.js";
import { PRICES } from "./prices.js";
import { QUESTIONS } from "./questions.js";
import { PROFILES } from "./social.js";

// What search engines read about Mailovna on the homepage: who it is, what it costs paid monthly, and the questions the
// page answers. Nothing here that the page doesn't show.
export function getHomeJsonLd(description) {
	const url = getAppUrl();
	const prices = PRICES.map(({ price }) => price);
	return {
		"@context": "https://schema.org",
		"@graph": [
			{ "@type": "Organization", "@id": `${url}/#organization`, name: "Mailovna", url, logo: `${url}/icon-512.png`, sameAs: PROFILES.map(({ href }) => href) },
			{ "@type": "WebSite", "@id": `${url}/#website`, name: "Mailovna", url, inLanguage: "cs", publisher: { "@id": `${url}/#organization` } },
			{
				"@type": "SoftwareApplication",
				name: "Mailovna",
				url,
				description,
				applicationCategory: "BusinessApplication",
				operatingSystem: "Web",
				inLanguage: "cs",
				publisher: { "@id": `${url}/#organization` },
				offers: { "@type": "AggregateOffer", priceCurrency: "CZK", lowPrice: Math.min(...prices), highPrice: Math.max(...prices), offerCount: prices.length },
			},
			{
				"@type": "FAQPage",
				mainEntity: QUESTIONS.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })),
			},
		],
	};
}

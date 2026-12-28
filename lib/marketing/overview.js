import "server-only";
import mongoose from "mongoose";
import * as z from "zod";
import { AUTH_MODELS, findUser } from "@/lib/accounts";
import { getAccountTotals } from "@/lib/admin-stats";
import { isAdmin } from "@/lib/auth";
import { getPlan, getPrice, PAID_SUBSCRIPTION_STATUSES } from "@/lib/plans";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import Account from "@/models/Account";
import Message from "@/models/Message";
import Newsletter from "@/models/Newsletter";
import WaitlistSignup from "@/models/WaitlistSignup";

// The totals the operator's own overview shows, as an MCP tool only admins have: counts and sums, never who.
const TIME_ZONE = "Europe/Prague";
const DAYS = 60;
const DAY_MS = 86_400_000;
const CZECH_CROWNS = "czk";
const MAX_CHARGES = 5_000;
const EMAIL_KINDS = ["campaign", "last-chance", "welcome", "confirmation", "automation"];

const dayFormat = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE });
export const toDay = (date) => dayFormat.format(date);

const countByDay = (field) => ({ $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: `$${field}`, timezone: TIME_ZONE } }, count: { $sum: 1 } } });
const toCounts = (rows) => new Map(rows.map(({ _id, count }) => [_id, count]));

async function countCreated(name, since) {
	const rows = await mongoose.connection.db
		.collection(name)
		.aggregate([{ $match: { createdAt: { $gte: since } } }, countByDay("createdAt")])
		.toArray();
	return toCounts(rows);
}

// kind and createdAt have the index; a message is created before it's sent.
async function countSent(since) {
	const rows = await Message.aggregate([{ $match: { kind: { $in: EMAIL_KINDS }, createdAt: { $gte: since }, sentAt: { $gte: since } } }, countByDay("sentAt")]).option({
		crossAccount: true,
	});
	return toCounts(rows);
}

// What the plans bring a month, yearly ones spread over 12.
async function getMonthlyPlans() {
	const rows = await Account.aggregate([
		{ $match: { subscriptionStatus: { $in: PAID_SUBSCRIPTION_STATUSES }, billingPausedAt: null } },
		{ $group: { _id: { plan: "$plan", interval: "$interval" }, count: { $sum: 1 } } },
	]);
	return rows.reduce((sum, { _id, count }) => {
		const plan = getPlan(_id.plan);
		return plan ? sum + (count * getPrice(plan, _id.interval)) / (_id.interval === "year" ? 12 : 1) : sum;
	}, 0);
}

// What customers paid this month, refunds taken off. Null when Stripe doesn't say, so it's never shown as zero.
async function getIncome(now) {
	if (!isStripeConfigured()) return null;
	const month = toDay(now).slice(0, 7);
	try {
		// Two days early covers the time zone; the month is checked on each charge.
		const gte = Math.floor((Date.parse(`${month}-01T00:00:00Z`) - 2 * DAY_MS) / 1000);
		let amount = 0;
		let read = 0;
		for await (const charge of getStripe().charges.list({ created: { gte }, limit: 100 })) {
			if (++read > MAX_CHARGES) return null;
			if (!charge.paid || charge.currency !== CZECH_CROWNS || toDay(new Date(charge.created * 1000)).slice(0, 7) !== month) continue;
			amount += charge.amount_captured - charge.amount_refunded;
		}
		return { month, amount: amount / 100 };
	} catch (error) {
		console.error("[overview] Could not read Stripe's charges:", error.type ?? error.name);
		return null;
	}
}

export async function getOverview(now = new Date()) {
	const since = new Date(now.getTime() - (DAYS + 1) * DAY_MS);
	const totals = await getAccountTotals({ now });
	const [signups, logins, sent, monthly, income, newsletters, waitlist] = await Promise.all([
		countCreated(AUTH_MODELS.user, since),
		countCreated(AUTH_MODELS.session, since),
		countSent(since),
		getMonthlyPlans(),
		getIncome(now),
		Newsletter.countDocuments().setOptions({ crossAccount: true }),
		WaitlistSignup.countDocuments(),
	]);
	// By calendar day, from noon, so a change of the clocks never repeats or skips one.
	const noon = Date.parse(`${toDay(now)}T12:00:00Z`);
	const days = Array.from({ length: DAYS }, (_, index) => {
		const day = toDay(new Date(noon - (DAYS - 1 - index) * DAY_MS));
		return { day, signups: signups.get(day) ?? 0, logins: logins.get(day) ?? 0, sent: sent.get(day) ?? 0 };
	});
	return { updatedAt: now.toISOString(), users: totals.accounts, paying: totals.paying, mrr: Math.round(monthly), newsletters, waitlist, income, days };
}

export async function addOverviewTool(server, { user, connection }) {
	// The session's own user, read again: the token's says nothing about a verified address.
	const isAllowed = async () => Boolean(connection) && isAdmin(await findUser(user?.id));
	if (!(await isAllowed())) return;
	server.registerTool(
		"get_service_overview",
		{
			title: "Service overview",
			description: "For this server's admins: how many accounts, sign-ins and emails the whole service had each day, and what its plans bring. Totals only.",
			inputSchema: z.object({}),
			annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
		},
		async () => {
			try {
				return { content: [{ type: "text", text: JSON.stringify(await getOverview()) }] };
			} catch (error) {
				console.error("[overview]", error.message);
				return { isError: true, content: [{ type: "text", text: "Could not read the overview" }] };
			}
		}
	);
}

import mongoose from "mongoose";

// Someone who asked to hear when sign-up opens (lib/marketing/waitlist.js). consent: the wording they agreed to.
const waitlistSignupSchema = new mongoose.Schema(
	{
		email: { type: String, required: true, unique: true },
		consent: { type: String, required: true },
		lastSentAt: { type: Date },
		sentCount: { type: Number, default: 0 },
	},
	{ timestamps: true }
);

export default mongoose.models.WaitlistSignup || mongoose.model("WaitlistSignup", waitlistSignupSchema);

import mongoose from "mongoose";

const KEPT_DAYS = 365;

// Which account an inbox used its free emails on (lib/free-email-claims.js): the owner's address as a keyed hash, so
// deleting the account or signing up with another alias of the same inbox doesn't bring them back.
const freeEmailClaimSchema = new mongoose.Schema({
	inboxHash: { type: String, required: true, unique: true },
	accountId: { type: mongoose.Schema.Types.ObjectId, required: true },
	claimedAt: { type: Date, required: true, default: Date.now, expires: KEPT_DAYS * 24 * 60 * 60 },
});

export default mongoose.models.FreeEmailClaim || mongoose.model("FreeEmailClaim", freeEmailClaimSchema);

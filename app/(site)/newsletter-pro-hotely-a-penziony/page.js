import PageTrade, { getTradeMetadata } from "@/components/marketing/PageTrade";
import { TRADES } from "@/lib/marketing/trades";

export const metadata = getTradeMetadata(TRADES.hotels);

export default function PageHotels() {
	return <PageTrade trade={TRADES.hotels} />;
}

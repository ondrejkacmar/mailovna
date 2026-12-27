import PageTrade, { getTradeMetadata } from "@/components/marketing/PageTrade";
import { TRADES } from "@/lib/marketing/trades";

export const metadata = getTradeMetadata(TRADES.restaurants);

export default function PageRestaurants() {
	return <PageTrade trade={TRADES.restaurants} />;
}

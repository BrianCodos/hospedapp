import { MarketingHome } from "@/features/marketing/home-page";
import { listProperties } from "@/lib/server/catalog";
export const dynamic = "force-dynamic";
export default async function Home() {
  return <MarketingHome stays={await listProperties()} />;
}

import guide from "./guide";
import EnginePage, {
  engineMetadata,
} from "@/components/Calculators/EnginePage";

export const metadata = engineMetadata("credit-card-payoff");

const Page = () => <EnginePage id="credit-card-payoff" guide={guide} />;

export default Page;

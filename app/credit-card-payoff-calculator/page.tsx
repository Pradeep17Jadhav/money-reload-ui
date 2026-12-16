import EnginePage, {
  engineMetadata,
} from "@/components/Calculators/EnginePage";

export const metadata = engineMetadata("credit-card-payoff");

const Page = () => <EnginePage id="credit-card-payoff" />;

export default Page;

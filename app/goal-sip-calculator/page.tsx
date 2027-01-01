import guide from "./guide";
import EnginePage, {
  engineMetadata,
} from "@/components/Calculators/EnginePage";

export const metadata = engineMetadata("goal-sip");

const Page = () => <EnginePage id="goal-sip" guide={guide} />;

export default Page;

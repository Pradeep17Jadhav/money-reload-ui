import guide from "./guide";
import EnginePage, {
  engineMetadata,
} from "@/components/Calculators/EnginePage";

export const metadata = engineMetadata("nps");

const Page = () => <EnginePage id="nps" guide={guide} />;

export default Page;

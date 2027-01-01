import guide from "./guide";
import EnginePage, {
  engineMetadata,
} from "@/components/Calculators/EnginePage";

export const metadata = engineMetadata("cagr");

const Page = () => <EnginePage id="cagr" guide={guide} />;

export default Page;

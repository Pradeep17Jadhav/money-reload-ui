import guide from "./guide";
import EnginePage, {
  engineMetadata,
} from "@/components/Calculators/EnginePage";

export const metadata = engineMetadata("ppf");

const Page = () => <EnginePage id="ppf" guide={guide} />;

export default Page;

import guide from "./guide";
import EnginePage, {
  engineMetadata,
} from "@/components/Calculators/EnginePage";

export const metadata = engineMetadata("compound-interest");

const Page = () => <EnginePage id="compound-interest" guide={guide} />;

export default Page;

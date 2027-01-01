import guide from "./guide";
import EnginePage, {
  engineMetadata,
} from "@/components/Calculators/EnginePage";

export const metadata = engineMetadata("swp");

const Page = () => <EnginePage id="swp" guide={guide} />;

export default Page;

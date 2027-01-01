import guide from "./guide";
import EnginePage, {
  engineMetadata,
} from "@/components/Calculators/EnginePage";

export const metadata = engineMetadata("gratuity");

const Page = () => <EnginePage id="gratuity" guide={guide} />;

export default Page;

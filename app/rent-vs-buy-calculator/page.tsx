import guide from "./guide";
import EnginePage, {
  engineMetadata,
} from "@/components/Calculators/EnginePage";

export const metadata = engineMetadata("rent-vs-buy");

const Page = () => <EnginePage id="rent-vs-buy" guide={guide} />;

export default Page;

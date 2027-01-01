import guide from "./guide";
import EnginePage, {
  engineMetadata,
} from "@/components/Calculators/EnginePage";

export const metadata = engineMetadata("prepay-vs-invest");

const Page = () => <EnginePage id="prepay-vs-invest" guide={guide} />;

export default Page;

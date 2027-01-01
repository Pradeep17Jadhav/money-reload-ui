import guide from "./guide";
import EnginePage, {
  engineMetadata,
} from "@/components/Calculators/EnginePage";

export const metadata = engineMetadata("retirement");

const Page = () => <EnginePage id="retirement" guide={guide} />;

export default Page;

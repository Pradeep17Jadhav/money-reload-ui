import guide from "./guide";
import EnginePage, {
  engineMetadata,
} from "@/components/Calculators/EnginePage";

export const metadata = engineMetadata("ssy");

const Page = () => <EnginePage id="ssy" guide={guide} />;

export default Page;

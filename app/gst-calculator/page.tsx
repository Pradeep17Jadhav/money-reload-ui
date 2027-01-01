import guide from "./guide";
import EnginePage, {
  engineMetadata,
} from "@/components/Calculators/EnginePage";

export const metadata = engineMetadata("gst");

const Page = () => <EnginePage id="gst" guide={guide} />;

export default Page;

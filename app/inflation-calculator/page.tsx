import guide from "./guide";
import EnginePage, {
  engineMetadata,
} from "@/components/Calculators/EnginePage";

export const metadata = engineMetadata("inflation");

const Page = () => <EnginePage id="inflation" guide={guide} />;

export default Page;

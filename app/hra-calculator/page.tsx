import guide from "./guide";
import EnginePage, {
  engineMetadata,
} from "@/components/Calculators/EnginePage";

export const metadata = engineMetadata("hra");

const Page = () => <EnginePage id="hra" guide={guide} />;

export default Page;

import EnginePage, {
  engineMetadata,
} from "@/components/Calculators/EnginePage";

export const metadata = engineMetadata("ppf");

const Page = () => <EnginePage id="ppf" />;

export default Page;

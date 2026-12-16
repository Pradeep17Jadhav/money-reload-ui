import EnginePage, {
  engineMetadata,
} from "@/components/Calculators/EnginePage";

export const metadata = engineMetadata("loan-eligibility");

const Page = () => <EnginePage id="loan-eligibility" />;

export default Page;

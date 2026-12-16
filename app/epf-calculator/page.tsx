import EnginePage, {
  engineMetadata,
} from "@/components/Calculators/EnginePage";

export const metadata = engineMetadata("epf");

const Page = () => <EnginePage id="epf" />;

export default Page;

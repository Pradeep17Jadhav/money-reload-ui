import EnginePage, {
  engineMetadata,
} from "@/components/Calculators/EnginePage";

export const metadata = engineMetadata("swp");

const Page = () => <EnginePage id="swp" />;

export default Page;

import EnginePage, {
  engineMetadata,
} from "@/components/Calculators/EnginePage";

export const metadata = engineMetadata("retirement");

const Page = () => <EnginePage id="retirement" />;

export default Page;

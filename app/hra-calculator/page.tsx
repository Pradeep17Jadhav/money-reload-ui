import EnginePage, {
  engineMetadata,
} from "@/components/Calculators/EnginePage";

export const metadata = engineMetadata("hra");

const Page = () => <EnginePage id="hra" />;

export default Page;

import EnginePage, {
  engineMetadata,
} from "@/components/Calculators/EnginePage";

export const metadata = engineMetadata("rent-vs-buy");

const Page = () => <EnginePage id="rent-vs-buy" />;

export default Page;

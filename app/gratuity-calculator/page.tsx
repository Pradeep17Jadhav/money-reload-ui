import QuickCalculatorPage, {
  quickCalculatorMetadata,
} from "@/components/Calculator/QuickCalculatorPage/QuickCalculatorPage";

export const metadata = quickCalculatorMetadata("gratuity");

const Page = () => <QuickCalculatorPage id="gratuity" />;

export default Page;

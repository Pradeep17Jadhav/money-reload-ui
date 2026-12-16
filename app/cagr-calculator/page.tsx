import QuickCalculatorPage, {
  quickCalculatorMetadata,
} from "@/components/Calculator/QuickCalculatorPage/QuickCalculatorPage";

export const metadata = quickCalculatorMetadata("cagr");

const Page = () => <QuickCalculatorPage id="cagr" />;

export default Page;

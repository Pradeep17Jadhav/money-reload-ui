import QuickCalculatorPage, {
  quickCalculatorMetadata,
} from "@/components/Calculator/QuickCalculatorPage/QuickCalculatorPage";

export const metadata = quickCalculatorMetadata("compound-interest");

const Page = () => <QuickCalculatorPage id="compound-interest" />;

export default Page;

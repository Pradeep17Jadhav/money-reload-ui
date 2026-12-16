import QuickCalculatorPage, {
  quickCalculatorMetadata,
} from "@/components/Calculator/QuickCalculatorPage/QuickCalculatorPage";

export const metadata = quickCalculatorMetadata("simple-interest");

const Page = () => <QuickCalculatorPage id="simple-interest" />;

export default Page;

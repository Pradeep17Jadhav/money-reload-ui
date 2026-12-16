import QuickCalculatorPage, {
  quickCalculatorMetadata,
} from "@/components/Calculator/QuickCalculatorPage/QuickCalculatorPage";

export const metadata = quickCalculatorMetadata("retirement");

const Page = () => <QuickCalculatorPage id="retirement" />;

export default Page;

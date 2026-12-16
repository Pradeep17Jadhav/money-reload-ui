import QuickCalculatorPage, {
  quickCalculatorMetadata,
} from "@/components/Calculator/QuickCalculatorPage/QuickCalculatorPage";

export const metadata = quickCalculatorMetadata("inflation");

const Page = () => <QuickCalculatorPage id="inflation" />;

export default Page;

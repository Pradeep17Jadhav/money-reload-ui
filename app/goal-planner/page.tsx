import QuickCalculatorPage, {
  quickCalculatorMetadata,
} from "@/components/Calculator/QuickCalculatorPage/QuickCalculatorPage";

export const metadata = quickCalculatorMetadata("goal");

const Page = () => <QuickCalculatorPage id="goal" />;

export default Page;

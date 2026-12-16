import QuickCalculatorPage, {
  quickCalculatorMetadata,
} from "@/components/Calculator/QuickCalculatorPage/QuickCalculatorPage";

export const metadata = quickCalculatorMetadata("gst");

const Page = () => <QuickCalculatorPage id="gst" />;

export default Page;

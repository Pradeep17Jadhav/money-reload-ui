import EnginePage, {
  engineMetadata,
} from "@/components/Calculators/EnginePage";

export const metadata = engineMetadata("gst");

const Page = () => <EnginePage id="gst" />;

export default Page;

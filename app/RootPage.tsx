import HomePage from "@/components/Home/HomePage";
import SignedInRedirect from "@/components/SignedInRedirect/SignedInRedirect";

const RootPage = () => (
  <SignedInRedirect>
    <HomePage />
  </SignedInRedirect>
);

export default RootPage;

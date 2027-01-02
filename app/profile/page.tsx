import ProfilePage from "./ProfilePage";

const title = "Profile - MoneyReload";
const description = "Review your MoneyReload account details.";

export const metadata = {
  title,
  description,
  robots: {
    index: false,
    follow: false,
  },
  openGraph: {
    description,
  },
};

export default ProfilePage;
"use client";

import { useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import { Avatar } from "@/components/Elements";
import ProfileMenu from "@/components/ProfileMenu/ProfileMenu";
import { useAuth } from "@/contexts/authContext";
import { PATHS } from "@/constants/path";
import { getInitials } from "@/helpers/initials";

import styles from "./AuthMenu.module.css";

type Props = {
  /**
   * `bar` renders inline in the toolbar; `sheet` renders the account block at the
   * bottom of the mobile menu. One component so the two surfaces cannot drift apart.
   */
  variant: "bar" | "sheet";
  /** Closes the mobile menu after an action is chosen. */
  onNavigate?: () => void;
};

const AuthMenu = ({ variant, onNavigate }: Props) => {
  const { isSignedIn, status, user, signOut } = useAuth();
  const router = useRouter();

  const handleSignOut = useCallback(() => {
    onNavigate?.();
    void signOut();
    router.push(PATHS.HOME_PAGE);
  }, [onNavigate, router, signOut]);

  // Nothing is asserted about the session until it has been verified.
  if (status === "initialising") {
    return null;
  }

  if (variant === "sheet") {
    if (!isSignedIn || !user) {
      // Registration lives behind the sign-in page, so one action is enough here.
      return (
        <Link
          className={styles.sheetSignIn}
          href={PATHS.LOGIN}
          onClick={onNavigate}
        >
          Sign in
        </Link>
      );
    }

    const displayName = `${user.firstName} ${user.lastName}`.trim();

    return (
      <div className={styles.sheetAccount}>
        <Link
          className={styles.sheetIdentity}
          href={PATHS.PROFILE}
          onClick={onNavigate}
        >
          <Avatar className={styles.sheetAvatar}>
            {getInitials(user.firstName, user.lastName)}
          </Avatar>
          <span className={styles.sheetNames}>
            <span className={styles.sheetName}>{displayName}</span>
            <span className={styles.sheetUsername}>@{user.username}</span>
          </span>
        </Link>
        <button
          type="button"
          className={styles.sheetSignOut}
          onClick={handleSignOut}
        >
          <LogoutRoundedIcon fontSize="small" />
          Sign out
        </button>
      </div>
    );
  }

  if (!isSignedIn || !user) {
    return (
      <div className={styles.authControls}>
        <Link className={styles.barButton} href={PATHS.LOGIN}>
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <div className={styles.authControls}>
      <ProfileMenu user={user} onSignOut={handleSignOut} />
    </div>
  );
};

export default AuthMenu;

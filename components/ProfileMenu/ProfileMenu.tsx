"use client";

import { Tooltip } from "uireload";
import { useCallback, useState } from "react";
import AccountCircleOutlinedIcon from "uireload/icons/AccountCircleOutlined";
import LogoutIcon from "uireload/icons/Logout";
import PersonOutlinedIcon from "uireload/icons/PersonOutlined";
import { useRouter } from "next/navigation";
import { Avatar, IconButton, Popover } from "@/components/Elements";
import { PATHS } from "@/constants/path";
import { getInitials } from "@/helpers/initials";

import styles from "./ProfileMenu.module.css";
import type { ProfileMenuProps } from "./ProfileMenu.types";

/**
 * The account, behind one icon. The popover holds the identity and the only
 * sign-out affordance, so the toolbar itself carries nothing but the trigger.
 */
const ProfileMenu = ({ user, onSignOut }: ProfileMenuProps) => {
  const router = useRouter();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  const isOpen = Boolean(anchorEl);
  const initials = getInitials(user.firstName, user.lastName);
  const displayName = `${user.firstName} ${user.lastName}`.trim();

  const handleOpen = useCallback(
    (event: React.MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget),
    []
  );

  const handleClose = useCallback(() => setAnchorEl(null), []);

  const handleProfile = useCallback(() => {
    setAnchorEl(null);
    router.push(PATHS.PROFILE);
  }, [router]);

  const handleSignOut = useCallback(() => {
    setAnchorEl(null);
    onSignOut();
  }, [onSignOut]);

  return (
    <>
      <Tooltip label="Account">
        <IconButton
          className={styles.trigger}
          aria-label="Account"
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          onClick={handleOpen}
        >
          <AccountCircleOutlinedIcon size="1.5rem" />
        </IconButton>
      </Tooltip>

      <Popover
        open={isOpen}
        anchorEl={anchorEl}
        onClose={handleClose}
        label="Account"
        className={styles.paper}
      >
        <div className={styles.card}>
          <Avatar className={styles.avatar} size={56}>
            {initials}
          </Avatar>

          <div className={styles.name}>{displayName}</div>
          <div className={styles.username}>@{user.username}</div>
          <div className={styles.email}>{user.email}</div>

          <button
            type="button"
            className={styles.menuButton}
            onClick={handleProfile}
            data-testid="profile-menu-profile"
          >
            <PersonOutlinedIcon size="1.25rem" />
            Profile
          </button>

          <button
            type="button"
            className={styles.menuButton}
            onClick={handleSignOut}
            data-testid="profile-menu-sign-out"
          >
            <LogoutIcon size="1.25rem" />
            Sign out
          </button>
        </div>
      </Popover>
    </>
  );
};

export default ProfileMenu;
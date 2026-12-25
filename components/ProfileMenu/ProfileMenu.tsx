"use client";

import { useState } from "react";
import Link from "next/link";
import { UserMenu } from "uireload";
import PersonOutlinedIcon from "uireload/icons/PersonOutlined";
import { PATHS } from "@/constants/path";
import { getInitials } from "@/helpers/initials";
import { useBackToClose } from "@/hooks/Common/useBackToClose";

import styles from "./ProfileMenu.module.css";
import type { ProfileMenuProps } from "./ProfileMenu.types";

/**
 * The account, behind the person's initials. The panel says who is signed in and holds the
 * only sign-out affordance, so the toolbar itself carries nothing but the trigger.
 */
const ProfileMenu = ({ user, onSignOut }: ProfileMenuProps) => {
  const [isOpen, setIsOpen] = useState(false);
  useBackToClose(isOpen, () => setIsOpen(false));

  return (
    <UserMenu
      classNames={{ avatar: styles.avatar, header: styles.header }}
      data-testid="profile-menu"
      items={[
        {
          id: "profile",
          label: "Profile",
          href: PATHS.PROFILE,
          icon: <PersonOutlinedIcon />,
        },
      ]}
      linkComponent={Link}
      onOpenChange={setIsOpen}
      onSignOut={onSignOut}
      open={isOpen}
      signOutLabel="Sign out"
      user={{
        name: `${user.firstName} ${user.lastName}`.trim(),
        detail: (
          <>
            @{user.username}
            <br />
            {user.email}
          </>
        ),
        initials: getInitials(user.firstName, user.lastName),
      }}
    />
  );
};

export default ProfileMenu;

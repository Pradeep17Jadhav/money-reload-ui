"use client";

import { useCallback, useState } from "react";
import { ActionButton, Avatar, SectionHeader } from "@/components/Elements";
import CurrencySelector from "@/components/CurrencySelector/CurrencySelector";
import ChangePasswordDialog from "@/components/Profile/ChangePasswordDialog/ChangePasswordDialog";
import EditProfileDialog from "@/components/Profile/EditProfileDialog/EditProfileDialog";
import SecurityPanel from "@/components/Profile/SecurityPanel/SecurityPanel";
import TelegramPanel from "@/components/Profile/TelegramPanel/TelegramPanel";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import SessionPending from "@/components/SessionPending/SessionPending";
import ThemeToggle from "@/components/ThemeToggle/ThemeToggle";
import { WorkspacePage } from "@/components/Workspace";
import { useAuth } from "@/contexts/authContext";
import { getCountryName } from "@/helpers/countries";
import { formatTimestamp, humaniseEnumValue } from "@/helpers/dates";
import { getInitials } from "@/helpers/initials";

import styles from "./Profile.module.css";

/** The account: who is signed in, how the app looks, and where alerts go. */
const ProfilePage = () => {
  const { user, status, refreshUser } = useAuth();

  const initials = getInitials(user?.firstName ?? "", user?.lastName ?? "");
  const memberSince = formatTimestamp(user?.createdAt);

  const [openDialog, setOpenDialog] = useState<"edit" | "password" | null>(
    null,
  );
  const closeDialog = useCallback(() => setOpenDialog(null), []);
  const openEdit = useCallback(() => setOpenDialog("edit"), []);
  const openPassword = useCallback(() => setOpenDialog("password"), []);

  return (
    <RequireAuth>
      {status === "initialising" || !user ? (
        <SessionPending label="Loading your profile" />
      ) : (
        <WorkspacePage
          title="Profile"
          subtitle="Your account, and how MoneyReload looks and reaches you."
          className={styles.container}
        >
          <section className={styles.section}>
            <SectionHeader size="sm" title="Account" />
            <div className={styles.identity} data-testid="profile-identity">
              <div className={styles.identityMain}>
                <Avatar
                  className={styles.avatar}
                  size={64}
                  style={{ fontSize: 24 }}
                >
                  {initials}
                </Avatar>
                <div className={styles.identityText}>
                  <div className={styles.identityName}>
                    {user.firstName} {user.lastName}
                  </div>
                  <div className={styles.identityMeta}>
                    {user.email} · @{user.username}
                  </div>
                  <div className={styles.identityMeta}>
                    {getCountryName(user.country) || user.country} ·{" "}
                    {humaniseEnumValue(user.gender)}
                  </div>
                  <div className={styles.identityMeta}>
                    Member since {memberSince}
                  </div>
                </div>
              </div>

              <div className={styles.identityActions}>
                <ActionButton
                  variant="outline"
                  onClick={openEdit}
                  data-testid="profile-edit"
                >
                  Edit profile
                </ActionButton>
                <ActionButton
                  variant="outline"
                  onClick={openPassword}
                  data-testid="profile-change-password"
                >
                  Change password
                </ActionButton>
              </div>
            </div>
          </section>

          <SecurityPanel />

          <TelegramPanel />

          <section className={styles.section}>
            <SectionHeader size="sm" title="Appearance" />
            <ThemeToggle appearance="segmented" />
          </section>

          <section className={styles.section}>
            <SectionHeader size="sm" title="Currency" />
            <div data-testid="profile-currency">
              <CurrencySelector />
            </div>
            <p className={styles.sectionSubtitle}>
              Used by the calculators. Your own records stay in rupees.
            </p>
          </section>

          <EditProfileDialog
            open={openDialog === "edit"}
            user={user}
            onClose={closeDialog}
            onSaved={refreshUser}
          />
          <ChangePasswordDialog
            open={openDialog === "password"}
            onClose={closeDialog}
          />
        </WorkspacePage>
      )}
    </RequireAuth>
  );
};

export default ProfilePage;

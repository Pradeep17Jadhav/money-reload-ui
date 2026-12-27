"use client";

import Link from "next/link";
import { EmptyState } from "uireload";
import { ActionButton } from "@/components/Elements";
import SearchTrigger from "@/components/CommandPalette/SearchTrigger";
import { PATHS } from "@/constants/path";
import { useAuth } from "@/contexts/authContext";

import styles from "./NotFound.module.css";

/** What every address that leads nowhere shows, inside the frame the visitor already has. */
const NotFoundView = () => {
  const { status } = useAuth();
  const signedIn = status === "authenticated";

  return (
    <main className={styles.page}>
      <EmptyState
        size="lg"
        titleAs="h1"
        media={
          <p className={styles.code} aria-label="Error 404">
            404
          </p>
        }
        title="This page could not be found"
        description="The link may be old, or the address has a typing mistake. Search for what you need, or start again from here."
        classNames={{ title: styles.title, actions: styles.actions }}
        actions={
          <>
            <ActionButton
              as={Link}
              href={signedIn ? PATHS.OVERVIEW : PATHS.HOME_PAGE}
              variant="solid"
              size="lg"
            >
              {signedIn ? "Go to your dashboard" : "Go to the home page"}
            </ActionButton>
            <ActionButton
              as={Link}
              href="/calculators"
              variant="outline"
              size="lg"
            >
              Browse calculators
            </ActionButton>
          </>
        }
      >
        <SearchTrigger className={styles.search} />
      </EmptyState>
    </main>
  );
};

export default NotFoundView;

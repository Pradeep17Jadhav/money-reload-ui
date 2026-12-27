"use client";

import Link from "next/link";
import ArrowRightIcon from "uireload/icons/ArrowRight";
import { ActionButton } from "@/components/Elements";
import { useAuth } from "@/contexts/authContext";
import { PATHS } from "@/constants/path";

import styles from "./Home.module.css";

/** The hero's two actions; the second one knows whether the visitor is signed in. */
const HeroActions = () => {
  const { status } = useAuth();
  const signedIn = status === "authenticated";

  return (
    <div className={styles.heroActions}>
      <ActionButton
        as={Link}
        href="/calculators"
        variant="solid"
        size="lg"
        endIcon={<ArrowRightIcon size="1.5rem" />}
      >
        Explore calculators
      </ActionButton>
      <ActionButton
        as={Link}
        href={signedIn ? PATHS.OVERVIEW : PATHS.LOGIN}
        variant="outline"
        size="lg"
      >
        {signedIn ? "Open your dashboard" : "Sign in to your workspace"}
      </ActionButton>
    </div>
  );
};

export default HeroActions;

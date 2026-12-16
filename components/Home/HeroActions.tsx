"use client";

import Link from "next/link";
import Button from "@mui/material/Button";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import { useAuth } from "@/contexts/authContext";
import { PATHS } from "@/constants/path";

import styles from "./Home.module.css";

/** The hero's two actions; the second one knows whether the visitor is signed in. */
const HeroActions = () => {
  const { status } = useAuth();
  const signedIn = status === "authenticated";

  return (
    <div className={styles.heroActions}>
      <Button
        component={Link}
        href="/calculators"
        variant="contained"
        size="large"
        endIcon={<ArrowForwardRoundedIcon />}
      >
        Explore calculators
      </Button>
      <Button
        component={Link}
        href={signedIn ? PATHS.PROFILE : PATHS.LOGIN}
        variant="outlined"
        size="large"
      >
        {signedIn ? "Open your dashboard" : "Sign in to your workspace"}
      </Button>
    </div>
  );
};

export default HeroActions;

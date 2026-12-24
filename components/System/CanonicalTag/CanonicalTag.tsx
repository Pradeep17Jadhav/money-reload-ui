"use client";

import { usePathname } from "next/navigation";
import { SITE_URL } from "@/constants/site";

const CanonicalTag = () => {
  const pathname = usePathname();
  const baseUrl = process.env.PROD_URL || SITE_URL;
  const canonicalUrl = `${baseUrl}${pathname === "/" ? "" : pathname}`;

  return <link rel="canonical" href={canonicalUrl} />;
};

export default CanonicalTag;

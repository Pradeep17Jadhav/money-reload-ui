"use client";

// uireload does not mark its components as client code, so the ones used unchanged pass through
// a file that does. Server-rendered pages can then import them like any other element.
export {
  Avatar,
  CallToAction,
  CheckList,
  Collapse,
  Divider,
  FeatureList,
  Pagination,
  SectionHeader,
  StatGroup,
  StepCards,
} from "uireload";

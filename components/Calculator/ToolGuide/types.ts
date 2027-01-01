/** A tool's guide. Each tool keeps its own copy beside its page (for example `app/sip-calculator/guide.ts`). */
export type ToolGuideContent = {
  /** Visible breadcrumb name and structured-data name of the tool. */
  name: string;
  /** The tool's address, without the trailing slash. */
  path: string;
  /** The "How to ..." heading, in the words people search for. */
  howToHeading: string;
  /** 3 to 4 steps. */
  steps: string[];
  /** Formats and limits of the tool, one line each. */
  limits: string[];
  /** 6 to 8 questions with answers. The first one is open when the page loads. */
  faqs: { question: string; answer: string }[];
  /** 3 to 4 other tools, by address and label. */
  related: { path: string; label: string }[];
};

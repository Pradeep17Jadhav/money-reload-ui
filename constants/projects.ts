import { SITE_URL } from "./site";

export type Project = {
  id: string;
  name: string;
  url: string;
  /** One line, in the words of the project's own site metadata. */
  description: string;
  /** Whether it is listed under "More from Pradeep" in the full footer. */
  showInFooter: boolean;
};

/**
 * The one list of Pradeep's projects. Every project name and link on the site is read from here,
 * so an edit here updates them all. Keep two to four of them in the footer: the ones that suit
 * people who plan their money. This site and UIReload (which has its own line) stay out of it.
 */
export const PROJECTS = {
  uireload: {
    id: "uireload",
    name: "UIReload",
    url: "https://uireload.pradeepjadhav.com",
    description:
      "React component library with 128 accessible components, charts and 786 icons.",
    showInFooter: false,
  },
  filesreload: {
    id: "filesreload",
    name: "FilesReload",
    url: "https://filesreload.pradeepjadhav.com",
    description:
      "Free PDF, image, audio, video and developer tools: merge, compress, convert, trim and more.",
    showInFooter: true,
  },
  moneyreload: {
    id: "moneyreload",
    name: "MoneyReload",
    url: SITE_URL,
    description:
      "Free calculators for SIP, loan EMI, mortgage, FD, RD, income tax and more.",
    showInFooter: false,
  },
  tradingreload: {
    id: "tradingreload",
    name: "TradingReload",
    url: "https://tradingreload.pradeepjadhav.com",
    description:
      "Trading journal and workspace for MetaTrader 5 (MT5): live charts, paper trading, bar replay, risk limits and trade analytics in your browser.",
    showInFooter: true,
  },
  tradingreloadChart: {
    id: "tradingreloadChart",
    name: "TradingReload Chart",
    url: "https://tradingreload.pradeepjadhav.com/chart",
    description:
      "Canvas-based React candlestick chart for trading apps: live prices, draggable SL/TP, drawing tools, indicators and multi-chart sync.",
    showInFooter: false,
  },
  authreload: {
    id: "authreload",
    name: "AuthReload",
    url: "https://authreload.pradeepjadhav.com",
    description:
      "Add passkeys, two-factor codes (TOTP) and recovery codes to your Node.js app with one TypeScript library.",
    showInFooter: false,
  },
  gloomp: {
    id: "gloomp",
    name: "Gloomp",
    url: "https://gloomp.pradeepjadhav.com",
    description:
      "Free Chrome extension to draw, highlight, and add notes on any website.",
    showInFooter: true,
  },
} satisfies Record<string, Project>;

export const FOOTER_PROJECTS: Project[] = Object.values(PROJECTS).filter(
  (project) => project.showInFooter,
);

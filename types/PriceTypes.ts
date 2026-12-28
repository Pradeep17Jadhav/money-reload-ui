/** How old a set of stored market prices is, and whether the server allows a refresh now. */
export type PriceStatus = {
  /** The oldest fetch among the prices shown; `null` when none has ever been fetched. */
  fetchedAt: string | null;
  refresh: {
    allowed: boolean;
    /** When a refresh becomes allowed, while it is not. */
    nextAllowedAt: string | null;
  };
};

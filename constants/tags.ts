import { TAG_CATALOG, TAG_IDS, TAG_SUBTAGS, OTHER_SUBTAG_ID } from "@/types/contracts/tagCatalog.generated";
import type { TagId, SubtagId } from "@/types/contracts/tagCatalog.generated";

export type TagEntry = (typeof TAG_CATALOG)[number];
export type SubtagEntry = TagEntry["subtags"][number];

export const findTag = (id: TagId | null | undefined): TagEntry | undefined =>
  TAG_CATALOG.find((tag) => tag.id === id);

export const findSubtag = (
  tagId: TagId | null | undefined,
  subtagId: SubtagId | null | undefined
): SubtagEntry | undefined => {
  const tag = findTag(tagId ?? undefined);
  return tag?.subtags.find((subtag) => subtag.id === subtagId);
};

export { TAG_CATALOG, TAG_IDS, TAG_SUBTAGS, OTHER_SUBTAG_ID };
export type { TagId, SubtagId };

export type TagRef = { tagId: TagId | null; subtagId: SubtagId | null };

/** A tag and subtag as the one value a form or a list option holds: "bills:rent". */
export const tagKey = (tagId: string | null | undefined, subtagId?: string | null): string =>
  tagId ? (subtagId ? `${tagId}:${subtagId}` : tagId) : "";

export const parseTagKey = (key: string): TagRef => {
  const [tagId, subtagId] = key.split(":");

  return { tagId: (tagId || null) as TagId | null, subtagId: (subtagId || null) as SubtagId | null };
};

/** "Bills · Rent", or just "Bills" where no subtag was chosen. */
export const tagLabel = (tagId: string | null | undefined, subtagId?: string | null): string | null => {
  const tag = findTag(tagId as TagId | null | undefined);
  if (!tag) return null;
  const subtag = findSubtag(tag.id, subtagId as SubtagId | null | undefined);

  return subtag ? `${tag.label} · ${subtag.label}` : tag.label;
};

export const TAG_OPTIONS = TAG_CATALOG.map((tag) => ({
  value: tag.id as string,
  label: tag.label as string,
}));

/** The kinds of income, for filtering incomes. */
export const INCOME_SUBTAG_OPTIONS = (findTag("income")?.subtags ?? []).map((subtag) => ({
  value: subtag.id as string,
  label: subtag.label as string,
}));

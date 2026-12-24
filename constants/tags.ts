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

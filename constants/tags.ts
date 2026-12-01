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

export const tagLabel = (id: TagId | null | undefined): string =>
  findTag(id ?? undefined)?.label ?? "Other";

export const subtagLabel = (
  tagId: TagId | null | undefined,
  subtagId: SubtagId | null | undefined
): string => findSubtag(tagId, subtagId)?.label ?? "Other";

export const subtagIdsFor = (tagId: TagId | null | undefined): readonly SubtagId[] =>
  (tagId ? TAG_SUBTAGS[tagId as keyof typeof TAG_SUBTAGS] : []) as readonly SubtagId[];

export const searchTagCatalog = (query: string): { tag: TagEntry; subtag: SubtagEntry }[] => {
  const term = query.trim().toLowerCase();
  if (term === "") return [];
  const results: { tag: TagEntry; subtag: SubtagEntry }[] = [];
  for (const tag of TAG_CATALOG) {
    for (const subtag of tag.subtags) {
      if (
        tag.label.toLowerCase().includes(term) ||
        subtag.label.toLowerCase().includes(term) ||
        subtag.id.toLowerCase().includes(term)
      ) {
        results.push({ tag, subtag });
      }
    }
  }
  return results;
};

export { TAG_CATALOG, TAG_IDS, TAG_SUBTAGS, OTHER_SUBTAG_ID };
export type { TagId, SubtagId };

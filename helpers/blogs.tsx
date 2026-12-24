import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { Blogs } from "@/types/BlogTypes";
import {
  TableBody,
  TableHead,
  TableRow,
} from "@/components/Elements/Table/Table";
import BlogTable, { BlogTableCell } from "@/components/Blog/BlogTable/BlogTable";
import ArticleAd from "@/components/Ads/ArticleAd/ArticleAd";

const BLOGS_DIR = path.join(process.cwd(), "content/blogs");

export type BlogMetadata = {
  title: string;
  description: string;
  date: string;
  keywords?: string[];
  slug: string;
  image: string;
  author: string;
  readTime: number;
};

export const getAllBlogs = (): BlogMetadata[] => {
  const files = fs.readdirSync(BLOGS_DIR);
  return files
    .map((filename) => {
      const filePath = path.join(BLOGS_DIR, filename);
      const fileContents = fs.readFileSync(filePath, "utf-8");
      const { data, content } = matter(fileContents);
      const wordCount = getWordCount(content);
      const readTime = estimateReadingTime(wordCount);

      return {
        title: data.title ?? "Untitled",
        author: data.author ?? "Pradeep Jadhav",
        description: data.description ?? "",
        date: data.date ?? "",
        keywords: data.keywords ?? [],
        slug: data.slug || filename.replace(".mdx", ""),
        image: data.image ?? "/thumbnail.webp",
        readTime: readTime ?? 1,
      };
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

export const getRecentBlogs = (
  currentSlug: string,
  count: number = 5,
  random: boolean = false
): Blogs => {
  let blogs = getAllBlogs().filter((blog) => blog.slug !== currentSlug);
  if (random) {
    blogs = blogs.sort(() => Math.random() - 0.5);
  }
  return blogs.slice(0, count);
};

export function getBlogBySlug(slug: string) {
  const filePath = path.join(BLOGS_DIR, `${slug}.mdx`);
  if (!fs.existsSync(filePath)) return null;

  const fileContents = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(fileContents);
  const wordCount = getWordCount(content);
  const readTime = estimateReadingTime(wordCount);

  const metadata: BlogMetadata = {
    title: data.title ?? "Untitled",
    author: data.author ?? "Pradeep Jadhav",
    description: data.description ?? "",
    date: data.date ?? "",
    keywords: data.keywords ?? [],
    image: data.image ?? "/thumbnail.webp",
    slug: data.slug || slug.replace(".mdx", ""),
    readTime: readTime ?? 1,
  };
  return { metadata, content };
}

export const estimateReadingTime = (wordCount: number): number =>
  Math.ceil(wordCount / 200);

export const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

export const getWordCount = (text: string) =>
  text.split(/\s+/).filter((word) => word.length > 0).length;

/** What the blog files may use without importing it. */
export const getMdxTableComponents = () => ({
  Table: BlogTable,
  TableHead,
  TableBody,
  TableRow,
  TableCell: BlogTableCell,
  Ad: ArticleAd,
});

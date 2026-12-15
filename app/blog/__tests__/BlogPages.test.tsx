import { screen } from "@testing-library/react";
import { getAllBlogs, getBlogBySlug } from "@/helpers/blogs";
import { notFound } from "next/navigation";
import { renderPageWithProviders } from "@/tests/utils/renderPageWithProviders";
import BlogListPage from "@/app/blog/page";
import BlogSlugPage, { generateStaticParams } from "@/app/blog/[blogUrl]/page";

/*
 * The mock data lives inside the factory: a `jest.mock` factory is evaluated before
 * the module body, so referencing an imported/out-of-scope fixture here is a TDZ error.
 */
jest.mock("@/helpers/blogs", () => {
  const metadata = {
    title: "Sample blog title",
    description: "A sample description",
    keywords: ["sample"],
    date: "2026-01-01",
    author: "Pradeep",
    readTime: 4,
  };
  const blog = {
    slug: "sample-blog",
    // getAllBlogs flattens metadata; getBlogBySlug returns the nested shape.
    ...metadata,
    metadata,
    content: "## Sample content",
  };
  return {
    getAllBlogs: jest.fn(() => [blog]),
    getBlogBySlug: jest.fn(async (slug: string) =>
      slug === blog.slug ? blog : null
    ),
    formatDate: jest.fn(() => "1 Jan 2026"),
    getRecentBlogs: jest.fn(() => []),
    getMdxTableComponents: jest.fn(() => ({})),
  };
});

/* The detail view compiles MDX and reads request headers; its own rendering is not
 * under test here, so the route is verified by what it hands to the view. */
jest.mock("@/app/blog/[blogUrl]/BlogPage", () => ({
  __esModule: true,
  default: ({
    metadata,
    content,
  }: {
    metadata: { title: string };
    content: string;
  }) => (
    <article data-testid="blog-detail">
      <h1>{metadata.title}</h1>
      <p>{content}</p>
    </article>
  ),
}));

const mockRouter = { push: jest.fn(), replace: jest.fn() };

jest.mock("next/navigation", () => ({
  useRouter: () => mockRouter,
  usePathname: () => "/blog",
  notFound: jest.fn(() => {
    throw new Error("NEXT_HTTP_ERROR_FALLBACK;404");
  }),
}));

const mockGetAllBlogs = getAllBlogs as jest.Mock;
const mockGetBlogBySlug = getBlogBySlug as jest.Mock;
const mockNotFound = notFound as unknown as jest.Mock;

beforeEach(() => {
  jest.clearAllMocks();
});

const SLUG = "sample-blog";

const validBlogPage = async () =>
  BlogSlugPage({ params: Promise.resolve({ blogUrl: SLUG }) });

describe("blog pages", () => {
  it("listing page renders its heading and one link per blog", async () => {
    await renderPageWithProviders(BlogListPage);

    expect(
      screen.getByRole("heading", { name: /our blogs/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Sample blog title/ })
    ).toHaveAttribute("href", `blog/${SLUG}`);
    expect(screen.getByText("A sample description")).toBeInTheDocument();
    expect(screen.getByText("1 Jan 2026")).toBeInTheDocument();
    expect(mockGetAllBlogs).toHaveBeenCalledTimes(1);
  });

  it("detail page passes the requested blog's metadata and content to the view", async () => {
    await renderPageWithProviders(validBlogPage);

    expect(screen.getByTestId("blog-detail")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Sample blog title" })
    ).toBeInTheDocument();
    expect(screen.getByText("## Sample content")).toBeInTheDocument();
    expect(mockGetBlogBySlug).toHaveBeenCalledWith(SLUG);
  });

  it("generateStaticParams lists every known slug", async () => {
    await expect(generateStaticParams()).resolves.toEqual([
      { blogUrl: SLUG },
    ]);
  });

  it("an unknown slug calls notFound", async () => {
    await expect(
      renderPageWithProviders(async () =>
        BlogSlugPage({ params: Promise.resolve({ blogUrl: "missing" }) })
      )
    ).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
    expect(mockNotFound).toHaveBeenCalledTimes(1);
  });
});

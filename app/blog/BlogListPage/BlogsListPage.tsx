import { getAllBlogs } from "@/helpers/blogs";
import BlogCard from "@/components/Blog/BlogCard/BlogCard";

import styles from "./BlogsListPage.module.css";

const BlogsListPage = () => {
  const blogs = getAllBlogs();

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <span className="mr-eyebrow">Blog</span>
        <h1 className={styles.title}>Our Blogs</h1>
        <p className={styles.lead}>
          Notes on money, made simple: guides and explainers to go with the
          calculators.
        </p>
      </header>
      <div className={styles.grid}>
        {blogs.map((blog) => (
          <BlogCard key={blog.slug} blog={blog} />
        ))}
      </div>
    </main>
  );
};

export default BlogsListPage;

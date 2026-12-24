import { compileMDX } from "next-mdx-remote/rsc";
import { headers } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import classnames from "classnames";
import {
  BlogMetadata,
  formatDate,
  getMdxTableComponents,
  getRecentBlogs,
} from "@/helpers/blogs";
import CalendarTodayFilledIcon from "uireload/icons/CalendarTodayFilled";
import ClockFilledIcon from "uireload/icons/ClockFilled";
import PersonFilledIcon from "uireload/icons/PersonFilled";
import SidebarLists from "@/components/Blog/Sidebar/SidebarLists/SidebarLists";
import SidebarCards from "@/components/Blog/Sidebar/SidebarCards/SidebarCards";
import DisqusComments from "@/components/Disqus/Disqus";

import { PATHS } from "@/constants/path";

import styles from "./BlogPage.module.css";

type Props = {
  metadata: BlogMetadata;
  content: string;
};

const BlogPage = async ({ metadata, content }: Props) => {
  const { content: renderableContent } = await compileMDX<{ title: string }>({
    source: content,
    options: {
      parseFrontmatter: false,
    },
    components: getMdxTableComponents(),
  });
  const headersList = await headers();
  const host = headersList.get("host");
  const absoluteUrl = `https://${host}/blog/${metadata.slug}`;
  const recentBlogs = getRecentBlogs(metadata.slug, 3);
  const relatedBlogs = getRecentBlogs(metadata.slug, 5, true);
  const title = metadata.title;
  const date = metadata.date;
  const image = metadata.image;
  const author = metadata.author;
  const readTime = metadata.readTime;

  return (
    <>
      <div className={styles.container}>
        <div className={styles.columns}>
          <div>
            <div className={styles.leftSection}>
              <div className={styles.title}>
                <h1>{title}</h1>
              </div>
              <div className={styles.blogInfo}>
                <div className={styles.blogInfoItem}>
                  <CalendarTodayFilledIcon className={styles.icon} size="1.25rem" />
                  {formatDate(date)}
                </div>
                <div className={styles.blogInfoItem}>
                  <PersonFilledIcon className={styles.icon} size="1.25rem" />
                  <div>{author}</div>
                </div>
                <div className={styles.blogInfoItem}>
                  <ClockFilledIcon className={styles.icon} size="1.25rem" />
                  <div>{`${readTime} min read`}</div>
                </div>
              </div>
              <hr />

              {!!image && (
                <div className={styles.imageContainer}>
                  <Image className={styles.img} src={image} alt={title} fill />
                </div>
              )}
              <div className={styles.content}>{renderableContent}</div>
              <p className={styles.note}>
                This article is general information. It is not financial,
                investment, tax or legal advice. Please read the{" "}
                <Link href={PATHS.LEGAL}>disclaimer</Link>.
              </p>
            </div>
          </div>
          <div className={styles.rightSection}>
            <div className={styles.sidebarSet}>
              <SidebarLists title="Related Blogs" blogs={relatedBlogs} />
            </div>
            <div
              className={classnames(
                styles.sidebarSet,
                styles.sidebarSetFloating
              )}
            >
              <SidebarCards title="Latest Blogs" blogs={recentBlogs} />
            </div>
          </div>
        </div>
      </div>
      <div className={styles.container}>
        <DisqusComments url={absoluteUrl} title={title} id={metadata.slug} />
      </div>
    </>
  );
};

export default BlogPage;

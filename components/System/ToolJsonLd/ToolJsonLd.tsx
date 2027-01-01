import { breadcrumbJsonLd, toolJsonLd } from "@/helpers/seo";

type Props = {
  path: string;
  name: string;
  description: string;
};

/** Structured data for a calculator page: WebApplication and BreadcrumbList. Server-rendered. */
const ToolJsonLd = ({ path, name, description }: Props) => {
  const blocks = [
    toolJsonLd({ path, name, description }),
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Calculators", path: "/calculators" },
      { name, path },
    ]),
  ];

  return (
    <>
      {blocks.map((block) => (
        <script
          key={block["@type"]}
          type="application/ld+json"
          // `<` is escaped so that no text can close the script element early.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(block).replace(/</g, "\\u003c"),
          }}
        />
      ))}
    </>
  );
};

export default ToolJsonLd;

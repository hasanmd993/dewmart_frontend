"use client";

import NavMegaMenu, { type MegaSection } from "@/components/NavMegaMenu";
import type { ApiCategory } from "@/lib/api";
import { categorySlug } from "@/lib/categories";
import { FALLBACK_PRODUCT_IMAGE, resolveMediaUrl } from "@/lib/api";

function buildDynamicColumns(
  categoryName: string,
  children: ApiCategory[]
): MegaSection[][] {
  if (!children || children.length === 0) return [];

  const columns: MegaSection[][] = [[], [], [], []];
  const itemsPerCol = Math.max(1, Math.ceil(children.length / 4));

  for (let i = 0; i < 4; i++) {
    const chunk = children.slice(i * itemsPerCol, (i + 1) * itemsPerCol);
    if (chunk.length > 0) {
      columns[i].push({
        heading: i === 0 ? `${categoryName} Subcategories` : undefined,
        items: chunk.map((c) => ({
          label: c.name,
          slug: c.slug,
          href: `/category/${c.slug}`,
        })),
      });
    }
  }

  return columns.filter((col) => col.length > 0);
}

export default function CategoryMegaMenu({
  category,
  label,
  href,
  active,
  image,
  imageHref,
}: {
  category?: ApiCategory;
  label: string;
  href?: string;
  active: boolean;
  image?: string;
  imageHref?: string;
}) {
  const dynamicColumns = buildDynamicColumns(
    label || category?.name || "",
    category?.children || []
  );

  const mainHref = href || (category?.slug ? `/category/${category.slug}` : `/category/${categorySlug(label)}`);
  const previewImage = image || resolveMediaUrl(category?.image) || FALLBACK_PRODUCT_IMAGE;
  const previewImageHref = imageHref || mainHref;

  return (
    <NavMegaMenu
      label={label}
      href={mainHref}
      active={active}
      columns={dynamicColumns}
      image={previewImage}
      imageHref={previewImageHref}
    />
  );
}

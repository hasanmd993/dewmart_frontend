import { categorySlug } from "@/lib/categories";
import { resolveMediaUrl } from "@/lib/api";
import Image from "next/image";
import Link from "next/link";

export type MegaItem = {
  label: string;
  href?: string;
  slug?: string;
};

export type MegaSection = {
  heading?: string;
  headingHref?: string;
  items?: (string | MegaItem)[];
};

const categoryHref = (label: string) => `/category/${categorySlug(label)}`;

export default function NavMegaMenu({
  label,
  href,
  active,
  columns,
  image,
  imageHref,
}: {
  label: string;
  href?: string;
  active: boolean;
  columns: MegaSection[][];
  image?: string;
  imageHref?: string;
}) {
  const mainHref =
    href ||
    (label.toLowerCase().includes("men") && !label.toLowerCase().includes("women")
      ? "/men"
      : label.toLowerCase().includes("women")
        ? "/women"
        : label.toLowerCase().includes("kid")
          ? "/kids"
          : `/${categorySlug(label)}`);

  const previewImage =
    image ||
    (label.toLowerCase().includes("men") && !label.toLowerCase().includes("women")
      ? resolveMediaUrl("/images/women/m-5.jpg")
      : label.toLowerCase().includes("women")
        ? resolveMediaUrl("/images/women/m-2.jpg")
        : resolveMediaUrl("/images/men/w-4.jpg"));

  const previewImageHref = imageHref || mainHref;

  return (
    <div className="group relative hidden lg:block">
      <Link
        href={mainHref}
        className={`whitespace-nowrap text-[13px] transition-colors hover:text-[#0d9488] xl:text-sm ${
          active
            ? "font-bold text-[#0d9488] underline underline-offset-4"
            : "font-medium text-zinc-700"
        }`}
      >
        {label}
      </Link>

      <div className="invisible absolute left-1/2 top-full z-50 -translate-x-1/2 pt-3 opacity-0 transition-opacity duration-150 group-hover:visible group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:visible group-focus-within:pointer-events-auto group-focus-within:opacity-100">
        <div className="flex w-max max-w-[96vw] items-start gap-7 rounded-xl border border-zinc-200 bg-white p-6 shadow-2xl">
          {columns.map((sections, columnIndex) => (
            <div key={columnIndex} className="w-40 space-y-4">
              {sections.map((section, sIdx) => (
                <div
                  key={section.heading ?? `${columnIndex}-${sIdx}`}
                  className="space-y-1.5"
                >
                  {section.heading && (
                    <Link
                      href={section.headingHref || categoryHref(section.heading)}
                      className="block text-sm font-bold text-[#e08245] transition-colors hover:text-[#c96a2e] hover:underline"
                    >
                      {section.heading}
                    </Link>
                  )}
                  {section.items?.map((item, itemIdx) => {
                    const isObj = typeof item !== "string";
                    const itemLabel = isObj ? item.label : item;
                    const itemLink = isObj
                      ? item.href || (item.slug ? `/category/${item.slug}` : categoryHref(item.label))
                      : categoryHref(item);

                    return (
                      <Link
                        key={`${itemLabel}-${itemIdx}`}
                        href={itemLink}
                        className="block text-[13px] leading-snug text-zinc-600 transition-colors hover:text-[#0d9488]"
                      >
                        {itemLabel}
                      </Link>
                    );
                  })}
                </div>
              ))}
            </div>
          ))}

          {previewImage && (
            <Link
              href={previewImageHref}
              aria-label={`${label} collection`}
              className="relative hidden h-64 w-44 shrink-0 overflow-hidden rounded-lg bg-zinc-100 xl:block"
            >
              <Image
                src={previewImage}
                alt={`${label} collection`}
                fill
                sizes="176px"
                className="object-cover transition-transform duration-500 hover:scale-105"
              />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

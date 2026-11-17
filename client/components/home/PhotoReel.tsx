import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Section as SectionConfig } from "@/config/schema";
import { getConfig } from "@/config/loader";
import { canOptimize } from "@/admin/lib/menu/format";
import {
  getPublicGallery,
  type PublicGalleryPhoto,
} from "@/lib/gallery-server";
import { ALBUM_LABELS } from "@/lib/gallery";
import { cn } from "@/lib/utils";
import { DisplayTitle, displayFonts } from "./display-title";
import { photoReelSchema, type PhotoReelProps } from "./schema";
import "./home.css";

type Props = { section: SectionConfig };

const altOf = (p: PublicGalleryPhoto) =>
  p.alt || p.caption || `${ALBUM_LABELS[p.album]} photo`;

export async function PhotoReel({ section }: Props) {
  const props = photoReelSchema.parse(section.props);
  const result = await getPublicGallery();
  if (!result.ok) return null;

  const photos = result.photos
    .filter((p) => !props.albums || props.albums.includes(p.album))
    .sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured))
    .slice(0, props.limit);
  if (photos.length < 4) return null;

  const config = getConfig();
  const instagram = props.instagram
    ? config.business.socials.find((s) => s.platform === "instagram")
    : undefined;
  const galleryOn = config.pages.gallery?.enabled === true;
  const cta =
    props.cta ??
    (galleryOn ? { label: "See the gallery", href: "/gallery" } : undefined);

  const header = (
    <Header id={section.id} props={props} cta={cta} instagram={instagram} />
  );

  return section.variant === "polaroids" ? (
    <Polaroids id={section.id} header={header} photos={photos.slice(0, 7)} />
  ) : (
    <Reel id={section.id} header={header} photos={photos} />
  );
}

function Header({
  id,
  props,
  cta,
  instagram,
}: {
  id: string;
  props: PhotoReelProps;
  cta?: { label: string; href: string };
  instagram?: { url: string; handle?: string };
}) {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-(--pad) sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-xl">
        {props.eyebrow && (
          <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
            {props.eyebrow}
          </p>
        )}
        <DisplayTitle
          id={`${id}-title`}
          title={props.title}
          tone="light"
          className="mt-3 text-[clamp(2.4rem,5.5vw,4.25rem)]"
        />
        {props.subtitle && (
          <p className="mt-4 text-lg text-pretty text-foreground/65">
            {props.subtitle}
          </p>
        )}
      </div>
      {(cta || instagram) && (
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          {instagram && (
            <a
              href={instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-foreground/15 px-4 text-sm font-medium transition-colors hover:border-foreground/30 hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
              </svg>
              {instagram.handle ?? "Instagram"}
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          )}
          {cta && (
            <Link
              href={cta.href}
              className="group inline-flex h-11 items-center gap-1.5 rounded-full bg-foreground px-5 text-sm font-semibold text-background transition hover:brightness-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {cta.label}
              <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

const TWO_ROWS_FROM = 10;

function Reel({
  id,
  header,
  photos,
}: {
  id: string;
  header: ReactNode;
  photos: PublicGalleryPhoto[];
}) {
  // Two rows only when each gets enough different photos; with fewer, a second row
  // shows the same two or three pictures over and over
  const rows =
    photos.length >= TWO_ROWS_FROM
      ? [
          photos.filter((_, i) => i % 2 === 0),
          photos.filter((_, i) => i % 2 === 1),
        ]
      : [photos];
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn(
        displayFonts,
        "scroll-mt-24 overflow-hidden py-20 [--pad:clamp(1.1rem,4vw,3.5rem)] min-[900px]:py-28",
      )}
    >
      {header}
      <div className="mt-12 space-y-4 sm:mt-16 sm:space-y-5">
        {rows.map((row, r) => (
          <ReelRow key={r} photos={row} reverse={r === 1} />
        ))}
      </div>
    </section>
  );
}

function ReelRow({
  photos,
  reverse,
}: {
  photos: PublicGalleryPhoto[];
  reverse: boolean;
}) {
  const row = Array.from(
    { length: Math.max(1, Math.ceil(6 / photos.length)) },
    () => photos,
  ).flat();
  const group = (copy: number) => (
    <ul
      className="marquee-group [--gap:1rem] sm:[--gap:1.25rem]"
      aria-hidden={copy > 0 || undefined}
    >
      {row.map((photo, i) => (
        <li
          key={`${copy}-${photo.id}-${i}`}
          className="reel-photo group/photo relative h-52 shrink-0 overflow-hidden rounded-2xl bg-foreground/5 shadow-[0_20px_40px_-28px_rgb(0_0_0/0.6)] sm:h-72"
          style={{
            aspectRatio: `${Math.min(1.6, Math.max(0.7, photo.width / photo.height))}`,
          }}
        >
          <Image
            src={photo.url}
            alt={copy > 0 ? "" : altOf(photo)}
            fill
            sizes="(min-width: 640px) 460px, 340px"
            placeholder={photo.imageBlur ? "blur" : "empty"}
            blurDataURL={photo.imageBlur}
            unoptimized={!canOptimize(photo.url)}
            className="object-cover transition-transform duration-700 group-hover/photo:scale-105"
          />
          {photo.caption && (
            <span className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 bg-linear-to-t from-black/70 to-transparent p-4 pt-10 text-sm font-medium text-white opacity-0 transition-all duration-300 group-hover/photo:translate-y-0 group-hover/photo:opacity-100">
              {photo.caption}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
  return (
    <div
      className={cn(
        "marquee marquee-pause marquee-fade [--duration:70s]",
        reverse && "marquee-reverse [--duration:85s]",
      )}
    >
      {group(0)}
      {group(1)}
    </div>
  );
}

const TILTS = [-6, 4, -2.5, 5.5, -4.5, 3, -1.5];
const LIFTS = [10, -6, 14, -2, 8, -10, 4];

function Polaroids({
  id,
  header,
  photos,
}: {
  id: string;
  header: ReactNode;
  photos: PublicGalleryPhoto[];
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn(
        displayFonts,
        "scroll-mt-24 overflow-hidden py-20 [--pad:clamp(1.1rem,4vw,3.5rem)] min-[900px]:py-28",
      )}
    >
      {header}
      <ul className="mx-auto mt-12 flex max-w-7xl snap-x snap-mandatory gap-5 overflow-x-auto px-(--pad) pt-6 pb-10 scrollbar-none sm:mt-16 lg:justify-center lg:gap-0 lg:overflow-visible [&::-webkit-scrollbar]:hidden">
        {photos.map((photo, i) => (
          <li
            key={photo.id}
            className="polaroid relative w-56 shrink-0 snap-center bg-white p-3 pb-4 text-neutral-800 shadow-[0_24px_50px_-24px_rgb(0_0_0/0.55)] sm:w-64 lg:-mx-3 lg:w-[min(14rem,13vw)]"
            style={
              {
                "--tilt": `${TILTS[i % TILTS.length]}deg`,
                "--lift": `${LIFTS[i % LIFTS.length]}px`,
                zIndex: i % 2 ? 2 : 1,
              } as CSSProperties
            }
          >
            <span
              aria-hidden="true"
              className="absolute -top-3 left-1/2 h-6 w-16 -translate-x-1/2 -rotate-3 bg-[color-mix(in_srgb,var(--accent)_45%,white)]/80 shadow-sm"
            />
            <div className="relative aspect-4/5 overflow-hidden bg-neutral-100">
              <Image
                src={photo.url}
                alt={altOf(photo)}
                fill
                sizes="(min-width: 1024px) 15vw, 256px"
                placeholder={photo.imageBlur ? "blur" : "empty"}
                blurDataURL={photo.imageBlur}
                unoptimized={!canOptimize(photo.url)}
                className="object-cover"
              />
            </div>
            <p className="marquee-word-accent mt-3 truncate text-center text-xl text-neutral-700">
              {photo.caption || ALBUM_LABELS[photo.album]}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

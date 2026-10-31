import type { CSSProperties } from "react";
import type { Section as SectionConfig } from "@/config/schema";
import { getConfig } from "@/config/loader";
import { cn } from "@/lib/utils";
import { displayFonts } from "./display-title";
import { marqueeSchema } from "./schema";
import "./home.css";

const DURATION = { slow: "60s", normal: "42s", fast: "28s" } as const;

type Props = { section: SectionConfig };

function wordsFor(items: string[] | undefined): string[] {
  if (items?.length) return items;
  const { business, brand, content } = getConfig();
  const seen = new Set<string>();
  return [
    ...(business.cuisine ?? []),
    ...(content.about?.highlights ?? []).map((h) => h.title),
    brand.tagline,
  ]
    .filter((w): w is string => typeof w === "string" && w.trim().length > 0)
    .filter((w) => {
      const key = w.trim().toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 10);
}

export function Marquee({ section }: Props) {
  const props = marqueeSchema.parse(section.props);
  const words = wordsFor(props.items);
  if (words.length < 2) return null;

  const row = Array.from(
    { length: Math.max(1, Math.ceil(8 / words.length)) },
    () => words,
  ).flat();
  const style = { "--duration": DURATION[props.speed] } as CSSProperties;

  if (section.variant === "outline")
    return (
      <section
        id={section.id}
        aria-label={words.join(", ")}
        className={cn(displayFonts, "overflow-hidden py-10 sm:py-16")}
      >
        <Row
          words={row}
          style={style}
          className="marquee-fade text-[clamp(3rem,9vw,7.5rem)] text-foreground [--gap:clamp(1.5rem,3vw,3rem)]"
          outline
        />
      </section>
    );

  return (
    <section
      id={section.id}
      aria-label={words.join(", ")}
      className={cn(
        displayFonts,
        "relative isolate overflow-hidden py-16 sm:py-24",
      )}
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-[-5%] top-1/2 -z-10 -translate-y-1/2 rotate-[3.5deg] bg-secondary py-3 text-white/90 sm:py-4"
      >
        <Row
          words={[...row].reverse()}
          style={
            {
              ...style,
              "--duration": `calc(${DURATION[props.speed]} * 1.4)`,
            } as CSSProperties
          }
          className="text-[clamp(1.1rem,2.4vw,1.75rem)] [--gap:clamp(1.25rem,2.5vw,2.25rem)]"
          reverse
          small
        />
      </div>
      <div className="relative mx-[-5%] -rotate-2 bg-primary py-4 text-white shadow-[0_30px_60px_-30px_var(--primary)] sm:py-6">
        <Row
          words={row}
          style={style}
          className="text-[clamp(2rem,5.5vw,4.5rem)] [--gap:clamp(1.25rem,3vw,2.75rem)]"
        />
      </div>
    </section>
  );
}

function Row({
  words,
  style,
  className,
  reverse,
  outline,
  small,
}: {
  words: string[];
  style: CSSProperties;
  className?: string;
  reverse?: boolean;
  outline?: boolean;
  small?: boolean;
}) {
  const group = (copy: number) => (
    <div className="marquee-group" aria-hidden="true" key={copy}>
      {words.map((word, i) => (
        <span key={`${copy}-${i}`} className="flex items-center gap-(--gap)">
          <span
            className={cn(
              "marquee-word",
              i % 2 === 1 && "marquee-word-accent",
              outline && i % 2 === 0 && "marquee-outline",
              small && "font-medium",
            )}
          >
            {word}
          </span>
          <Spark className={small ? "size-[0.7em]" : "size-[0.55em]"} />
        </span>
      ))}
    </div>
  );
  return (
    <div
      className={cn(
        "marquee marquee-pause",
        reverse && "marquee-reverse",
        className,
      )}
      style={style}
    >
      {group(0)}
      {group(1)}
    </div>
  );
}

function Spark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn("shrink-0 fill-current opacity-80", className)}
    >
      <path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0Z" />
    </svg>
  );
}

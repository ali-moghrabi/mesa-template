"use client";

import { useState } from "react";
import Image from "next/image";
import { UtensilsCrossed } from "lucide-react";
import { canOptimize, mediaSrc } from "@/admin/lib/menu/format";
import { cn } from "@/lib/utils";

export function DishPhoto({
  image,
  sizes,
  quality,
  iconClassName,
}: {
  image?: string;
  sizes: string;
  quality?: number;
  iconClassName?: string;
}) {
  const src = mediaSrc(image);
  const [failed, setFailed] = useState<string | null>(null);

  if (!src || failed === src)
    return (
      <UtensilsCrossed
        aria-hidden="true"
        className={cn(
          "absolute inset-0 m-auto size-4 text-foreground/30",
          iconClassName,
        )}
      />
    );

  return (
    <Image
      src={src}
      alt=""
      fill
      sizes={sizes}
      quality={quality}
      unoptimized={!canOptimize(src)}
      onError={() => setFailed(src)}
      className="object-cover"
    />
  );
}

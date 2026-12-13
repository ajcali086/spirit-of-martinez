import { webpSrcSet } from "@/lib/srcset";

const ALT =
  "Cover of Where Dust Meets Sky, a novel by A. J. Calicura: a B-17 named Spirit of Martinez over the hills and water of Martinez, California, with a young man watching it pass.";

/** The novel's cover, from the intake compressor (JPEG + responsive WebP). */
export function NovelCover({ className, sizes }: { className?: string; sizes: string }) {
  return (
    <picture className="contents">
      <source srcSet={webpSrcSet("/images/novel-cover-2.jpg")} type="image/webp" sizes={sizes} />
      <img
        src="/images/novel-cover-2.jpg"
        alt={ALT}
        width={1200}
        height={1800}
        sizes={sizes}
        decoding="async"
        className={className}
      />
    </picture>
  );
}

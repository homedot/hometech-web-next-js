import { trustedBrands } from "@/constants/site";

export function TrustBar() {
  // Rendered twice so the marquee can loop without a visible seam
  const loop = [...trustedBrands, ...trustedBrands];

  return (
    <section className="border-b border-light-outline-variant bg-light-surface-container-low py-gutter-xl">
      <div className="mx-auto max-w-7xl px-gutter-lg">
        <p className="mb-gutter-lg text-center font-label text-label-md text-light-on-surface-variant">
          Trusted by Leading Builders, Developers &amp; Material Brands
        </p>

        <div className="group relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
          <ul className="flex w-max animate-marquee items-center group-hover:[animation-play-state:paused]">
            {loop.map((brand, i) => (
              <li
                key={`${brand}-${i}`}
                aria-hidden={i >= trustedBrands.length}
                className="px-gutter-xl font-headline text-title-md tracking-widest whitespace-nowrap text-neutral-30 transition-colors duration-300 hover:text-secondary-40"
              >
                {brand}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

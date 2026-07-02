import Image from "next/image";

export function ComingSoon() {
  return (
    <section className="relative bg-black px-6 pb-20 pt-6">
      <div className="mx-auto max-w-5xl rounded-2xl border border-white/10 bg-[#040804] p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8 overflow-hidden">
        {/* Left Content */}
        <div className="flex-1 text-left z-10">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-emerald-400">
            More on the way
          </p>
          <h2 className="mb-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl leading-tight">
            Something Great
            <br />
            <span className="text-emerald-400">is Coming Soon.</span>
          </h2>
          <p className="text-[13.5px] leading-relaxed text-gray-400 max-w-sm">
            We&apos;re constantly building new features to make your academic life even better.
          </p>
        </div>

        {/* Right Teaser Image */}
        <div className="relative w-full md:w-[380px] aspect-[8/3] md:aspect-[16/9] flex items-center justify-center shrink-0">
          <Image
            src="/coming_soon_cloth.png"
            alt="KIIT Katalog Coming Soon Reveal"
            fill
            className="object-contain"
            sizes="(max-w-768px) 100vw, 380px"
            priority
          />
        </div>
      </div>
    </section>
  );
}

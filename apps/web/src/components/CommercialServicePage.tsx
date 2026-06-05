import Link from "next/link";
import type { CommercialServicePageData } from "@/data/commercialServices";

export function CommercialServicePage({ service }: { service: CommercialServicePageData }) {
  return (
    <article className="relative isolate overflow-hidden bg-[#fbf7ef] text-[#17120f]">
      <section className="relative min-h-[86svh] overflow-hidden px-5 pb-16 pt-32 sm:px-6 md:px-8 lg:pt-36 xl:px-12">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_14%,rgba(184,138,68,0.18),transparent_30rem),linear-gradient(180deg,#fffdf8,#f5ecdd)]" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.16] [background-image:linear-gradient(rgba(60,45,25,0.09)_1px,transparent_1px),linear-gradient(90deg,rgba(60,45,25,0.07)_1px,transparent_1px)] [background-size:72px_72px]" />

        <div className="relative mx-auto grid max-w-[1360px] gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <div className="max-w-[44rem]">
            <p className="inline-flex items-center gap-3 text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-[#8b1118]">
              <span className="h-px w-10 bg-[#b88a44]" />
              {service.eyebrow}
            </p>
            <h1 className="mt-7 font-display text-[clamp(3.25rem,7vw,7rem)] font-semibold leading-[0.9] tracking-normal text-[#17120f]">
              {service.title}
            </h1>
            <p className="mt-7 max-w-[38rem] text-[1rem] font-medium leading-8 text-[#5c5248] md:text-[1.08rem]">
              {service.summary}
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/book-consultation"
                className="inline-flex min-h-12 items-center justify-center rounded-[8px] border border-[#17120f] bg-[#17120f] px-5 py-3 text-[0.78rem] font-semibold uppercase tracking-[0.14em] text-white transition hover:-translate-y-0.5 hover:border-[#b88a44]"
              >
                Book Consultation
              </Link>
              <Link
                href="/services"
                className="inline-flex min-h-12 items-center justify-center rounded-[8px] border border-[#d8c39b] bg-white/70 px-5 py-3 text-[0.78rem] font-semibold uppercase tracking-[0.14em] text-[#17120f] transition hover:-translate-y-0.5 hover:border-[#b88a44]"
              >
                View All Services
              </Link>
            </div>
          </div>

          <div className="relative min-h-[31rem] overflow-hidden rounded-[8px] border border-[#ddcda8] bg-[#17120f] shadow-[0_34px_110px_rgba(48,34,18,0.16)]">
            <img src={service.image} alt={service.imageAlt} className="absolute inset-0 h-full w-full object-cover opacity-[0.88]" />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.08),rgba(0,0,0,0.58)),radial-gradient(circle_at_72%_24%,rgba(184,138,68,0.28),transparent_28rem)]" />
            <div className="absolute bottom-5 left-5 right-5 rounded-[8px] border border-white/20 bg-[#17120f]/72 p-5 text-white backdrop-blur-xl">
              <p className="text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-[#d8b765]">Related Business Division</p>
              <p className="mt-2 font-display text-[2rem] font-semibold leading-none tracking-normal">{service.relatedDivision}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative px-5 py-16 sm:px-6 md:px-8 lg:py-24 xl:px-12">
        <div className="mx-auto max-w-[1360px]">
          <div className="grid gap-4 md:grid-cols-3">
            {service.metrics.map((metric) => (
              <div key={metric.label} className="rounded-[8px] border border-[#ddcda8] bg-white/72 p-5 shadow-[0_18px_60px_rgba(48,34,18,0.07)]">
                <p className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-[#8c7b69]">{metric.label}</p>
                <p className="mt-3 font-display text-[2.15rem] font-semibold leading-none tracking-normal text-[#17120f]">{metric.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-16 grid gap-10 lg:grid-cols-[0.42fr_0.58fr]">
            <div>
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-[#8b1118]">Service Capabilities</p>
              <h2 className="mt-4 font-display text-[clamp(2.4rem,4.8vw,4.9rem)] font-semibold leading-[0.95] tracking-normal text-[#17120f]">
                A dedicated professional service route.
              </h2>
            </div>
            <div className="grid gap-4">
              {service.capabilities.map((capability) => (
                <article key={capability.title} className="rounded-[8px] border border-[#ddcda8] bg-white/66 p-6">
                  <h3 className="font-display text-[1.7rem] font-semibold leading-none tracking-normal text-[#17120f]">{capability.title}</h3>
                  <p className="mt-4 text-[0.96rem] font-medium leading-7 text-[#5c5248]">{capability.body}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#17120f] px-5 py-16 text-white sm:px-6 md:px-8 lg:py-24 xl:px-12">
        <div className="mx-auto max-w-[1360px]">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-[#d8b765]">Service Workflow</p>
          <div className="mt-8 grid gap-px overflow-hidden rounded-[8px] border border-[#d8b765]/24 bg-[#d8b765]/24 md:grid-cols-3">
            {service.workflow.map((step, index) => (
              <article key={step.title} className="bg-[#1d1711] p-6">
                <p className="font-display text-[2.5rem] font-semibold leading-none text-[#d8b765]">{String(index + 1).padStart(2, "0")}</p>
                <h3 className="mt-8 font-display text-[1.85rem] font-semibold leading-none tracking-normal text-[#fff8ec]">{step.title}</h3>
                <p className="mt-4 text-[0.94rem] font-medium leading-7 text-[#fff8ec]/72">{step.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </article>
  );
}

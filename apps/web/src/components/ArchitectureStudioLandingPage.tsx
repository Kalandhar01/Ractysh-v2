"use client";

import dynamic from "next/dynamic";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { ArrowRight, DraftingCompass, Eye, Layers3, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const ArchitectureHeroModel = dynamic(() => import("@/components/ArchitectureHeroModel"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-10 rounded-full border border-[#c6a46c]/20 bg-[radial-gradient(circle,rgba(198,164,108,0.12),transparent_62%)]" />
  )
});

const ease = [0.22, 1, 0.36, 1] as const;

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0 }
};

const expertise: {
  number: string;
  title: string;
  Icon: LucideIcon;
}[] = [
  {
    number: "01",
    title: "Architectural Design",
    Icon: DraftingCompass
  },
  {
    number: "02",
    title: "Interior Planning",
    Icon: Layers3
  },
  {
    number: "03",
    title: "Project Visualization",
    Icon: Eye
  }
];

const projects = [
  {
    name: "Courtyard Residence",
    location: "Alibaug, India",
    image: "/visualization/gallery-exterior.webp"
  },
  {
    name: "Urban Gallery Lobby",
    location: "Mumbai, India",
    image: "/visualization/gallery-lobby.webp"
  }
];

function revealProps(reduceMotion: boolean | null, delay = 0, amount = 0.24) {
  return {
    variants: fadeUp,
    initial: reduceMotion ? false : "hidden",
    whileInView: "visible",
    viewport: { once: true, amount },
    transition: { duration: reduceMotion ? 0 : 0.72, delay: reduceMotion ? 0 : delay, ease }
  };
}

export function ArchitectureStudioLandingPage() {
  const reduceMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const heroCopyRef = useRef<HTMLDivElement>(null);
  const heroModelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const context = gsap.context(() => {
      const revealItems = gsap.utils.toArray<HTMLElement>("[data-arch-hero-reveal]");

      if (reduceMotion) {
        gsap.set(revealItems, { opacity: 1, y: 0, filter: "blur(0px)", clearProps: "transform" });
        return;
      }

      gsap.set(revealItems, { opacity: 0, y: 34, filter: "blur(10px)", force3D: true });

      gsap
        .timeline({ defaults: { ease: "power4.out" } })
        .to(revealItems, {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 1.08,
          stagger: 0.11
        });

      if (heroCopyRef.current) {
        gsap.to(heroCopyRef.current, {
          y: -34,
          opacity: 0.86,
          ease: "none",
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "bottom top",
            scrub: 1.1
          }
        });
      }

      if (heroModelRef.current) {
        gsap.to(heroModelRef.current, {
          y: -24,
          scale: 1.045,
          ease: "none",
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "bottom top",
            scrub: 1.15
          }
        });
      }
    }, hero);

    return () => context.revert();
  }, [reduceMotion]);

  return (
    <article data-architecture-studio className="home-v2-typography home-v2-page min-h-screen bg-[#fffdf8] text-[#181512]">
      <section
        ref={heroRef}
        data-architecture-hero
        className="home-v2-hero relative isolate flex min-h-[100svh] items-center overflow-hidden bg-[#fffdf8] px-5 pb-16 pt-28 sm:px-8 md:pt-32 lg:pb-20 lg:pt-36"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="home-v2-ambient absolute inset-0" />
          <div className="home-v2-paper absolute inset-0" />
          <div className="home-v2-grid absolute inset-0 opacity-[0.34]" />
          <div className="absolute inset-x-0 top-0 h-72 bg-[radial-gradient(circle_at_70%_16%,rgba(198,164,108,0.2),transparent_31rem),linear-gradient(180deg,rgba(255,255,255,0.9),transparent)]" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-[linear-gradient(180deg,transparent,#fafafa)]" />
        </div>

        <div className="relative z-10 mx-auto grid w-full max-w-[92rem] gap-12 lg:grid-cols-[minmax(0,0.82fr)_minmax(31rem,1fr)] lg:items-center xl:gap-16">
          <div ref={heroCopyRef} className="max-w-[48rem]">
            <p
              data-arch-hero-reveal
              className="home-v2-kicker text-[0.72rem] font-semibold uppercase leading-none tracking-[0.2em] text-[#9a7428]"
            >
              RACTYSH ARCHITECTURE
            </p>
            <h1 className="mt-7 max-w-[50rem] font-display text-[clamp(3.05rem,5.25vw,6.4rem)] font-semibold leading-[0.9] tracking-normal text-[#17120f]">
              <span data-arch-hero-reveal className="block">
                Designing Landmark Spaces.
              </span>
              <span data-arch-hero-reveal className="block text-[#6f0f14]">
                Building Timeless Identity.
              </span>
            </h1>
            <p data-arch-hero-reveal className="mt-7 max-w-[40rem] text-[1rem] font-medium leading-8 text-[#5f5448] md:text-[1.08rem]">
              Premium architecture, interiors, planning and visualization systems designed for modern enterprise environments.
            </p>
          </div>

          <div
            ref={heroModelRef}
            data-arch-hero-reveal
            className="relative min-h-[23rem] overflow-visible sm:min-h-[34rem] lg:min-h-[43rem]"
          >
            <div className="absolute inset-[-8%] rounded-full bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.92),rgba(246,228,183,0.34)_38%,transparent_68%)] blur-[1px]" />
            <svg
              aria-hidden="true"
              className="absolute inset-[-5%] h-[110%] w-[110%] opacity-75"
              viewBox="0 0 720 720"
              fill="none"
            >
              <defs>
                <linearGradient id="architecture-hero-gold-ring" x1="92" x2="628" y1="90" y2="626">
                  <stop stopColor="#8b1118" stopOpacity="0.08" />
                  <stop offset="0.52" stopColor="#c6a46c" stopOpacity="0.74" />
                  <stop offset="1" stopColor="#17120f" stopOpacity="0.12" />
                </linearGradient>
              </defs>
              <circle cx="360" cy="360" r="258" stroke="url(#architecture-hero-gold-ring)" strokeWidth="1" />
              <circle cx="360" cy="360" r="204" stroke="#c6a46c" strokeOpacity="0.2" />
              <circle cx="360" cy="360" r="144" stroke="#c6a46c" strokeOpacity="0.16" strokeDasharray="8 18" />
              <path d="M360 102v516M102 360h516M178 178l364 364M542 178 178 542" stroke="#9a7428" strokeOpacity="0.12" />
              <path d="M156 438c94-58 142-100 230-104 82-4 128-66 178-122" stroke="#c6a46c" strokeOpacity="0.42" strokeLinecap="round" strokeDasharray="16 18" />
              <path d="M166 270c70 22 120 54 184 92 74 44 124 72 206 74" stroke="#8b1118" strokeOpacity="0.16" strokeLinecap="round" strokeDasharray="10 22" />
            </svg>
            <ArchitectureHeroModel reduceMotion={reduceMotion} />
          </div>
        </div>
      </section>

      <section className="border-y border-[#ECECEC] bg-[#FAFAFA] px-5 py-16 sm:px-8 md:py-20">
        <motion.div
          {...revealProps(reduceMotion)}
          className="mx-auto grid max-w-[1380px] gap-px overflow-hidden border border-[#E8E8E8] bg-[#E8E8E8] md:grid-cols-3"
        >
          {expertise.map(({ number, title, Icon }, index) => (
            <motion.article
              key={title}
              {...revealProps(reduceMotion, index * 0.08)}
              className="group bg-white p-7 transition duration-300 hover:bg-[#FCFBF8] md:p-8 lg:p-10"
            >
              <div className="flex min-h-40 flex-col justify-between">
                <div className="flex items-start justify-between gap-5">
                  <span className="text-sm font-semibold text-[#C6A46C]">{number}</span>
                  <span className="flex h-11 w-11 items-center justify-center border border-[#E8E8E8] text-[#111111] transition duration-300 group-hover:border-[#C6A46C]/55 group-hover:text-[#C6A46C]">
                    <Icon className="h-4 w-4" strokeWidth={1.7} />
                  </span>
                </div>
                <h2 className="max-w-[13rem] font-display text-3xl font-semibold leading-none tracking-normal text-[#111111] transition duration-300 group-hover:text-[#8B713F]">
                  {title}
                </h2>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </section>

      <section className="bg-white px-5 py-20 sm:px-8 md:py-28 lg:py-32">
        <div className="mx-auto max-w-[1380px]">
          <motion.div
            {...revealProps(reduceMotion)}
            className="flex items-end justify-between gap-6 border-b border-[#E8E8E8] pb-7"
          >
            <div>
              <h2 className="font-display text-5xl font-semibold leading-none tracking-normal text-[#111111] md:text-6xl">
                Featured Work
              </h2>
            </div>
          </motion.div>

          <div className="mt-12 grid gap-10 lg:grid-cols-2">
            {projects.map((project, index) => (
              <motion.article key={project.name} {...revealProps(reduceMotion, index * 0.1)} className="group">
                <div className="overflow-hidden bg-[#FAFAFA] ring-1 ring-[#E8E8E8]">
                  <img
                    src={project.image}
                    alt={`${project.name} architecture project`}
                    className="aspect-[1.25] w-full object-cover transition duration-700 group-hover:scale-[1.018]"
                  />
                </div>
                <div className="mt-6 flex items-start justify-between gap-6 border-t border-[#E8E8E8] pt-5">
                  <h3 className="font-display text-3xl font-semibold leading-none tracking-normal text-[#111111] md:text-4xl">
                    {project.name}
                  </h3>
                  <p className="shrink-0 pt-1 text-sm font-semibold text-[#777777]">{project.location}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-[#ECECEC] bg-[#FAFAFA] px-5 py-20 sm:px-8 md:py-24">
        <motion.div
          {...revealProps(reduceMotion)}
          className="mx-auto flex max-w-[1380px] flex-col items-start justify-between gap-8 bg-white px-6 py-10 ring-1 ring-[#E8E8E8] md:flex-row md:items-center md:px-10 md:py-12"
        >
          <div>
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-[#C6A46C]">Consultation</p>
            <h2 className="mt-4 max-w-[44rem] font-display text-5xl font-semibold leading-none tracking-normal text-[#111111] md:text-6xl">
              Ready To Build Something Exceptional?
            </h2>
          </div>
          <Link
            href="/book-consultation"
            className="group inline-flex min-h-12 shrink-0 items-center justify-center gap-3 border border-[#111111] bg-[#111111] px-6 text-sm font-semibold text-white transition duration-300 hover:-translate-y-0.5 hover:border-[#C6A46C] hover:bg-[#C6A46C]"
          >
            Start Consultation
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </motion.div>
      </section>
    </article>
  );
}

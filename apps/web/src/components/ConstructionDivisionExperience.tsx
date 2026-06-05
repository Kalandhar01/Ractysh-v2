"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { type MutableRefObject, type PointerEvent as ReactPointerEvent, useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  ClipboardCheck,
  Factory,
  HardHat,
  Landmark,
  type LucideIcon
} from "lucide-react";
import { CompanyContactPanel } from "@/components/CompanyContactPanel";
import { useLenis } from "@/components/providers/SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger);

type ConstructionPointerRef = MutableRefObject<{ x: number; y: number }>;
type ConstructionProgressRef = MutableRefObject<{ value: number }>;

interface ConstructionSceneProps {
  pointerRef: ConstructionPointerRef;
  progressRef: ConstructionProgressRef;
  reduceMotion: boolean;
}

const ConstructionHeroScene = dynamic<ConstructionSceneProps>(() => import("@/components/ConstructionHeroScene"), {
  ssr: false,
  loading: () => <HeroSceneFallback />
});

const expertiseCards: {
  title: string;
  description: string;
  Icon: LucideIcon;
}[] = [
  {
    title: "Turnkey Construction",
    description: "Single-point delivery from site readiness to handover.",
    Icon: HardHat
  },
  {
    title: "Project Management",
    description: "Disciplined controls for schedule, cost and quality.",
    Icon: ClipboardCheck
  },
  {
    title: "Infrastructure Development",
    description: "Civic, industrial and enabling works built with rigor.",
    Icon: Landmark
  }
];

const featuredProjects = [
  {
    name: "Meridian Commercial Tower",
    category: "Commercial",
    location: "Mumbai, India",
    image: "/services/showcase-construction-4k.jpg"
  },
  {
    name: "Northline Infrastructure Works",
    category: "Infrastructure",
    location: "Pune, India",
    image: "/services/infrastructure-premium-bg.webp"
  },
  {
    name: "Altura Residential Enclave",
    category: "Residential",
    location: "Bengaluru, India",
    image: "/services/showcase-real-estate-4k.jpg"
  }
];

const executionSteps = ["Planning", "Engineering", "Construction", "Delivery"];

const ease = [0.22, 1, 0.36, 1] as const;

export function ConstructionDivisionExperience() {
  const rootRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const progressRef = useRef({ value: 0 });
  const reduceMotion = useReducedMotion();
  const lenis = useLenis();

  useEffect(() => {
    const root = rootRef.current;
    const hero = heroRef.current;
    if (!root || !hero) return;

    if (reduceMotion) {
      progressRef.current.value = 1;
      gsap.set(root.querySelectorAll("[data-construction-reveal]"), {
        clearProps: "all",
        opacity: 1,
        y: 0,
        filter: "blur(0px)"
      });
      gsap.set(root.querySelectorAll("[data-timeline-progress]"), { scaleX: 1 });
      gsap.set(root.querySelectorAll("[data-timeline-step]"), { opacity: 1, y: 0 });
      return;
    }

    const context = gsap.context(() => {
      const revealItems = gsap.utils.toArray<HTMLElement>("[data-construction-reveal]");
      const heroCopy = gsap.utils.toArray<HTMLElement>("[data-construction-hero-copy]");
      const timelineSteps = gsap.utils.toArray<HTMLElement>("[data-timeline-step]");

      gsap.set(revealItems, { opacity: 0, y: 34, filter: "blur(10px)", force3D: true });
      gsap.set(heroCopy, { opacity: 0, y: 42, filter: "blur(12px)", force3D: true });
      gsap.set(timelineSteps, { opacity: 0.45, y: 18, force3D: true });
      gsap.set("[data-timeline-progress]", { scaleX: 0, transformOrigin: "0% 50%", force3D: true });

      gsap
        .timeline({ defaults: { ease: "power4.out" } })
        .to(heroCopy, {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 1.2,
          stagger: 0.12
        })
        .to(
          "[data-hero-data-panel]",
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 1,
            stagger: 0.1
          },
          "-=0.72"
        );

      gsap.to(progressRef.current, {
        value: 1,
        ease: "none",
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "bottom top",
          scrub: 1.1
        }
      });

      gsap.to("[data-construction-grid]", {
        y: -42,
        ease: "none",
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "bottom top",
          scrub: 1.4
        }
      });

      gsap.utils.toArray<HTMLElement>("[data-construction-reveal]").forEach((item, index) => {
        gsap.to(item, {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.92,
          delay: Math.min(index * 0.035, 0.18),
          ease: "power3.out",
          scrollTrigger: {
            trigger: item,
            start: "top 84%",
            once: true
          }
        });
      });

      gsap.to("[data-timeline-progress]", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: "[data-execution-timeline]",
          start: "top 72%",
          end: "bottom 62%",
          scrub: 1
        }
      });

      timelineSteps.forEach((step, index) => {
        gsap.to(step, {
          opacity: 1,
          y: 0,
          duration: 0.75,
          delay: index * 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: "[data-execution-timeline]",
            start: "top 72%",
            once: true
          }
        });
      });
    }, root);

    const refreshId = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(refreshId);
      context.revert();
    };
  }, [lenis, reduceMotion]);

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    pointerRef.current.x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
    pointerRef.current.y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
  };

  const handlePointerLeave = () => {
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
  };

  return (
    <article
      ref={rootRef}
      className="relative isolate overflow-hidden bg-[#fffdf8] text-[#111111]"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <section
        ref={heroRef}
        className="relative isolate min-h-[100svh] overflow-hidden bg-[#fffdf8] px-5 pb-10 pt-28 md:px-8 md:pt-32"
      >
        <div
          data-construction-grid
          className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgba(17,17,17,0.55)_1px,transparent_1px),linear-gradient(90deg,rgba(17,17,17,0.5)_1px,transparent_1px)] [background-size:74px_74px]"
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[linear-gradient(180deg,#fffdf8_0%,rgba(255,253,248,0)_100%)]" />
        <div className="pointer-events-none absolute inset-y-0 left-0 z-[2] w-full bg-[linear-gradient(90deg,#fffdf8_0%,rgba(255,253,248,0.98)_30%,rgba(255,253,248,0.56)_62%,rgba(255,253,248,0.16)_100%)] lg:w-[72%]" />

        <div className="absolute inset-x-0 bottom-0 top-[54%] z-[1] sm:top-[42%] lg:inset-y-0 lg:left-[42%] xl:left-[39%]">
          <ConstructionHeroScene pointerRef={pointerRef} progressRef={progressRef} reduceMotion={Boolean(reduceMotion)} />
        </div>

        <div className="relative z-10 mx-auto flex min-h-[calc(100svh-9.5rem)] max-w-[1440px] items-center">
          <div className="max-w-[44rem] py-14 md:py-20">
            <p
              data-construction-hero-copy
              className="text-[0.72rem] font-semibold uppercase leading-none tracking-[0.28em] text-[#9a7428] md:text-[0.78rem]"
            >
              Construction Division
            </p>
            <h1
              data-construction-hero-copy
              className="mt-6 font-display text-6xl font-semibold leading-[0.9] tracking-normal text-[#101010] md:text-8xl xl:text-[7.25rem]"
            >
              Built Through Precision
              <span className="block text-[#B88A44] [text-shadow:0_12px_36px_rgba(184,138,68,0.18)]">
                And Execution.
              </span>
            </h1>
            <p
              data-construction-hero-copy
              className="mt-7 max-w-[40rem] text-base font-medium leading-8 text-[#5e5a52] md:text-lg"
            >
              Delivering infrastructure, commercial and residential projects through disciplined planning, engineering
              expertise and operational excellence.
            </p>
            <div data-construction-hero-copy className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/book-consultation"
                className="group inline-flex min-h-12 items-center justify-center gap-3 rounded-[4px] border border-[#111111] bg-[#111111] px-6 text-[0.76rem] font-semibold uppercase tracking-[0.16em] text-white transition duration-300 hover:-translate-y-0.5 hover:border-[#9a7428] hover:bg-[#191713]"
              >
                Start Your Project
                <ArrowRight className="h-4 w-4 transition duration-300 group-hover:translate-x-1" />
              </Link>
              <Link
                href="#construction-projects"
                className="group inline-flex min-h-12 items-center justify-center gap-3 rounded-[4px] border border-[#c8b47a] bg-white/70 px-6 text-[0.76rem] font-semibold uppercase tracking-[0.16em] text-[#111111] backdrop-blur-md transition duration-300 hover:-translate-y-0.5 hover:border-[#9a7428] hover:bg-white"
              >
                View Projects
                <Building2 className="h-4 w-4 transition duration-300 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-8 right-5 z-10 hidden w-[19rem] gap-3 lg:grid">
          {[
            ["Site Control", "Live"],
            ["Structural Grid", "42 floors"],
            ["Delivery Phase", "Engineering"]
          ].map(([label, value]) => (
            <div
              key={label}
              data-hero-data-panel
              className="translate-y-4 rounded-[6px] border border-[#d6b45f]/34 bg-white/58 px-4 py-3 opacity-0 shadow-[0_18px_54px_rgba(38,31,21,0.08)] backdrop-blur-xl"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-[#7d7468]">{label}</span>
                <span className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-[#9a7428]">{value}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="construction-expertise" className="relative bg-[#fffdf8] px-5 py-20 md:px-8 lg:py-28">
        <div className="mx-auto max-w-[1240px]">
          <div data-construction-reveal className="max-w-[38rem]">
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-[#9a7428]">Core Expertise</p>
            <h2 className="mt-5 font-display text-5xl font-semibold leading-[0.95] tracking-normal text-[#111111] md:text-7xl">
              Built around the work that matters.
            </h2>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {expertiseCards.map(({ title, description, Icon }, index) => (
              <motion.article
                key={title}
                data-construction-reveal
                initial={false}
                whileHover={{ y: -10, rotateX: -2.5, rotateY: index === 1 ? 0 : index === 0 ? 2 : -2 }}
                transition={{ duration: 0.42, ease }}
                className="group min-h-[18rem] rounded-[8px] border border-[#d6b45f]/24 bg-white/72 p-7 shadow-[0_24px_80px_rgba(37,31,23,0.07)] backdrop-blur-xl [transform-style:preserve-3d]"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-[6px] border border-[#d6b45f]/38 bg-[#fffaf0] text-[#9a7428] transition duration-300 group-hover:border-[#9a7428]/70 group-hover:bg-[#111111] group-hover:text-[#d6b45f]">
                  <Icon className="h-5 w-5" strokeWidth={1.8} />
                </div>
                <h3 className="mt-10 font-display text-3xl font-semibold leading-none tracking-normal text-[#111111] md:text-4xl">
                  {title}
                </h3>
                <p className="mt-5 max-w-[18rem] text-sm font-medium leading-7 text-[#665f55]">{description}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section id="construction-projects" className="relative bg-[#fbfaf7] px-5 py-20 md:px-8 lg:py-28">
        <div className="mx-auto max-w-[1380px]">
          <div data-construction-reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-[#9a7428]">Featured Projects</p>
              <h2 className="mt-5 font-display text-5xl font-semibold leading-[0.95] tracking-normal text-[#111111] md:text-7xl">
                Selected delivery work.
              </h2>
            </div>
            <p className="max-w-[22rem] text-sm font-medium leading-7 text-[#6a6258]">
              A concise view of active construction capabilities across asset classes.
            </p>
          </div>

          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {featuredProjects.map((project) => (
              <Link
                key={project.name}
                href="/our-projects"
                data-construction-reveal
                className="group relative block min-h-[30rem] overflow-hidden rounded-[8px] border border-[#d6b45f]/22 bg-[#111111] shadow-[0_24px_90px_rgba(26,21,14,0.12)]"
              >
                <Image
                  src={project.image}
                  alt={`${project.name} construction project`}
                  fill
                  sizes="(min-width: 1024px) 33vw, 100vw"
                  className="object-cover transition duration-700 ease-out group-hover:scale-[1.045]"
                />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.08)_0%,rgba(0,0,0,0.18)_44%,rgba(0,0,0,0.76)_100%)] transition duration-500 group-hover:bg-[linear-gradient(180deg,rgba(0,0,0,0.02)_0%,rgba(0,0,0,0.16)_42%,rgba(0,0,0,0.84)_100%)]" />
                <div className="absolute left-6 right-6 top-6 flex items-center justify-between">
                  <span className="rounded-[4px] border border-white/18 bg-white/12 px-3 py-2 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-white/86 backdrop-blur-md">
                    {project.category}
                  </span>
                  <ArrowRight className="h-5 w-5 text-[#d6b45f] opacity-0 transition duration-300 group-hover:translate-x-1 group-hover:opacity-100" />
                </div>
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <h3 className="font-display text-4xl font-semibold leading-none tracking-normal text-white md:text-5xl">
                    {project.name}
                  </h3>
                  <p className="mt-4 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[#d6b45f]">
                    {project.location}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section
        data-execution-timeline
        className="relative overflow-hidden bg-[#fffdf8] px-5 py-20 md:px-8 lg:py-28"
      >
        <div className="mx-auto max-w-[1180px]">
          <div data-construction-reveal className="max-w-[42rem]">
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-[#9a7428]">
              Project Execution Timeline
            </p>
            <h2 className="mt-5 font-display text-5xl font-semibold leading-[0.95] tracking-normal text-[#111111] md:text-7xl">
              Clear from first plan to final handover.
            </h2>
          </div>

          <div className="mt-14 overflow-x-auto pb-4">
            <div className="relative min-w-[720px] px-3 py-8">
              <div className="absolute left-8 right-8 top-[3.1rem] h-px bg-[#d9c99b]" />
              <div
                data-timeline-progress
                className="absolute left-8 right-8 top-[3.1rem] h-px origin-left scale-x-0 bg-[#9a7428]"
              />
              <div className="grid grid-cols-4 gap-6">
                {executionSteps.map((step, index) => (
                  <div key={step} data-timeline-step className="relative">
                    <div className="flex items-center gap-4">
                      <span className="flex h-9 w-9 items-center justify-center rounded-[4px] border border-[#9a7428]/44 bg-[#fffaf0] text-[0.72rem] font-semibold text-[#9a7428] shadow-[0_10px_30px_rgba(154,116,40,0.12)]">
                        0{index + 1}
                      </span>
                      {index < executionSteps.length - 1 ? <ArrowRight className="h-4 w-4 text-[#b79a53]" /> : null}
                    </div>
                    <h3 className="mt-8 font-display text-4xl font-semibold leading-none tracking-normal text-[#111111]">
                      {step}
                    </h3>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative isolate overflow-hidden bg-[#fbfaf7] px-5 py-24 md:px-8 lg:py-32">
        <div className="pointer-events-none absolute inset-0 opacity-[0.08] [background-image:linear-gradient(rgba(17,17,17,0.45)_1px,transparent_1px),linear-gradient(90deg,rgba(17,17,17,0.42)_1px,transparent_1px)] [background-size:88px_88px]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(154,116,40,0.55),transparent)]" />
        <div
          data-construction-reveal
          className="relative z-10 mx-auto flex min-h-[36rem] max-w-[1180px] flex-col items-start justify-center"
        >
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-[6px] border border-[#d6b45f]/42 bg-white text-[#9a7428] shadow-[0_18px_54px_rgba(37,31,23,0.08)]">
            <Factory className="h-5 w-5" strokeWidth={1.8} />
          </div>
          <h2 className="mt-8 max-w-[58rem] font-display text-5xl font-semibold leading-[0.95] tracking-normal text-[#111111] md:text-7xl">
            Ready To Build With Confidence?
          </h2>
          <p className="mt-6 max-w-[40rem] text-base font-medium leading-8 text-[#5f594f] md:text-lg">
            Partner with a construction team focused on precision, quality and long-term value.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/book-consultation"
              className="group inline-flex min-h-12 items-center justify-center gap-3 rounded-[4px] border border-[#111111] bg-[#111111] px-6 text-[0.76rem] font-semibold uppercase tracking-[0.16em] text-white transition duration-300 hover:-translate-y-0.5 hover:border-[#9a7428] hover:bg-[#191713]"
            >
              Schedule Consultation
              <CalendarCheck className="h-4 w-4 transition duration-300 group-hover:rotate-6" />
            </Link>
            <Link
              href="/contact"
              className="group inline-flex min-h-12 items-center justify-center gap-3 rounded-[4px] border border-[#c8b47a] bg-white/70 px-6 text-[0.76rem] font-semibold uppercase tracking-[0.16em] text-[#111111] backdrop-blur-md transition duration-300 hover:-translate-y-0.5 hover:border-[#9a7428] hover:bg-white"
            >
              Contact Team
              <ArrowRight className="h-4 w-4 transition duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
          <CompanyContactPanel mode="consultation" tone="transparent" compact className="mt-6 max-w-4xl" />
        </div>
      </section>
    </article>
  );
}

function HeroSceneFallback() {
  return (
    <div className="h-full w-full">
      <div className="absolute inset-0 opacity-[0.14] [background-image:linear-gradient(rgba(154,116,40,0.45)_1px,transparent_1px),linear-gradient(90deg,rgba(154,116,40,0.4)_1px,transparent_1px)] [background-size:54px_54px]" />
    </div>
  );
}

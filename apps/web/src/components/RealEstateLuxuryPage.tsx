"use client";

import { Suspense, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Float, Html, OrbitControls } from "@react-three/drei";
import { motion, useReducedMotion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CalendarCheck,
  IndianRupee,
  Landmark,
  MapPin,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  type LucideIcon
} from "lucide-react";
import Link from "next/link";
import * as THREE from "three";
import { CompanyContactPanel } from "@/components/CompanyContactPanel";

gsap.registerPlugin(ScrollTrigger);

const ease = [0.22, 1, 0.36, 1] as const;

const investmentFocus: {
  title: string;
  eyebrow: string;
  body: string;
  Icon: LucideIcon;
}[] = [
  {
    title: "Residential Properties",
    eyebrow: "Private Living",
    body: "Curated homes positioned around lifestyle, scarcity and resale strength.",
    Icon: Building2
  },
  {
    title: "Commercial Assets",
    eyebrow: "Income Grade",
    body: "Prime business environments selected for visibility, access and tenant demand.",
    Icon: Landmark
  },
  {
    title: "Investment Opportunities",
    eyebrow: "Portfolio Growth",
    body: "Structured opportunities evaluated for risk, timing and long-term value.",
    Icon: TrendingUp
  }
];

const featuredProperties = [
  {
    name: "Aurelia Residences",
    type: "Residential Tower",
    location: "Dubai Marina",
    price: "From INR 15 Cr",
    image: "/visualization/gallery-exterior.webp"
  },
  {
    name: "The Glass House",
    type: "Private Villa",
    location: "Palm Jumeirah",
    price: "From INR 35 Cr",
    image: "/services/showcase-real-estate-4k.jpg"
  },
  {
    name: "Meridian Square",
    type: "Commercial Asset",
    location: "Business Bay",
    price: "From INR 8.1 Cr",
    image: "/visualization/gallery-lobby.webp"
  }
];

const advantages = [
  {
    index: "01",
    title: "Verified Opportunities",
    body: "Every opportunity is reviewed for documentation, positioning and transaction readiness."
  },
  {
    index: "02",
    title: "Strategic Locations",
    body: "We prioritize corridors with resilient demand, connectivity and long-range relevance."
  },
  {
    index: "03",
    title: "Long-Term Value",
    body: "Recommendations are shaped around durability, liquidity and portfolio contribution."
  }
];

type BuildingZone = "residential" | "commercial" | "amenity";

const zoneDetails: Record<BuildingZone, { title: string; value: string; position: [number, number, number] }> = {
  residential: {
    title: "Residential Yield",
    value: "7.4% target",
    position: [-1.95, 3.15, 0]
  },
  commercial: {
    title: "Lease Demand",
    value: "Prime corridor",
    position: [1.95, 1.85, 0]
  },
  amenity: {
    title: "Capital Horizon",
    value: "5 to 7 years",
    position: [0, 4.25, 0]
  }
};

function LuxuryButton({
  href,
  children,
  variant = "dark"
}: {
  href: string;
  children: ReactNode;
  variant?: "dark" | "light";
}) {
  return (
    <Link
      href={href}
      className={[
        "group inline-flex min-h-12 items-center justify-center gap-2 rounded-[8px] border px-5 py-3 text-[0.78rem] font-semibold uppercase tracking-[0.16em] transition duration-500",
        variant === "dark"
          ? "border-[#15110d] bg-[#15110d] text-white shadow-[0_18px_50px_rgba(25,20,15,0.18)] hover:-translate-y-1 hover:border-[#c8a85c] hover:bg-[#201912] hover:shadow-[0_26px_70px_rgba(25,20,15,0.22)]"
          : "border-[#d6c095] bg-white/70 text-[#15110d] shadow-[0_16px_42px_rgba(50,37,22,0.07)] hover:-translate-y-1 hover:border-[#b38b3b] hover:bg-white"
      ].join(" ")}
    >
      <span>{children}</span>
      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={1.7} />
    </Link>
  );
}

function SectionHeading({
  eyebrow,
  title,
  align = "left",
  tone = "light"
}: {
  eyebrow: string;
  title: string;
  align?: "left" | "center";
  tone?: "light" | "dark";
}) {
  return (
    <div data-real-reveal className={align === "center" ? "mx-auto max-w-[48rem] text-center" : "max-w-[48rem]"}>
      <p
        className={[
          "text-[0.72rem] font-semibold uppercase tracking-[0.24em]",
          tone === "dark" ? "text-[#d8b765]" : "text-[#9d742a]",
          align === "center" ? "justify-center" : "",
          "flex items-center gap-4"
        ].join(" ")}
      >
        {align === "left" ? <span className={["h-px w-10", tone === "dark" ? "bg-[#d8b765]" : "bg-[#c8a85c]"].join(" ")} /> : null}
        {eyebrow}
      </p>
      <h2
        className={[
          "mt-5 font-display text-[clamp(2.75rem,5vw,5.9rem)] font-semibold leading-[0.92] tracking-[0]",
          tone === "dark" ? "text-[#fffaf0]" : "text-[#15110d]"
        ].join(" ")}
      >
        {title}
      </h2>
    </div>
  );
}

function HeroShowcase() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 36, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 1.05, delay: 0.24, ease }}
      className="relative min-h-[34rem] overflow-hidden rounded-[8px] border border-[#e5d6b5] bg-white shadow-[0_34px_120px_rgba(50,37,22,0.12)] md:min-h-[42rem]"
    >
      <div className="absolute inset-0 bg-[#f8f4eb]" />
      <img
        data-real-hero-image
        src="/visualization/gallery-exterior.webp"
        alt="Luxury modern residence with architectural pool and stone facade"
        className="absolute inset-0 h-[110%] w-full object-cover"
      />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.04),rgba(255,255,255,0.78)),linear-gradient(90deg,rgba(255,255,255,0.32),transparent_42%,rgba(0,0,0,0.12))]" />
      <div className="absolute inset-x-6 top-6 flex items-center justify-between text-[#fffaf0]">
        <span className="rounded-full border border-white/30 bg-black/20 px-4 py-2 text-[0.64rem] font-semibold uppercase tracking-[0.18em] backdrop-blur-xl">
          Private Portfolio
        </span>
        <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-white/20 text-white backdrop-blur-xl">
          <ArrowUpRight className="h-4 w-4" strokeWidth={1.7} />
        </span>
      </div>

      <motion.div
        data-real-float-card
        animate={{ y: [0, -12, 0] }}
        transition={{ duration: 8.2, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-6 left-6 right-6 rounded-[8px] border border-white/68 bg-white/80 p-5 text-[#15110d] shadow-[0_24px_74px_rgba(50,37,22,0.16)] backdrop-blur-2xl md:left-auto md:w-[22rem]"
      >
        <p className="text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-[#9d742a]">Featured Asset</p>
        <h3 className="mt-3 font-display text-[2.3rem] font-semibold leading-none tracking-[0]">Aurelia Residences</h3>
        <div className="mt-5 grid grid-cols-3 divide-x divide-[#d7c39b] border-t border-[#d7c39b] pt-4">
          {[
            ["Type", "Tower"],
            ["Market", "Dubai"],
            ["Entry", "INR 15 Cr"]
          ].map(([label, value]) => (
            <div key={label} className="px-3 first:pl-0 last:pr-0">
              <p className="text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-[#8d8070]">{label}</p>
              <p className="mt-1 text-[0.9rem] font-semibold text-[#15110d]">{value}</p>
            </div>
          ))}
        </div>
      </motion.div>

      <motion.div
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 9.5, repeat: Infinity, ease: "easeInOut" }}
        className="absolute right-5 top-[38%] hidden rounded-[8px] border border-white/58 bg-[#15110d]/70 px-4 py-3 text-white shadow-[0_18px_54px_rgba(0,0,0,0.22)] backdrop-blur-xl lg:block"
      >
        <p className="text-[0.58rem] font-semibold uppercase tracking-[0.18em] text-[#e4c77c]">Projected Yield</p>
        <p className="mt-1 text-[1.2rem] font-semibold">7.4%</p>
      </motion.div>
    </motion.div>
  );
}

function ZoneMesh({
  id,
  hovered,
  setHovered,
  position,
  scale,
  color
}: {
  id: BuildingZone;
  hovered: BuildingZone | null;
  setHovered: (value: BuildingZone | null) => void;
  position: [number, number, number];
  scale: [number, number, number];
  color: string;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const active = hovered === id;

  useFrame(() => {
    if (!meshRef.current) return;
    const target = new THREE.Vector3(scale[0] * (active ? 1.035 : 1), scale[1] * (active ? 1.015 : 1), scale[2] * (active ? 1.035 : 1));
    meshRef.current.scale.lerp(target, 0.08);
  });

  return (
    <mesh
      ref={meshRef}
      position={position}
      scale={scale}
      castShadow={false}
      receiveShadow={false}
      onPointerOver={(event) => {
        event.stopPropagation();
        setHovered(id);
      }}
      onPointerOut={() => setHovered(null)}
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshPhysicalMaterial
        color={active ? "#d9b765" : color}
        roughness={0.28}
        metalness={0.16}
        transmission={0.08}
        transparent
        opacity={active ? 0.96 : 0.88}
      />
    </mesh>
  );
}

function WindowGrid() {
  const windows = useMemo(
    () =>
      Array.from({ length: 11 }, (_, floor) =>
        Array.from({ length: 4 }, (_, column) => ({
          key: `${floor}-${column}`,
          position: [-0.48 + column * 0.32, 0.58 + floor * 0.28, 0.436] as [number, number, number]
        }))
      ).flat(),
    []
  );

  return (
    <group position={[0, 0, 0]}>
      {windows.map((item) => (
        <mesh key={item.key} position={item.position} scale={[0.13, 0.045, 0.012]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#fff3cc" emissive="#c8a85c" emissiveIntensity={0.36} roughness={0.42} />
        </mesh>
      ))}
    </group>
  );
}

function LuxuryBuildingModel({ reduceMotion }: { reduceMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState<BuildingZone | null>("residential");
  const activeZone = hovered ?? "residential";

  useFrame(({ clock }) => {
    if (!groupRef.current || reduceMotion) return;
    groupRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.18) * 0.08 - 0.22;
    groupRef.current.position.y = Math.sin(clock.elapsedTime * 0.42) * 0.045;
  });

  return (
    <group ref={groupRef} position={[0, -0.62, 0]} rotation={[0, -0.22, 0]}>
      <Float speed={reduceMotion ? 0 : 1.2} rotationIntensity={reduceMotion ? 0 : 0.16} floatIntensity={reduceMotion ? 0 : 0.28}>
        <group>
          <mesh position={[0, -0.08, 0]} scale={[3.9, 0.18, 2.5]} receiveShadow>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#f4eee2" roughness={0.44} metalness={0.08} />
          </mesh>

          <ZoneMesh
            id="commercial"
            hovered={hovered}
            setHovered={setHovered}
            position={[-0.92, 0.52, 0.02]}
            scale={[1.3, 1.06, 1.08]}
            color="#d8d1c3"
          />
          <ZoneMesh
            id="residential"
            hovered={hovered}
            setHovered={setHovered}
            position={[0, 1.9, 0]}
            scale={[1.22, 3.7, 0.86]}
            color="#eef0eb"
          />
          <ZoneMesh
            id="amenity"
            hovered={hovered}
            setHovered={setHovered}
            position={[1.02, 1.32, -0.08]}
            scale={[1.06, 2.42, 0.78]}
            color="#e7e1d7"
          />

          <WindowGrid />

          {[0.52, 1.05, 1.58, 2.11, 2.64, 3.17].map((height) => (
            <mesh key={height} position={[0, height, 0.455]} scale={[1.34, 0.018, 0.045]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color="#c8a85c" emissive="#9d742a" emissiveIntensity={0.14} roughness={0.34} />
            </mesh>
          ))}

          <mesh position={[0, 3.86, 0]} scale={[1.48, 0.13, 1.02]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#15110d" roughness={0.38} metalness={0.28} />
          </mesh>

          <mesh position={[-0.1, 0.08, 1.12]} scale={[2.8, 0.025, 0.08]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#d8b765" emissive="#b38b3b" emissiveIntensity={0.16} roughness={0.34} />
          </mesh>

          <Html position={zoneDetails[activeZone].position} center distanceFactor={7.2} className="pointer-events-none">
            <div className="min-w-[9.5rem] rounded-[8px] border border-[#d7bd7a]/60 bg-white/88 px-4 py-3 text-[#15110d] shadow-[0_18px_50px_rgba(30,24,18,0.16)] backdrop-blur-xl">
              <p className="text-[0.54rem] font-semibold uppercase tracking-[0.18em] text-[#9d742a]">{zoneDetails[activeZone].title}</p>
              <p className="mt-1 text-[0.92rem] font-semibold">{zoneDetails[activeZone].value}</p>
            </div>
          </Html>
        </group>
      </Float>
    </group>
  );
}

function PropertyExperience3D() {
  const reduceMotion = Boolean(useReducedMotion());

  return (
    <div className="relative h-[36rem] overflow-hidden rounded-[8px] border border-[#ded0ad] bg-[#f8f5ee] shadow-[0_34px_120px_rgba(50,37,22,0.1)] lg:h-[46rem]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_8%,rgba(200,168,92,0.2),transparent_28rem),linear-gradient(180deg,#fffdf8,#f3ebde)]" />
      <div className="pointer-events-none absolute inset-0 opacity-[0.18] [background-image:linear-gradient(rgba(78,61,36,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(78,61,36,0.1)_1px,transparent_1px)] [background-size:72px_72px]" />
      <Canvas
        className="relative z-10 h-full w-full"
        camera={{ position: [4.6, 3.1, 7.2], fov: 38 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <color attach="background" args={["#f8f5ee"]} />
        <fog attach="fog" args={["#f8f5ee", 9, 16]} />
        <ambientLight intensity={0.85} />
        <directionalLight position={[4.8, 6, 4]} intensity={2.15} color="#fff4d2" />
        <pointLight position={[-3.6, 2.2, 4.4]} intensity={1.25} color="#d8b765" />
        <Suspense fallback={null}>
          <LuxuryBuildingModel reduceMotion={reduceMotion} />
          <ContactShadows position={[0, -0.74, 0]} opacity={0.18} scale={8} blur={2.8} far={3.2} />
        </Suspense>
        <OrbitControls
          enablePan={false}
          enableZoom={false}
          autoRotate={!reduceMotion}
          autoRotateSpeed={0.32}
          minPolarAngle={Math.PI / 3.4}
          maxPolarAngle={Math.PI / 2.08}
        />
      </Canvas>

      <div className="pointer-events-none absolute left-5 top-5 z-20 rounded-[8px] border border-[#dac58d]/70 bg-white/76 px-4 py-3 text-[#15110d] shadow-[0_18px_50px_rgba(50,37,22,0.1)] backdrop-blur-xl">
        <p className="text-[0.56rem] font-semibold uppercase tracking-[0.2em] text-[#9d742a]">Asset View</p>
        <p className="mt-1 font-display text-[1.55rem] font-semibold leading-none">Interactive Model</p>
      </div>

      <div className="absolute bottom-5 left-5 right-5 z-20 grid gap-3 md:grid-cols-3">
        {[
          ["Target Yield", "7.4%"],
          ["Hold Period", "5 to 7Y"],
          ["Asset Grade", "Prime"]
        ].map(([label, value]) => (
          <div
            key={label}
            className="rounded-[8px] border border-white/70 bg-white/76 px-4 py-3 text-[#15110d] shadow-[0_18px_50px_rgba(50,37,22,0.1)] backdrop-blur-xl"
          >
            <p className="text-[0.56rem] font-semibold uppercase tracking-[0.18em] text-[#8d8070]">{label}</p>
            <p className="mt-1 text-[1.05rem] font-semibold">{value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RealEstateLuxuryPage() {
  const rootRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    if (reduceMotion) {
      gsap.set(root.querySelectorAll("[data-real-reveal]"), { autoAlpha: 1, y: 0, filter: "blur(0px)" });
      return;
    }

    const context = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-real-reveal]").forEach((element, index) => {
        gsap.fromTo(
          element,
          { autoAlpha: 0, y: 42, filter: "blur(8px)" },
          {
            autoAlpha: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 0.95,
            delay: (index % 4) * 0.04,
            ease: "power3.out",
            scrollTrigger: {
              trigger: element,
              start: "top 86%"
            }
          }
        );
      });

      gsap.to("[data-real-hero-image]", {
        yPercent: -8,
        scale: 1.045,
        ease: "none",
        scrollTrigger: {
          trigger: "[data-real-hero]",
          start: "top top",
          end: "bottom top",
          scrub: 0.8
        }
      });

      gsap.to("[data-real-float-card]", {
        yPercent: -10,
        ease: "none",
        scrollTrigger: {
          trigger: "[data-real-hero]",
          start: "top top",
          end: "bottom top",
          scrub: 0.9
        }
      });

      gsap.utils.toArray<HTMLElement>("[data-property-image]").forEach((image) => {
        gsap.to(image, {
          yPercent: -7,
          scale: 1.08,
          ease: "none",
          scrollTrigger: {
            trigger: image,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.65
          }
        });
      });
    }, root);

    const refreshId = window.requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      window.cancelAnimationFrame(refreshId);
      context.revert();
    };
  }, [reduceMotion]);

  return (
    <article ref={rootRef} className="relative isolate overflow-hidden bg-[#fffdf8] font-sans text-[#15110d]">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0 opacity-[0.3] [background-image:linear-gradient(rgba(64,49,30,0.045)_1px,transparent_1px),linear-gradient(90deg,rgba(64,49,30,0.04)_1px,transparent_1px)] [background-size:96px_96px]"
      />

      <section
        data-real-hero
        className="relative z-10 flex min-h-[100svh] items-center px-5 pb-20 pt-32 sm:px-6 md:px-8 lg:pb-24 lg:pt-36 xl:px-12"
      >
        <div className="mx-auto grid w-full max-w-[1440px] gap-12 lg:grid-cols-[0.86fr_1.14fr] lg:items-center lg:gap-16">
          <div className="max-w-[45rem]">
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.72, ease }}
              className="flex items-center gap-4 text-[0.72rem] font-semibold uppercase tracking-[0.28em] text-[#9d742a]"
            >
              <span className="h-px w-12 bg-[#c8a85c]" />
              Real Estate Division
            </motion.p>
            <h1 className="mt-8 font-display text-[clamp(4rem,8vw,8.35rem)] font-semibold leading-[0.85] tracking-[0] text-[#15110d]">
              <motion.span
                initial={{ opacity: 0, y: 46, filter: "blur(10px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 1.05, delay: 0.08, ease }}
                className="block"
              >
                Invest In
              </motion.span>
              <motion.span
                initial={{ opacity: 0, y: 46, filter: "blur(10px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 1.05, delay: 0.18, ease }}
                className="block text-[#9d742a]"
              >
                Exceptional Spaces.
              </motion.span>
            </h1>
            <motion.p
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.88, delay: 0.34, ease }}
              className="mt-8 max-w-[38rem] text-[1.02rem] font-medium leading-8 text-[#5f564a] md:text-[1.12rem] md:leading-9"
            >
              Discover premium residential, commercial and investment opportunities designed for long-term value and
              growth.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.86, delay: 0.46, ease }}
              className="mt-10 flex flex-col gap-3 sm:flex-row"
            >
              <LuxuryButton href="#featured-properties">Explore Properties</LuxuryButton>
              <LuxuryButton href="/book-consultation" variant="light">
                Schedule Consultation
              </LuxuryButton>
            </motion.div>
          </div>

          <HeroShowcase />
        </div>
      </section>

      <section className="relative z-10 px-5 py-20 sm:px-6 md:px-8 lg:py-28 xl:px-12">
        <div className="mx-auto max-w-[1360px]">
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
            <SectionHeading eyebrow="Investment Focus" title="Three clear paths into premium real estate." />
            <p data-real-reveal className="max-w-[36rem] text-[1rem] font-medium leading-8 text-[#63594d] lg:justify-self-end">
              A focused portfolio view for clients seeking curated exposure without a crowded listing experience.
            </p>
          </div>

          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {investmentFocus.map((item, index) => (
              <motion.article
                key={item.title}
                data-real-reveal
                whileHover={{ y: -10 }}
                transition={{ duration: 0.45, ease }}
                className="group relative min-h-[20rem] overflow-hidden rounded-[8px] border border-[#e2d4b6] bg-white/78 p-6 shadow-[0_22px_80px_rgba(50,37,22,0.07)] backdrop-blur-xl"
              >
                <span className="absolute inset-x-6 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(200,168,92,0.82),transparent)] opacity-70" />
                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-[8px] border border-[#d8c39b] bg-[#fffaf0] text-[#9d742a] transition duration-500 group-hover:border-[#b38b3b] group-hover:bg-[#15110d] group-hover:text-[#e4c77c]">
                    <item.Icon className="h-5 w-5" strokeWidth={1.7} />
                  </div>
                  <span className="font-display text-[2.65rem] font-semibold leading-none text-[#eadfc9]">0{index + 1}</span>
                </div>
                <p className="mt-10 text-[0.64rem] font-semibold uppercase tracking-[0.22em] text-[#9d742a]">{item.eyebrow}</p>
                <h3 className="mt-4 font-display text-[2.35rem] font-semibold leading-[0.96] tracking-[0] text-[#15110d]">
                  {item.title}
                </h3>
                <p className="mt-5 text-[0.95rem] font-medium leading-7 text-[#665d51]">{item.body}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section id="featured-properties" className="relative z-10 bg-[#f8f4eb] px-5 py-20 sm:px-6 md:px-8 lg:py-28 xl:px-12">
        <div className="mx-auto max-w-[1360px]">
          <SectionHeading eyebrow="Featured Properties" title="Curated assets with architectural presence." />

          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {featuredProperties.map((property) => (
              <motion.article
                key={property.name}
                data-real-reveal
                whileHover={{ y: -8 }}
                transition={{ duration: 0.45, ease }}
                className="group overflow-hidden rounded-[8px] border border-[#e0d0ad] bg-white shadow-[0_24px_86px_rgba(50,37,22,0.08)]"
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-[#ede5d6]">
                  <img
                    data-property-image
                    src={property.image}
                    alt={`${property.name} premium property`}
                    className="h-[112%] w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_40%,rgba(0,0,0,0.42))]" />
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white">
                    <span className="rounded-full border border-white/36 bg-white/16 px-3 py-1.5 text-[0.58rem] font-semibold uppercase tracking-[0.18em] backdrop-blur-xl">
                      {property.type}
                    </span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/34 bg-white/16 backdrop-blur-xl">
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.7} />
                    </span>
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-display text-[2rem] font-semibold leading-none tracking-[0] text-[#15110d]">{property.name}</h3>
                  <div className="mt-5 grid gap-3 border-t border-[#dfcfaa] pt-4">
                    <div className="flex items-center justify-between gap-4 text-[0.9rem] font-medium text-[#665d51]">
                      <span className="inline-flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-[#9d742a]" strokeWidth={1.7} />
                        {property.location}
                      </span>
                      <span className="font-semibold text-[#15110d]">{property.price}</span>
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section className="relative z-10 px-5 py-20 sm:px-6 md:px-8 lg:py-32 xl:px-12">
        <div className="mx-auto grid max-w-[1360px] gap-12 lg:grid-cols-[0.42fr_0.58fr] lg:items-center">
          <div data-real-reveal className="max-w-[33rem]">
            <p className="flex items-center gap-4 text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-[#9d742a]">
              <span className="h-px w-10 bg-[#c8a85c]" />
              Property Experience
            </p>
            <h2 className="mt-5 font-display text-[clamp(2.9rem,5vw,5.9rem)] font-semibold leading-[0.9] tracking-[0] text-[#15110d]">
              Explore value through an architectural asset model.
            </h2>
            <p className="mt-7 text-[1rem] font-medium leading-8 text-[#62594f]">
              An interactive presentation layer for reviewing asset composition, market positioning and investment
              signals in one refined view.
            </p>
            <div className="mt-8 grid gap-3">
              {[
                ["Residential stack", "Premium unit mix"],
                ["Commercial base", "Income frontage"],
                ["Amenity layer", "Retention value"]
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between border-b border-[#e2d2af] py-3">
                  <span className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#8d8070]">{label}</span>
                  <span className="text-[0.92rem] font-semibold text-[#15110d]">{value}</span>
                </div>
              ))}
            </div>
          </div>

          <div data-real-reveal>
            <PropertyExperience3D />
          </div>
        </div>
      </section>

      <section className="relative z-10 bg-[#15110d] px-5 py-20 text-white sm:px-6 md:px-8 lg:py-28 xl:px-12">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_16%,rgba(200,168,92,0.22),transparent_28rem),linear-gradient(135deg,#15110d,#241b13)]" />
        <div className="relative mx-auto max-w-[1360px]">
          <SectionHeading eyebrow="Why Invest With Us" title="A disciplined path for high-value decisions." tone="dark" />
          <div className="mt-14 grid gap-px overflow-hidden rounded-[8px] border border-[#d8b765]/24 bg-[#d8b765]/24 md:grid-cols-3">
            {advantages.map((advantage) => (
              <article key={advantage.title} data-real-reveal className="bg-[#17120e]/92 p-7 backdrop-blur-xl md:min-h-[18rem]">
                <p className="font-display text-[3.2rem] font-semibold leading-none text-[#d8b765]">{advantage.index}</p>
                <h3 className="mt-9 font-display text-[2.2rem] font-semibold leading-none tracking-[0] text-[#fffaf0]">{advantage.title}</h3>
                <p className="mt-5 text-[0.96rem] font-medium leading-7 text-[#fffaf0]/72">{advantage.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="relative z-10 overflow-hidden px-5 py-20 sm:px-6 md:px-8 lg:py-32 xl:px-12">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(200,168,92,0.18),transparent_30rem),linear-gradient(180deg,#fffdf8,#f5ecdd)]" />
        <motion.div
          data-real-reveal
          className="relative mx-auto max-w-[1160px] overflow-hidden rounded-[8px] border border-[#ded0ad] bg-white/78 p-7 text-center shadow-[0_34px_120px_rgba(50,37,22,0.1)] backdrop-blur-xl md:p-12 lg:p-16"
        >
          <span className="pointer-events-none absolute inset-x-10 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(200,168,92,0.9),transparent)]" />
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[8px] border border-[#d8c39b] bg-[#fffaf0] text-[#9d742a]">
            <IndianRupee className="h-5 w-5" strokeWidth={1.7} />
          </div>
          <h2 className="mx-auto mt-7 max-w-[52rem] font-display text-[clamp(3rem,6vw,6.6rem)] font-semibold leading-[0.88] tracking-[0] text-[#15110d]">
            Find Your Next Investment Opportunity.
          </h2>
          <p className="mx-auto mt-7 max-w-[44rem] text-[1rem] font-medium leading-8 text-[#62594f] md:text-[1.08rem]">
            Explore curated real estate opportunities backed by strategic planning and long-term value creation.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <LuxuryButton href="/book-consultation">Book Consultation</LuxuryButton>
            <LuxuryButton href="/contact" variant="light">
              Contact Team
            </LuxuryButton>
          </div>
          <CompanyContactPanel mode="consultation" tone="transparent" compact className="mx-auto mt-6 max-w-4xl" />
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3 text-[0.64rem] font-semibold uppercase tracking-[0.18em] text-[#8d8070]">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#9d742a]" strokeWidth={1.7} />
              Verified
            </span>
            <span className="h-px w-8 bg-[#d8c39b]" />
            <span className="inline-flex items-center gap-2">
              <CalendarCheck className="h-4 w-4 text-[#9d742a]" strokeWidth={1.7} />
              Private Consultation
            </span>
            <span className="h-px w-8 bg-[#d8c39b]" />
            <span className="inline-flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#9d742a]" strokeWidth={1.7} />
              Curated Access
            </span>
          </div>
        </motion.div>
      </section>
    </article>
  );
}

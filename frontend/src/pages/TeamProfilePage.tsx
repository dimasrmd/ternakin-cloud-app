import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AppShell from "@/components/AppShell";
import { useAuth } from "@/lib/auth";

type FocusCategory =
  | "Semua"
  | "Back-End & Arsitektur"
  | "Cloud Security & Analisis"
  | "Front-End & UI/UX"
  | "Cloud & DevOps";

interface TeamMember {
  slug: string;
  name: string;
  initials: string;
  nim: string;
  role: string;
  category: Exclude<FocusCategory, "Semua">;
  className: string;
  program: string;
  bio: string;
  contributions: string[];
  tugas12Focus: string;
  skills: string[];
  accentBg: string;
}

const MEMBER_PHOTO_MODULES = import.meta.glob<string>(
  "/src/assets/members/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}",
  { eager: true, import: "default" }
);

function resolveMemberPhoto(slug: string): string | null {
  const lowerSlug = slug.toLowerCase();
  for (const [filePath, url] of Object.entries(MEMBER_PHOTO_MODULES)) {
    const fileName = filePath.split("/").pop()?.toLowerCase() ?? "";
    const baseName = fileName.replace(/\.[^.]+$/, "");
    if (baseName === lowerSlug) {
      return url;
    }
  }
  return null;
}

const TEAM_MEMBERS: TeamMember[] = [
  {
    slug: "daffa",
    name: "Daffa Tsaqifna Fauztany",
    initials: "DF",
    nim: "103112400032",
    role: "Back-End Developer & Cloud Architect",
    category: "Back-End & Arsitektur",
    className: "IF-12-01",
    program: "Teknik Informatika",
    bio: "Merancang dan membangun layanan Back-End HTTP/JSON REST API untuk aplikasi Ternakin serta menyusun arsitektur Three-Tier Cloud dan kajian konseptual layanan PaaS.",
    contributions: [
      "Implementasi Back-End HTTP/JSON REST API (Python http.server + Auth & CORS)",
      "Perancangan arsitektur usulan Three-Tier Cloud AWS & justifikasi (Tugas 11)",
      "Analisis konseptual alasan kehadiran PaaS vs keterbatasan IaaS saja (Tugas 12 — Soal 5 P1 & P2)",
    ],
    tugas12Focus: "Soal 5 (P1 & P2) — Kajian PaaS vs IaaS",
    skills: ["Python API", "HTTP/JSON", "Three-Tier Cloud", "PaaS Architecture"],
    accentBg: "bg-[#18181b]",
  },
  {
    slug: "ariel",
    name: "Ariel Ahnaf Kusuma",
    initials: "AR",
    nim: "103112400050",
    role: "Cloud Architecture Analyst & Security",
    category: "Cloud Security & Analisis",
    className: "IF-12-01",
    program: "Teknik Informatika",
    bio: "Fokus pada evaluasi topologi infrastruktur cloud, identifikasi risiko arsitektur sistem terdistribusi, serta analisis mekanisme observabilitas dan keamanan firewall pada PaaS.",
    contributions: [
      "Pembuatan diagram arsitektur EC2 & analisis 3 permasalahan arsitektur awal (Tugas 11)",
      "Pemetaan fungsi jargon operasional Vercel (Firewall, Build/Runtime Logs, Observability, Analytics)",
      "Analisis urgensi visibilitas platform & dampak risiko tanpa fitur Firewall (Tugas 12 — Soal 3 & 4)",
    ],
    tugas12Focus: "Soal 3 & 4 — Jargon Vercel & Analisis Firewall",
    skills: ["Cloud Security", "Firewall & WAF", "Observability", "System Analysis"],
    accentBg: "bg-[#27272a]",
  },
  {
    slug: "keishin",
    name: "Keishin Naufa Alfaridzhi",
    initials: "KN",
    nim: "103112400061",
    role: "UI/UX Designer & Front-End Developer",
    category: "Front-End & UI/UX",
    className: "IF-12-01",
    program: "Teknik Informatika",
    bio: "Merancang sistem desain minimalis Ternakin, high-fidelity wireframe 11 halaman, implementasi antarmuka berbasis React + Tailwind CSS, serta publikasi front-end di platform PaaS Vercel.",
    contributions: [
      "Penyusunan tabel sistem desain & High-Fidelity Wireframe Ternakin (Tugas 9–11)",
      "Implementasi antarmuka Front-End React 19, TypeScript & Tailwind CSS v4",
      "Pembuatan halaman Profil Anggota Kelompok & deployment front-end ke Vercel (Tugas 12 — Soal 1 & 2)",
    ],
    tugas12Focus: "Soal 1 & 2 — Halaman Profil Anggota & Deploy Vercel",
    skills: ["React 19", "TypeScript", "Tailwind CSS", "UI/UX Design", "Vercel PaaS"],
    accentBg: "bg-[#3f3f46]",
  },
  {
    slug: "dimas",
    name: "Dimas Ramadhani",
    initials: "DR",
    nim: "103112400065",
    role: "Cloud Infrastructure & DevOps Engineer",
    category: "Cloud & DevOps",
    className: "IF-12-01",
    program: "Teknik Informatika",
    bio: "Mengelola infrastruktur cloud IaaS AWS EC2 Linux, otomasi script bash, pengelolaan repositori GitHub, serta integrasi akhir dan pengemasan rilis aplikasi Ternakin.",
    contributions: [
      "Setup, konfigurasi SSH & script bash AWS EC2 Linux serta terminasi resource (Tugas 11)",
      "Pengelolaan repositori GitHub (ternakin-cloud-app) & pengemasan arsip kode deploy (.zip)",
      "Analisis alasan pemilihan layanan IaaS & finalisasi laporan kelompok (Tugas 12 — Soal 5 P3)",
    ],
    tugas12Focus: "Soal 5 (P3) — Alasan Memilih IaaS & Finalisasi Rilis",
    skills: ["AWS EC2 (IaaS)", "Linux Bash", "Git & GitHub", "DevOps", "Release Mgmt"],
    accentBg: "bg-[#09090b]",
  },
];

const CATEGORIES: FocusCategory[] = [
  "Semua",
  "Back-End & Arsitektur",
  "Cloud Security & Analisis",
  "Front-End & UI/UX",
  "Cloud & DevOps",
];

const TECH_STACK = [
  "React 19",
  "TypeScript",
  "Vite 6",
  "Tailwind CSS v4",
  "React Router v7",
  "Python HTTP/JSON API",
  "Vercel (PaaS)",
  "AWS EC2 (IaaS)",
];

function MemberAvatar({ member }: { member: TeamMember }) {
  const [imgFailed, setImgFailed] = useState(false);
  const ownPhoto = resolveMemberPhoto(member.slug);
  const placeholderPhoto = resolveMemberPhoto("dimas");
  const photoUrl = ownPhoto ?? placeholderPhoto;
  const isPlaceholder = !ownPhoto && Boolean(placeholderPhoto);

  if (photoUrl && !imgFailed) {
    return (
      <div className="relative size-24 shrink-0 overflow-hidden rounded-[14px] border border-[#e4e4e7] bg-gradient-to-b from-[#f8fafc] via-[#f1f5f9] to-[#e4e4e7] shadow-xs">
        <img
          src={photoUrl}
          alt={member.name}
          onError={() => setImgFailed(true)}
          className="size-full object-contain object-bottom pt-1"
        />
        {isPlaceholder && (
          <span className="absolute bottom-1 right-1 rounded-[4px] bg-[#09090b]/75 px-1.5 py-0.5 text-[9px] font-medium text-white backdrop-blur-xs">
            Placeholder
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative flex size-24 shrink-0 items-center justify-center rounded-[14px] border border-[#e4e4e7] ${member.accentBg} text-white shadow-xs`}
      aria-label={`Avatar ${member.name}`}
    >
      <span
        className="text-[22px] font-semibold tracking-tight"
        style={{ fontFamily: "var(--font-jakarta)" }}
      >
        {member.initials}
      </span>
    </div>
  );
}

export default function TeamProfilePage() {
  const { isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<FocusCategory>("Semua");

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TEAM_MEMBERS.filter((m) => {
      const matchesCat =
        selectedCategory === "Semua" || m.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.nim.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        m.bio.toLowerCase().includes(q) ||
        m.tugas12Focus.toLowerCase().includes(q) ||
        m.skills.some((s) => s.toLowerCase().includes(q)) ||
        m.contributions.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, selectedCategory]);

  const pageBody = (
    <div className="flex flex-col gap-6">
      {/* Hero & Metadata Banner */}
      <section className="rounded-[12px] border border-[#e4e4e7] bg-[#f8fafc] p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-[#09090b] px-3 py-1 text-[11px] font-semibold tracking-wide text-white">
                TUGAS 12 — PAAS (VERCEL)
              </span>
              <span className="inline-flex items-center rounded-full border border-[#d4d4d8] bg-white px-3 py-1 text-[11px] font-medium text-[#52525c]">
                CAK3EAB3 • Komputasi Awan dan Terdistribusi
              </span>
            </div>
            <h1
              className="text-[26px] font-semibold tracking-tight text-[#09090b] sm:text-[32px]"
              style={{ fontFamily: "var(--font-jakarta)" }}
            >
              Profil Anggota Kelompok nyong
            </h1>
            <p className="mt-2 text-[14px] leading-relaxed text-[#52525c] sm:text-[15px]">
              Tim pengembang aplikasi web manajemen inventaris peternakan{" "}
              <span className="font-semibold text-[#09090b]">Ternakin</span> —
              Program Studi Teknik Informatika, Fakultas Informatika,{" "}
              Universitas Telkom Purwokerto (2026).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-[8px] bg-[#09090b] px-4 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#27272a]"
              >
                <span>Buka Dashboard</span>
                <span aria-hidden="true">→</span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-[8px] bg-[#09090b] px-4 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#27272a]"
              >
                <span>Masuk ke Aplikasi Ternakin</span>
                <span aria-hidden="true">→</span>
              </Link>
            )}
            <a
              href="https://github.com/dimasrmd/ternakin-cloud-app"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-[8px] border border-[#d4d4d8] bg-white px-4 py-2.5 text-[14px] font-medium text-[#27272a] transition-colors hover:bg-[#f4f4f5]"
            >
              <span>Repository GitHub</span>
            </a>
          </div>
        </div>

        {/* Academic Summary Cards */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-[8px] border border-[#e4e4e7] bg-white px-4 py-3 shadow-[0px_2px_1.25px_rgba(0,0,0,0.04)]">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#71717b]">
              Kelompok &amp; Kelas
            </p>
            <p className="mt-1 text-[15px] font-semibold text-[#09090b]">
              Kelompok nyong • IF-12-01
            </p>
          </div>
          <div className="rounded-[8px] border border-[#e4e4e7] bg-white px-4 py-3 shadow-[0px_2px_1.25px_rgba(0,0,0,0.04)]">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#71717b]">
              Dosen Pengampu
            </p>
            <p className="mt-1 text-[15px] font-semibold text-[#09090b]">
              Cahyo Prihantoro, S.Kom., M.Eng
            </p>
          </div>
          <div className="rounded-[8px] border border-[#e4e4e7] bg-white px-4 py-3 shadow-[0px_2px_1.25px_rgba(0,0,0,0.04)]">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#71717b]">
              Total Anggota Tim
            </p>
            <p className="mt-1 text-[15px] font-semibold text-[#09090b]">
              {TEAM_MEMBERS.length} Mahasiswa Aktif
            </p>
          </div>
          <div className="rounded-[8px] border border-[#e4e4e7] bg-white px-4 py-3 shadow-[0px_2px_1.25px_rgba(0,0,0,0.04)]">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#71717b]">
              Platform Deployment
            </p>
            <p className="mt-1 text-[15px] font-semibold text-[#09090b]">
              Vercel PaaS (Front-End Live)
            </p>
          </div>
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <section className="flex flex-col gap-3 rounded-[10px] border border-[#e4e4e7] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-[8px] px-3 py-1.5 text-[13px] font-medium transition-colors ${
                  active
                    ? "bg-[#09090b] text-white"
                    : "bg-[#f4f4f5] text-[#52525c] hover:bg-[#e4e4e7] hover:text-[#09090b]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-[260px]">
          <img
            src="/assets/imgTablerIconSearch.svg"
            alt=""
            width={18}
            height={18}
            className="pointer-events-none absolute left-3 top-1/2 size-[18px] -translate-y-1/2 opacity-60"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama, NIM, peran..."
            className="w-full rounded-[8px] border border-[#d4d4d8] bg-[#f8fafc] py-2 pl-9 pr-3 text-[13px] text-[#09090b] placeholder:text-[#71717b] focus:border-[#09090b] focus:bg-white focus:outline-none"
          />
        </div>
      </section>

      {/* Member Cards Grid */}
      {filteredMembers.length === 0 ? (
        <div className="rounded-[12px] border border-[#e4e4e7] bg-[#f8fafc] p-10 text-center">
          <p className="text-[15px] font-medium text-[#09090b]">
            Tidak ada anggota yang cocok dengan pencarian &ldquo;{searchQuery}
            &rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("Semua");
            }}
            className="mt-3 rounded-[8px] border border-[#d4d4d8] bg-white px-4 py-2 text-[13px] font-medium text-[#27272a] hover:bg-[#f4f4f5]"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {filteredMembers.map((member, index) => (
            <article
              key={member.nim}
              className="flex flex-col justify-between rounded-[12px] border border-[#e4e4e7] bg-white p-6 shadow-[0px_2px_1.25px_rgba(0,0,0,0.06)] transition-shadow hover:shadow-[0px_6px_16px_rgba(9,9,11,0.08)]"
            >
              <div>
                {/* Card Header */}
                <div className="flex items-start gap-4">
                  <MemberAvatar member={member} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center rounded-[6px] bg-[#f4f4f5] px-2.5 py-0.5 font-mono text-[12px] font-semibold text-[#27272a]">
                        NIM {member.nim}
                      </span>
                      <span className="text-[12px] font-medium text-[#71717b]">
                        Anggota #{index + 1}
                      </span>
                    </div>
                    <h2
                      className="mt-2 text-[19px] font-semibold leading-snug text-[#09090b]"
                      style={{ fontFamily: "var(--font-jakarta)" }}
                    >
                      {member.name}
                    </h2>
                    <p className="mt-0.5 text-[13px] font-medium text-[#52525c]">
                      {member.role}
                    </p>
                    <p className="mt-1 text-[12px] text-[#71717b]">
                      {member.program} • Kelas {member.className}
                    </p>
                  </div>
                </div>

                {/* Bio */}
                <p className="mt-4 text-[13.5px] leading-relaxed text-[#52525c]">
                  {member.bio}
                </p>

                {/* Tugas 12 Highlight */}
                <div className="mt-4 rounded-[8px] border border-[#e4e4e7] bg-[#f8fafc] px-3.5 py-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#71717b]">
                    Fokus Tugas 12 (PaaS)
                  </p>
                  <p className="mt-0.5 text-[13px] font-semibold text-[#09090b]">
                    {member.tugas12Focus}
                  </p>
                </div>

                {/* Contributions */}
                <div className="mt-4">
                  <p className="text-[12px] font-semibold uppercase tracking-wider text-[#71717b]">
                    Kontribusi Proyek Ternakin
                  </p>
                  <ul className="mt-2 flex flex-col gap-1.5">
                    {member.contributions.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-[13px] leading-snug text-[#27272a]"
                      >
                        <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#09090b]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Skills Footer */}
              <div className="mt-5 flex flex-wrap gap-1.5 border-t border-[#e4e4e7] pt-4">
                {member.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-[6px] border border-[#e4e4e7] bg-[#f8fafc] px-2.5 py-1 text-[11.5px] font-medium text-[#52525c]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Project Overview & Tech Stack Footer Card */}
      <section className="rounded-[12px] border border-[#e4e4e7] bg-white p-6 shadow-[0px_2px_1.25px_rgba(0,0,0,0.04)]">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h3 className="text-[16px] font-semibold text-[#09090b]">
              Tentang Aplikasi Web Ternakin
            </h3>
            <p className="mt-1 max-w-2xl text-[13.5px] leading-relaxed text-[#52525c]">
              Sistem manajemen inventaris peternakan (Ternak, Pakan, Kandang,
              Gudang, Barang Masuk 2-Tahap, Laporan, Staf, dan Pemasok) yang
              dikembangkan secara bertahap dari Tugas 9 hingga Tugas 12 dan
              di-deploy menggunakan layanan PaaS Vercel.
            </p>
          </div>
          {!isAuthenticated && (
            <div className="shrink-0 rounded-[8px] border border-[#e4e4e7] bg-[#f8fafc] px-4 py-3 text-[12.5px] text-[#52525c]">
              <p className="font-semibold text-[#09090b]">Akun Demo Ternakin</p>
              <p className="mt-0.5 font-mono text-[12px]">
                hello@gmail.com / password123
              </p>
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-[#e4e4e7] pt-4">
          {TECH_STACK.map((tech) => (
            <span
              key={tech}
              className="rounded-full bg-[#f4f4f5] px-3 py-1 text-[12px] font-medium text-[#27272a]"
            >
              {tech}
            </span>
          ))}
        </div>
      </section>
    </div>
  );

  if (isAuthenticated) {
    return (
      <AppShell breadcrumbs={[{ label: "Profil Anggota" }]}>
        {pageBody}
      </AppShell>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafc] text-[#09090b]">
      {/* Public Topbar */}
      <header className="sticky top-0 z-30 border-b border-[#e4e4e7] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="text-[24px] font-semibold tracking-tight text-[#09090b]"
            >
              Ternakin
            </Link>
            <span className="hidden rounded-full bg-[#f1f5f9] px-2.5 py-0.5 text-[12px] font-medium text-[#52525c] sm:inline-block">
              Profil Anggota Kelompok nyong
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/login"
              className="rounded-[8px] border border-[#d4d4d8] bg-white px-3.5 py-1.5 text-[13.5px] font-medium text-[#27272a] transition-colors hover:bg-[#f4f4f5]"
            >
              Login
            </Link>
            <Link
              to="/signup"
              className="rounded-[8px] bg-[#09090b] px-3.5 py-1.5 text-[13.5px] font-medium text-white transition-colors hover:bg-[#27272a]"
            >
              Sign up
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1160px] flex-1 px-4 py-8 sm:px-8">
        {pageBody}
      </main>

      <footer className="border-t border-[#e4e4e7] bg-white py-5">
        <div className="mx-auto flex max-w-[1160px] flex-col items-center justify-between gap-2 px-4 text-[12.5px] text-[#71717b] sm:flex-row sm:px-8">
          <span>
            © 2026 Kelompok nyong (IF-12-01) — Universitas Telkom Purwokerto
          </span>
          <span>CAK3EAB3 Komputasi Awan dan Terdistribusi • Tugas 12 PaaS</span>
        </div>
      </footer>
    </div>
  );
}

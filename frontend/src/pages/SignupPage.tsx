import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth";

export default function SignupPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (password.length < 6) {
      setErrorMsg("Password minimal 6 karakter.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("Konfirmasi password tidak cocok.");
      return;
    }
    if (!agreed) {
      setErrorMsg("Silakan centang persetujuan Terms and Policies terlebih dahulu.");
      return;
    }

    setSubmitting(true);
    try {
      await register({ firstName, lastName, email, password });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal membuat akun baru."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-white px-4 py-12">
      <div className="flex w-full max-w-[460px] flex-col items-center gap-16">
        <h1 className="flex flex-wrap items-center justify-center gap-2 text-center text-[24px] leading-normal">
          <span className="font-medium text-[#09090b]">Login/Sign up</span>
          <span className="font-normal text-[#52525c]">untuk Menggunakan</span>
          <span className="font-medium text-[#09090b]">Ternakin</span>
        </h1>

        <div className="flex w-full max-w-[400px] flex-col items-center gap-8">
          <div className="flex items-center justify-center gap-8 text-[16px]">
            <Link
              to="/login"
              className="font-normal text-[#8e8e93] transition-colors hover:text-[#27272a]"
            >
              Login
            </Link>
            <span className="font-medium text-[#27272a] underline underline-offset-4">
              Sign up
            </span>
          </div>

          <form
            onSubmit={(e) => void handleSubmit(e)}
            className="flex w-full flex-col gap-6"
          >
            {errorMsg && (
              <div className="rounded-[8px] border border-[#d4d4d8] bg-[#f4f4f5] px-4 py-2.5 text-[13px] font-medium text-[#09090b]">
                {errorMsg}
              </div>
            )}

            {/* First & Last Name */}
            <div className="grid grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="signup-first"
                  className="text-[12px] leading-[20px] tracking-[-0.3px] text-[#8e8e93]"
                >
                  First Name
                </label>
                <div className="border-b border-black/40 pb-3.5">
                  <input
                    id="signup-first"
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="John"
                    className="w-full bg-transparent text-[16px] leading-[26px] tracking-[-0.6px] text-[#09090b] placeholder:text-[#8e8e93] focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="signup-last"
                  className="text-[12px] leading-[20px] tracking-[-0.3px] text-[#8e8e93]"
                >
                  Last Name
                </label>
                <div className="border-b border-black/40 pb-3.5">
                  <input
                    id="signup-last"
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Doe"
                    className="w-full bg-transparent text-[16px] leading-[26px] tracking-[-0.6px] text-[#09090b] placeholder:text-[#8e8e93] focus:outline-none"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Email */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="signup-email"
                className="text-[12px] leading-[20px] tracking-[-0.3px] text-[#8e8e93]"
              >
                Email
              </label>
              <div className="flex items-center gap-6 border-b border-black/40 pb-3.5">
                <img
                  src="/assets/imgVector.svg"
                  alt=""
                  width={20}
                  height={16}
                  className="h-4 w-5 shrink-0"
                />
                <input
                  id="signup-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="hello@gmail.com"
                  className="w-full bg-transparent text-[16px] leading-[26px] tracking-[-0.6px] text-[#09090b] placeholder:text-[#8e8e93] focus:outline-none"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="signup-password"
                className="text-[12px] leading-[20px] tracking-[-0.3px] text-[#8e8e93]"
              >
                Password
              </label>
              <div className="flex items-center gap-6 border-b border-black/40 pb-3.5">
                <img
                  src="/assets/imgVector1.svg"
                  alt=""
                  width={16}
                  height={21}
                  className="h-[21px] w-4 shrink-0"
                />
                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full bg-transparent text-[16px] leading-[26px] tracking-[-0.6px] text-[#09090b] placeholder:text-[#8e8e93] focus:outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="shrink-0"
                >
                  <img
                    src="/assets/imgMdiEyeOff.svg"
                    alt=""
                    width={24}
                    height={24}
                    className={`size-6 ${showPassword ? "opacity-100" : "opacity-80"}`}
                  />
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="signup-confirm"
                className="text-[12px] leading-[20px] tracking-[-0.3px] text-[#8e8e93]"
              >
                Confirm Password
              </label>
              <div className="flex items-center gap-6 border-b border-black/40 pb-3.5">
                <img
                  src="/assets/imgVector1.svg"
                  alt=""
                  width={16}
                  height={21}
                  className="h-[21px] w-4 shrink-0"
                />
                <input
                  id="signup-confirm"
                  type={showConfirm ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi password"
                  className="w-full bg-transparent text-[16px] leading-[26px] tracking-[-0.6px] text-[#09090b] placeholder:text-[#8e8e93] focus:outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label={showConfirm ? "Hide password" : "Show password"}
                  className="shrink-0"
                >
                  <img
                    src="/assets/imgMdiEyeOff.svg"
                    alt=""
                    width={24}
                    height={24}
                    className={`size-6 ${showConfirm ? "opacity-100" : "opacity-80"}`}
                  />
                </button>
              </div>
            </div>

            {/* Agreement */}
            <div className="flex flex-col gap-3">
              <label className="flex cursor-pointer items-center gap-2.5 text-[14px] leading-[20px] tracking-[-0.3px] text-[#52525c]">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="size-4 accent-[#09090b]"
                />
                <span>
                  By checking this box you agree to the terms and policies
                </span>
              </label>
              <p className="text-[14px] leading-[20px] tracking-[-0.3px] text-[#09090b]">
                This page is protected by reCAPTCHA. By signing up you agreed to
                our{" "}
                <span className="cursor-pointer underline underline-offset-2">
                  Terms and Policies
                </span>
                .
              </p>
            </div>

            <div className="flex flex-col items-center gap-4 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-[10px] bg-[#e4e4e7] px-8 py-3 text-center text-[16px] font-medium leading-[26px] tracking-[-0.6px] text-[#52525c] transition-colors hover:bg-[#d4d4d8] hover:text-[#09090b] disabled:opacity-60"
              >
                {submitting ? "Membuat akun..." : "Sign up"}
              </button>
              <p className="text-center text-[16px] leading-[20px] tracking-[-0.3px]">
                <span className="text-[#8e8e93]">
                  Already have an account?{" "}
                </span>
                <Link
                  to="/login"
                  className="font-medium text-[#09090b] underline underline-offset-2"
                >
                  Login
                </Link>
              </p>

              <div className="mt-2 w-full border-t border-[#e4e4e7] pt-5">
                <Link
                  to="/team"
                  className="flex w-full items-center justify-between rounded-[10px] border border-[#e4e4e7] bg-[#f8fafc] px-4 py-3 text-[14px] font-medium text-[#09090b] transition-colors hover:border-[#d4d4d8] hover:bg-[#f1f5f9]"
                >
                  <span className="flex flex-col text-left">
                    <span>Profil Anggota Kelompok nyong</span>
                    <span className="text-[12px] font-normal text-[#71717b]">
                      Tugas 12 PaaS • IF-12-01 (4 Anggota)
                    </span>
                  </span>
                  <span aria-hidden="true" className="text-[#52525c]">
                    →
                  </span>
                </Link>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

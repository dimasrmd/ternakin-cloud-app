import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { appConfig } from "@/lib/config";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [email, setEmail] = useState(appConfig.demoEmail);
  const [password, setPassword] = useState(appConfig.demoPassword);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const redirectTo =
    (location.state as { from?: string } | null)?.from || "/dashboard";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setSubmitting(true);
    try {
      await login(email, password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal login. Periksa akun Anda."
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
            <span className="font-medium text-[#27272a] underline underline-offset-4">
              Login
            </span>
            <Link
              to="/signup"
              className="font-normal text-[#8e8e93] transition-colors hover:text-[#27272a]"
            >
              Sign up
            </Link>
          </div>

          <form
            onSubmit={(e) => void handleSubmit(e)}
            className="flex w-full flex-col gap-8"
          >
            {errorMsg && (
              <div className="rounded-[8px] border border-[#d4d4d8] bg-[#f4f4f5] px-4 py-2.5 text-[13px] font-medium text-[#09090b]">
                {errorMsg}
              </div>
            )}

            {infoMsg && (
              <div className="rounded-[8px] border border-[#e4e4e7] bg-[#f8fafc] px-4 py-2.5 text-[13px] text-[#52525c]">
                {infoMsg}
              </div>
            )}

            <div className="flex flex-col gap-4">
              {/* Email */}
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="login-email"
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
                    id="login-email"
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
                  htmlFor="login-password"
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
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="********"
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
                <div className="text-right">
                  <button
                    type="button"
                    onClick={() =>
                      setInfoMsg(
                        "Akun demo default: hello@gmail.com / password123, atau daftar akun baru melalui tab Sign up."
                      )
                    }
                    className="text-[16px] leading-[20px] tracking-[-0.3px] text-[#09090b] underline underline-offset-2 hover:text-[#52525c]"
                  >
                    Forgot Password?
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-8">
              <p className="text-[14px] leading-[20px] tracking-[-0.3px] text-[#09090b]">
                This page is protected by reCAPTCHA. By signing up you agreed to
                our{" "}
                <span className="cursor-pointer underline underline-offset-2">
                  Terms and Policies
                </span>
                .
              </p>

              <div className="flex flex-col items-center gap-4">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-[10px] bg-[#e4e4e7] px-8 py-3 text-center text-[16px] font-medium leading-[26px] tracking-[-0.6px] text-[#52525c] transition-colors hover:bg-[#d4d4d8] hover:text-[#09090b] disabled:opacity-60"
                >
                  {submitting ? "Memproses..." : "Login"}
                </button>
                <p className="text-center text-[16px] leading-[20px] tracking-[-0.3px]">
                  <span className="text-[#8e8e93]">
                    Don&apos;t have an account?{" "}
                  </span>
                  <Link
                    to="/signup"
                    className="font-medium text-[#09090b] underline underline-offset-2"
                  >
                    Sign up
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
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

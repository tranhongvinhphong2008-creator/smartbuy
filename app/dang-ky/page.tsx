"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "../../lib/supabase";

type AuthMode = "register" | "login";

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "Không thể xử lý yêu cầu. Vui lòng thử lại.";
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^(0|\+84)\d{9}$/;

export default function RegisterPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("register");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");
  const [notice, setNotice] = useState("");
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState("");
  const [verificationCode, setVerificationCode] = useState("");

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    let active = true;
    const checkSession = async () => {
      try {
        const { data, error } = await getSupabaseBrowserClient().auth.getSession();
        if (error) throw error;
        if (active && data.session) router.replace("/mua-sam");
      } catch (error) {
        if (active) setAuthError(getErrorMessage(error));
      } finally {
        if (active) setAuthReady(true);
      }
    };

    void checkSession();
    return () => {
      active = false;
    };
  }, [router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthError("");
    setNotice("");

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phone.replace(/\s/g, "");
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      setAuthError("Email chưa đúng định dạng.");
      return;
    }

    if (mode === "register") {
      if (name.trim().length < 2) {
        setAuthError("Vui lòng nhập họ tên.");
        return;
      }
      if (!PHONE_REGEX.test(normalizedPhone)) {
        setAuthError("Số điện thoại chưa đúng (ví dụ: 0901234567).");
        return;
      }
      if (password.length < 6) {
        setAuthError("Mật khẩu cần ít nhất 6 ký tự.");
        return;
      }
      if (password !== confirmation) {
        setAuthError("Mật khẩu nhập lại chưa khớp.");
        return;
      }
    } else if (!password) {
      setAuthError("Vui lòng nhập mật khẩu.");
      return;
    }

    if (!isSupabaseConfigured) {
      setAuthError("Chưa cấu hình Supabase. Hãy hoàn tất thiết lập database trước.");
      return;
    }

    setAuthBusy(true);
    try {
      const supabase = getSupabaseBrowserClient();
      if (mode === "register") {
        const { data, error } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            data: { full_name: name.trim(), phone: normalizedPhone },
          },
        });

        if (error) throw error;
        if (!data.user) throw new Error("Supabase không trả về thông tin tài khoản.");
        if (!data.session) {
          setPendingVerificationEmail(normalizedEmail);
          setVerificationCode("");
          setPassword("");
          setConfirmation("");
          setNotice(`Mã xác nhận đã gửi tới ${normalizedEmail}. Nhập mã 6 số để tiếp tục.`);
          return;
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });
        if (error) throw error;
        if (!data.session) throw new Error("Đăng nhập chưa hoàn tất. Vui lòng thử lại.");
      }

      router.push("/mua-sam");
    } catch (error) {
      setAuthError(getErrorMessage(error));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleVerifySignupCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const token = verificationCode.trim();
    if (!/^\d{6}$/.test(token)) {
      setAuthError("Vui lòng nhập mã xác nhận gồm 6 chữ số.");
      return;
    }

    setAuthBusy(true);
    setAuthError("");
    setNotice("");
    try {
      const { data, error } = await getSupabaseBrowserClient().auth.verifyOtp({
        email: pendingVerificationEmail,
        token,
        type: "signup",
      });
      if (error) throw error;
      if (!data.session) throw new Error("Xác nhận thành công nhưng chưa tạo được phiên đăng nhập.");
      router.replace("/mua-sam");
    } catch (error) {
      setAuthError(getErrorMessage(error));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleResendSignupCode = async () => {
    if (!pendingVerificationEmail) return;

    setAuthBusy(true);
    setAuthError("");
    setNotice("");
    try {
      const { error } = await getSupabaseBrowserClient().auth.resend({
        type: "signup",
        email: pendingVerificationEmail,
      });
      if (error) throw error;
      setNotice(`Mã xác nhận mới đã được gửi tới ${pendingVerificationEmail}.`);
    } catch (error) {
      setAuthError(getErrorMessage(error));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleEditSignup = () => {
    setPendingVerificationEmail("");
    setVerificationCode("");
    setAuthError("");
    setNotice("");
  };

  return (
    <main className="register-page">
      <style>{`
        .register-page {
          min-height: 100vh;
          display: grid;
          place-items: center;
          padding: 28px 16px;
          background: linear-gradient(140deg, #fff5fa, #f8f2fa);
          color: #292333;
          font-family: var(--font-sb), "Be Vietnam Pro", "Segoe UI", Arial, sans-serif;
        }

        .register-card {
          width: min(100%, 480px);
          padding: 32px;
          background: white;
          border: 1px solid #f4dce9;
          border-radius: 22px;
          box-shadow: 0 12px 40px #4a00391a;
        }

        .register-back, .register-switch {
          color: #b00083;
          font-weight: 800;
          text-decoration: none;
        }

        .register-card h1 { margin: 22px 0 8px; font-size: 28px; }
        .register-intro { margin: 0 0 22px; color: #665f70; line-height: 1.6; }
        .register-field { display: grid; gap: 7px; margin-bottom: 15px; }
        .register-field label { font-size: 14px; font-weight: 700; }
        .register-field input {
          width: 100%;
          padding: 12px 14px;
          border: 1px solid #e8dfe6;
          border-radius: 11px;
          font: inherit;
        }

        .register-submit {
          width: 100%;
          margin-top: 5px;
          padding: 13px;
          border: 0;
          border-radius: 12px;
          background: linear-gradient(100deg, #b00083, #e6008d, #fa399d);
          color: white;
          font: inherit;
          font-weight: 900;
          cursor: pointer;
        }

        .register-submit:disabled { opacity: 0.55; cursor: not-allowed; }
        .register-error, .register-notice { margin: 14px 0; padding: 11px 13px; border-radius: 10px; font-size: 14px; }
        .register-error { background: #fff0f1; color: #a51d31; }
        .register-notice { background: #effaf2; color: #206339; }
        .register-foot { margin: 18px 0 0; text-align: center; font-size: 14px; }

        @media(max-width: 520px) {
          .register-card { padding: 24px 18px; }
          .register-card h1 { font-size: 24px; }
        }
      `}</style>

      <section className="register-card">
        <Link className="register-back" href="/">
          ← Hướng dẫn SmartBuy
        </Link>
        <h1>{mode === "register" ? "Tạo tài khoản" : "Đăng nhập"}</h1>
        <p className="register-intro">
          {mode === "register"
            ? "Tạo tài khoản trước, sau đó bạn sẽ được chuyển tới trang mua sắm."
            : "Đăng nhập để tiếp tục tới trang mua sắm."}
        </p>

        {!isSupabaseConfigured && (
          <div className="register-error" role="alert">
            Chưa cấu hình Supabase. Hãy thêm URL và khóa publishable/anon vào
            <code> .env.local</code> rồi khởi động lại website.
          </div>
        )}
        {authError && (
          <div className="register-error" role="alert">
            {authError}
          </div>
        )}
        {notice && (
          <div className="register-notice" role="status">
            {notice}
          </div>
        )}
        {!authReady && <p role="status">Đang kiểm tra phiên đăng nhập...</p>}

        {pendingVerificationEmail ? (
          <form onSubmit={handleVerifySignupCode}>
            <div className="register-field">
              <label htmlFor="register-code">Mã xác nhận email</label>
              <input
                id="register-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                value={verificationCode}
                onChange={(event) =>
                  setVerificationCode(event.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="Nhập mã 6 số"
                required
              />
            </div>
            <button className="register-submit" type="submit" disabled={authBusy}>
              {authBusy ? "ĐANG XÁC NHẬN..." : "XÁC NHẬN MÃ"}
            </button>
            <p className="register-foot">
              Chưa nhận được mã?{" "}
              <button
                className="register-switch"
                type="button"
                onClick={handleResendSignupCode}
                disabled={authBusy}
              >
                Gửi lại mã
              </button>
            </p>
            <p className="register-foot">
              <button className="register-switch" type="button" onClick={handleEditSignup}>
                Quay lại sửa thông tin
              </button>
            </p>
          </form>
        ) : (
          <form onSubmit={handleSubmit}>
            {mode === "register" && (
              <>
                <div className="register-field">
                  <label htmlFor="register-name">Họ tên</label>
                  <input
                    id="register-name"
                    autoComplete="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                  />
                </div>
                <div className="register-field">
                  <label htmlFor="register-phone">Số điện thoại</label>
                  <input
                    id="register-phone"
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    required
                  />
                </div>
              </>
            )}
            <div className="register-field">
              <label htmlFor="register-email">Email</label>
              <input
                id="register-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
            <div className="register-field">
              <label htmlFor="register-password">Mật khẩu</label>
              <input
                id="register-password"
                type="password"
                autoComplete={mode === "register" ? "new-password" : "current-password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={mode === "register" ? 6 : undefined}
                required
              />
            </div>
            {mode === "register" && (
              <div className="register-field">
                <label htmlFor="register-confirm">Nhập lại mật khẩu</label>
                <input
                  id="register-confirm"
                  type="password"
                  autoComplete="new-password"
                  value={confirmation}
                  onChange={(event) => setConfirmation(event.target.value)}
                  minLength={6}
                  required
                />
              </div>
            )}
            <button
              className="register-submit"
              type="submit"
              disabled={!isSupabaseConfigured || !authReady || authBusy}
            >
              {authBusy
                ? "ĐANG XỬ LÝ..."
                : mode === "register"
                ? "TẠO TÀI KHOẢN"
                : "ĐĂNG NHẬP"}
            </button>
          </form>
        )}

        {!pendingVerificationEmail && (
          <p className="register-foot">
            {mode === "register" ? "Đã có tài khoản? " : "Chưa có tài khoản? "}
            <button
              className="register-switch"
              type="button"
              onClick={() => {
                setMode(mode === "register" ? "login" : "register");
                setAuthError("");
                setNotice("");
              }}
            >
              {mode === "register" ? "Đăng nhập" : "Tạo tài khoản"}
            </button>
          </p>
        )}
      </section>
    </main>
  );
}

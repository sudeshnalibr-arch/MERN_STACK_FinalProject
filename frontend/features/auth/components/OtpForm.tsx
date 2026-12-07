"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Loader2,
  Mail,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { useRouter } from "next/navigation";
import axiosInstance from "@/lib/axios";

interface OtpFormProps {
  initialEmail?: string;
}

interface ApiResponse {
  success: boolean;
  message: string;
}

export default function OtpForm({ initialEmail = "" }: OtpFormProps) {
  const router = useRouter();

  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [countdown, setCountdown] = useState(60);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Keep the email synchronized with the page query parameter.
  useEffect(() => {
    setEmail(initialEmail);
  }, [initialEmail]);

  // Resend OTP countdown.
  useEffect(() => {
    if (countdown <= 0) return;

    const timer = window.setInterval(() => {
      setCountdown((previous) => Math.max(previous - 1, 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [countdown]);

  const handleOtpChange = (
    index: number,
    value: string
  ) => {
    if (!/^\d*$/.test(value)) return;

    setError("");
    setMessage("");

    // Handle pasted OTP.
    if (value.length > 1) {
      const pastedOtp = value.slice(0, 6).split("");
      const updatedOtp = Array(6).fill("");

      pastedOtp.forEach((digit, i) => {
        updatedOtp[i] = digit;
      });

      setOtp(updatedOtp);

      const nextIndex = Math.min(pastedOtp.length, 5);
      inputRefs.current[nextIndex]?.focus();

      return;
    }

    const updatedOtp = [...otp];
    updatedOtp[index] = value;

    setOtp(updatedOtp);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (
      event.key === "Backspace" &&
      !otp[index] &&
      index > 0
    ) {
      inputRefs.current[index - 1]?.focus();
    }

    if (
      event.key === "ArrowLeft" &&
      index > 0
    ) {
      inputRefs.current[index - 1]?.focus();
    }

    if (
      event.key === "ArrowRight" &&
      index < 5
    ) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleVerify = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");
    setMessage("");

    const enteredOtp = otp.join("");

    if (!email.trim()) {
      setError("Please enter your registered email address.");
      return;
    }

    if (enteredOtp.length !== 6) {
      setError("Please enter the complete six-digit OTP.");
      return;
    }

    try {
      setIsVerifying(true);

      const response = await axiosInstance.post<ApiResponse>(
        "/auth/verify-otp",
        {
          email: email.trim().toLowerCase(),
          otp: enteredOtp,
        }
      );

      setMessage(
        response.data.message || "Email verified successfully!"
      );

      setTimeout(() => {
        router.replace("/login");
      }, 1500);
    } catch (err: unknown) {
      const errorMessage =
        err &&
        typeof err === "object" &&
        "response" in err
          ? (
              err as {
                response?: {
                  data?: { message?: string };
                };
              }
            ).response?.data?.message
          : undefined;

      setError(errorMessage || "OTP verification failed. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResendOtp = async () => {
    setError("");
    setMessage("");

    if (!email.trim()) {
      setError("Please enter your registered email address.");
      return;
    }

    try {
      setIsResending(true);

      const response = await axiosInstance.post<ApiResponse>(
        "/auth/resend-otp",
        {
          email: email.trim().toLowerCase(),
        }
      );

      setOtp(Array(6).fill(""));
      setCountdown(60);

      setMessage(
        response.data.message || "A new OTP has been sent to your email."
      );

      inputRefs.current[0]?.focus();
    } catch (err: unknown) {
      const errorMessage =
        err &&
        typeof err === "object" &&
        "response" in err
          ? (
              err as {
                response?: {
                  data?: { message?: string };
                };
              }
            ).response?.data?.message
          : undefined;

      setError(errorMessage || "Unable to resend OTP. Please try again.");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl sm:p-8"
    >
      <div className="mb-7 text-center">
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.15, duration: 0.4 }}
          className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary"
        >
          <ShieldCheck size={32} />
        </motion.div>

        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Verify Your Email
        </h1>

        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Enter the six-digit verification code sent to your email address.
        </p>
      </div>

      <form onSubmit={handleVerify} className="space-y-6">
        <div>
          <label
            htmlFor="verification-email"
            className="mb-2 block text-sm font-medium text-foreground"
          >
            Email Address
          </label>

          <div className="relative">
            <Mail
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />

            <input
              id="verification-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your registered email"
              required
              className="w-full rounded-lg border border-input bg-background py-3 pl-10 pr-4 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        <div>
          <label className="mb-3 block text-sm font-medium text-foreground">
            Verification Code
          </label>

          <div className="flex justify-between gap-2">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(element) => {
                  inputRefs.current[index] = element;
                }}
                type="text"
                inputMode="numeric"
                autoComplete={index === 0 ? "one-time-code" : "off"}
                maxLength={6}
                value={digit}
                onChange={(event) =>
                  handleOtpChange(index, event.target.value)
                }
                onKeyDown={(event) =>
                  handleKeyDown(index, event)
                }
                onFocus={(event) => event.target.select()}
                aria-label={`OTP digit ${index + 1}`}
                className="h-12 min-w-0 flex-1 rounded-lg border border-input bg-background text-center text-xl font-semibold text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 sm:h-14"
              />
            ))}
          </div>
        </div>

        {error && (
          <motion.p
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            role="alert"
            className="rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive"
          >
            {error}
          </motion.p>
        )}

        {message && (
          <motion.p
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            role="status"
            className="rounded-lg border border-primary/20 bg-primary/10 p-3 text-sm text-primary"
          >
            {message}
          </motion.p>
        )}

        <motion.button
          type="submit"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          disabled={isVerifying}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isVerifying ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Verifying...
            </>
          ) : (
            <>
              Verify Email
              <ArrowRight size={18} />
            </>
          )}
        </motion.button>
      </form>

      <div className="mt-6 text-center">
        <p className="text-sm text-muted-foreground">
          Didn't receive the verification code?
        </p>

        <motion.button
          type="button"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleResendOtp}
          disabled={countdown > 0 || isResending}
          className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-primary transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isResending ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Sending...
            </>
          ) : countdown > 0 ? (
            <>
              <RefreshCw size={15} />
              Resend OTP in {countdown}s
            </>
          ) : (
            <>
              <RefreshCw size={15} />
              Resend OTP
            </>
          )}
        </motion.button>
      </div>

      <p className="mt-7 text-center text-xs text-muted-foreground">
        The verification code expires after 10 minutes.
      </p>
    </motion.div>
  );
}
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Lock, Mail, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CheckboxField, PasswordField, TextField } from "@/components/shared/forms";
import { useAuth } from "@/components/providers";
import { pageRoutes } from "@/constants";

const schema = z.object({
  email: z.email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

type FormValues = z.infer<typeof schema>;

export function LoginForm() {
  const router = useRouter();
  const { login } = useAuth();
  const [remember, setRemember] = useState(true);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    const result = await login(values.email, values.password);
    if (result.ok) {
      toast.success(`Welcome back, ${result.user.name.split(" ")[0]}.`);
      router.push(pageRoutes.ACCOUNT);
      return;
    }
    if (result.fieldErrors?.length) {
      for (const fieldError of result.fieldErrors) {
        if (fieldError.field === "email" || fieldError.field === "password") {
          setError(fieldError.field, { message: fieldError.message });
        }
      }
    } else {
      toast.error(result.message);
    }
  });

  return (
    <div>
      <h1 className="font-serif text-3xl font-semibold text-foreground">Login</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Welcome back! Please enter your details.
      </p>

      <form onSubmit={onSubmit} className="mt-6 space-y-5" noValidate>
        <TextField
          label="Email Address"
          type="email"
          autoComplete="email"
          icon={<Mail className="size-4" />}
          placeholder="Enter your email address"
          error={errors.email?.message}
          {...register("email")}
        />
        <PasswordField
          label="Password"
          autoComplete="current-password"
          icon={<Lock className="size-4" />}
          placeholder="Enter your password"
          error={errors.password?.message}
          {...register("password")}
        />

        <div className="flex items-center justify-between gap-3">
          <CheckboxField
            label="Remember me"
            checked={remember}
            onCheckedChange={setRemember}
          />
          <Link
            href="#"
            className="text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            Forgot Password?
          </Link>
        </div>

        <Button
          type="submit"
          size="lg"
          className="label-caps w-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Signing in…" : "Login"}
        </Button>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          or
          <span className="h-px flex-1 bg-border" />
        </div>

        <p className="text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link
            href={pageRoutes.SIGNUP}
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Create Account
          </Link>
        </p>

        <div className="flex items-start gap-3 rounded-xl bg-muted/50 p-4">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" />
          <div>
            <p className="text-sm font-medium text-foreground">Secure &amp; Private</p>
            <p className="text-xs text-muted-foreground">
              Your data is protected with 256-bit SSL encryption.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}

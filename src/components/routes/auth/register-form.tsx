"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Lock, Mail, ShieldCheck, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CheckboxField, PasswordField, TextField } from "@/components/shared/forms";
import { useAuth } from "@/components/providers";
import { pageRoutes } from "@/constants";

const schema = z
  .object({
    name: z.string().min(2, "Enter your full name").max(100),
    email: z.email("Enter a valid email"),
    password: z.string().min(8, "At least 8 characters").max(72),
    confirmPassword: z.string().min(1, "Confirm your password"),
    terms: z.boolean().refine((value) => value === true, {
      message: "Please accept the terms to continue.",
    }),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

type FormValues = z.infer<typeof schema>;

export function RegisterForm() {
  const router = useRouter();
  const { register: registerUser } = useAuth();
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "", terms: false },
  });

  const terms = watch("terms");

  const onSubmit = handleSubmit(async (values) => {
    const result = await registerUser({
      name: values.name,
      email: values.email,
      password: values.password,
    });
    if (result.ok) {
      toast.success("Welcome to TOLIVERA.");
      router.push(pageRoutes.ACCOUNT);
      return;
    }
    if (result.fieldErrors?.length) {
      for (const fieldError of result.fieldErrors) {
        if (
          fieldError.field === "name" ||
          fieldError.field === "email" ||
          fieldError.field === "password"
        ) {
          setError(fieldError.field, { message: fieldError.message });
        }
      }
    } else {
      toast.error(result.message);
    }
  });

  return (
    <div>
      <h1 className="font-serif text-3xl font-semibold text-foreground">Create Account</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Join {`TOLIVERA`} and start your fragrance journey.
      </p>

      <form onSubmit={onSubmit} className="mt-6 space-y-5" noValidate>
        <TextField
          label="Full Name"
          autoComplete="name"
          icon={<User className="size-4" />}
          placeholder="Enter your full name"
          error={errors.name?.message}
          {...register("name")}
        />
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
          autoComplete="new-password"
          icon={<Lock className="size-4" />}
          placeholder="Create a password"
          error={errors.password?.message}
          {...register("password")}
        />
        <PasswordField
          label="Confirm Password"
          autoComplete="new-password"
          icon={<Lock className="size-4" />}
          placeholder="Re-enter your password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        <CheckboxField
          label={
            <>
              I agree to the{" "}
              <span className="font-medium text-primary">Terms of Service</span> and{" "}
              <span className="font-medium text-primary">Privacy Policy</span>.
            </>
          }
          checked={terms}
          onCheckedChange={(checked) =>
            setValue("terms", checked, { shouldValidate: true })
          }
          error={errors.terms?.message}
        />

        <Button
          type="submit"
          size="lg"
          className="label-caps w-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Creating account…" : "Create Account"}
        </Button>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          or
          <span className="h-px flex-1 bg-border" />
        </div>

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href={pageRoutes.LOGIN}
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Sign in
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

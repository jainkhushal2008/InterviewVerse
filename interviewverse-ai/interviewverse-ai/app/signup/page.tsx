import { AuthForm } from "@/components/auth/auth-form";

export const metadata = { title: "Sign Up" };

export default function SignupPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-secondary/20">
      <AuthForm mode="signup" />
    </div>
  );
}

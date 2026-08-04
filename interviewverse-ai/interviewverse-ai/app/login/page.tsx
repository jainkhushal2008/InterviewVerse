import { AuthForm } from "@/components/auth/auth-form";

export const metadata = { title: "Log In" };

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-secondary/20">
      <AuthForm mode="login" />
    </div>
  );
}

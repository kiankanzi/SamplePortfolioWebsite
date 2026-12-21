import { AuthPage } from "@/features/account/auth-page";

export const metadata = { title: "Sign in", robots: { index: false } };

export default function LoginPage() {
  return <AuthPage mode="login" title="Welcome back." lede="Sign in to see your orders, your saved watches and the bag you started on another device." />;
}

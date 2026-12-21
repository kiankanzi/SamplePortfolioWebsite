import { AuthPage } from "@/features/account/auth-page";

export const metadata = { title: "Create an account", robots: { index: false } };

export default function RegisterPage() {
  return (
    <AuthPage
      mode="register"
      title="Open a client account."
      lede="An account keeps your wishlist and bag across devices and is needed to reserve a watch. We never share your details."
    />
  );
}

import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { isAdmin, loginReady } from "@/server/auth";

export const metadata = { title: "Sign in" };

export default async function Login() {
  if (await isAdmin()) redirect("/admin");
  return <LoginForm ready={loginReady} />;
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { fr } from "@/i18n/fr";
import { AuthForm } from "@/modules/platform";

export const metadata: Metadata = { title: fr.bo.auth.loginTitle };

type LoginPageProps = { searchParams: Promise<{ reinitialise?: string }> };

// B-01 : connexion membre. L'état « mot de passe réinitialisé » vient de B-03.
async function Login({ searchParams }: LoginPageProps) {
  const { reinitialise } = await searchParams;
  return <AuthForm kind="login" notice={reinitialise ? fr.bo.auth.resetDone : undefined} />;
}

export default function LoginPage(props: LoginPageProps) {
  return (
    <Suspense fallback={null}>
      <Login {...props} />
    </Suspense>
  );
}

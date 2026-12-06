import type { Metadata } from "next";
import { fr } from "@/i18n/fr";
import { AuthForm } from "@/modules/platform";

export const metadata: Metadata = { title: fr.bo.auth.forgotTitle };

// B-02 : mot de passe oublié ; la même réponse que l'adresse existe ou non (ACC-02).
export default function ForgotPasswordPage() {
  return <AuthForm kind="forgot" />;
}

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { fr } from "@/i18n/fr";
import { AuthForm } from "@/modules/platform";

export const metadata: Metadata = { title: fr.bo.auth.resetTitle };

type RouteProps = { params: Promise<{ token: string }> };

// B-03 : lien de 1 heure ; expiré ou déjà utilisé, il mène à E-05 (ACC-02). La vraie vérification
// du jeton arrive en E7 ; en démonstration, « expire » et « invalide » sont les liens périmés.
async function Reset({ params }: RouteProps) {
  const { token } = await params;
  if (token === "expire" || token === "invalide") redirect("/systeme/lien-invalide");
  return <AuthForm kind="reset" token={token} />;
}

export default function ResetPage(props: RouteProps) {
  return (
    <Suspense fallback={null}>
      <Reset {...props} />
    </Suspense>
  );
}

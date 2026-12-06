import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { fr } from "@/i18n/fr";
import { AuthForm } from "@/modules/platform";

export const metadata: Metadata = { title: fr.bo.auth.inviteTitle("") };

type RouteProps = { params: Promise<{ token: string }> };

// B-04 : invitation de 7 jours ; au-delà, E-05 (ACC-03). Démonstration : « expire » et « invalide ».
async function Invitation({ params }: RouteProps) {
  const { token } = await params;
  if (token === "expire" || token === "invalide") redirect("/systeme/lien-invalide");
  return <AuthForm kind="invite" token={token} agencyName="Demo Habitat" />;
}

export default function InvitationPage(props: RouteProps) {
  return (
    <Suspense fallback={null}>
      <Invitation {...props} />
    </Suspense>
  );
}

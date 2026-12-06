import { notFound } from "next/navigation";
import { Basics } from "./_sections/Basics";
import { Brands } from "./_sections/Brands";
import { Content } from "./_sections/Content";
import { Interactive } from "./_sections/Interactive";
import { Fields } from "./_sections/Fields";
import { Navigation } from "./_sections/Navigation";
import { Pages } from "./_sections/Pages";
import { Page } from "./_sections/Section";

/** Page de test des composants (T-34) : chaque composant et chacun de ses états ; absente en production. */
export default function ComponentsPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <Page>
      <h1>Composants DIA</h1>
      <Basics />
      <Fields />
      <Interactive />
      <Navigation />
      <Content />
      <Pages />
      <Brands />
    </Page>
  );
}

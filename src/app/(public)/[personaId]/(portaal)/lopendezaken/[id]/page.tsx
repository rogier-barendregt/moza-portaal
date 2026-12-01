import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  DataSummary,
  DataSummaryItem,
  Heading,
  Paragraph,
  UnorderedList,
  UnorderedListItem,
} from "@/components/rhc";
import {
  getDemoBerichten,
  getDemoOrganisatieWebsite,
  getDemoZaakById,
} from "@/demo";
import { getActievePersona } from "@/app/(public)/_persona";
import { formatDatum } from "../../berichtenbox/_formatDatum";
import { HuidigeKruimel } from "@/layouts/breadcrumb/huidigeKruimel";
import StatusTrack from "@/components/StatusTrack";
import ZakenTabs from "../_zakenTabs";
import PageSearch from "@/layouts/search";

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> => {
  const zaak = await getDemoZaakById((await params).id);
  return { title: `${zaak?.titel ?? "Zaak"} - Lopende zaken` };
};

const ZaakPage = async ({ params }: { params: Promise<{ id: string }> }) => {
  const zaak = await getDemoZaakById((await params).id);
  if (!zaak) notFound();
  const berichten = (
    await getDemoBerichten((await getActievePersona())?.id)
  ).filter((bericht) => bericht.zaak?.id === zaak.id);

  // What comes next and when, from the steps: the first step after the
  // current one, and the expected date of the decision.
  const huidig = zaak.stappen.findIndex((stap) => stap.soort === "huidig");
  const volgende = huidig >= 0 ? zaak.stappen[huidig + 1] : undefined;
  const besluit = zaak.stappen.find(
    (stap) =>
      /besluit/i.test(stap.titel) &&
      stap.soort !== "voltooid" &&
      stap.soort !== "afgerond",
  );
  const verwacht = besluit?.datum?.replace(/^verwacht voor /, "");
  // Is the next step the decision, then one line: "Besluit, verwacht op …".
  const volgendeIsBesluit = volgende !== undefined && volgende === besluit;
  const volgendeTekst =
    volgendeIsBesluit && verwacht
      ? `${volgende.titel.replace(/ verwacht$/i, "")}, verwacht op ${verwacht}`
      : volgende?.titel;
  const zaaknummer = zaak.gegevens.find(
    ({ label }) => label === "Zaaknummer",
  )?.waarde;
  const website = getDemoOrganisatieWebsite(zaak.organisatie);

  const voortgang = (
    <section className="rhc-mox-stack" aria-labelledby="zaak-voortgang">
      <Heading level={2} id="zaak-voortgang">
        Voortgang
      </Heading>
      <StatusTrack stappen={zaak.stappen} />
    </section>
  );
  const gegevens = (
    <section
      className="rhc-mox-stack rhc-mox-stack--none"
      aria-labelledby="zaak-gegevens"
    >
      <Heading level={2} id="zaak-gegevens">
        Over deze zaak
      </Heading>
      <DataSummary appearance="column">
        <DataSummaryItem itemKey="Organisatie" itemValue={zaak.organisatie} />
        {volgendeTekst && (
          <DataSummaryItem itemKey="Volgende stap" itemValue={volgendeTekst} />
        )}
        {verwacht && !volgendeIsBesluit && (
          <DataSummaryItem itemKey="Besluit verwacht" itemValue={verwacht} />
        )}
        {zaak.gegevens.map(({ label, waarde }) => (
          <DataSummaryItem key={label} itemKey={label} itemValue={waarde} />
        ))}
      </DataSummary>
    </section>
  );
  const zaakBerichten = berichten.length > 0 && (
    <section className="rhc-mox-stack" aria-labelledby="zaak-berichten">
      <Heading level={2} id="zaak-berichten">
        Berichten over deze zaak
      </Heading>
      <UnorderedList>
        {berichten.map((bericht) => (
          <UnorderedListItem key={bericht.id}>
            {formatDatum(bericht.datum)}:{" "}
            <Link
              href={`/berichtenbox/${bericht.id}`}
              className="utrecht-link utrecht-link--html-a"
            >
              {bericht.onderwerp}
            </Link>
          </UnorderedListItem>
        ))}
      </UnorderedList>
    </section>
  );
  const contact = (
    <section className="rhc-mox-stack" aria-labelledby="zaak-contact">
      <Heading level={2} id="zaak-contact">
        Vragen over deze zaak
      </Heading>
      <Paragraph>
        Klopt er iets niet, of hebt u een vraag? Neem contact op met{" "}
        {website ? (
          <Link href={website} className="utrecht-link utrecht-link--html-a">
            {zaak.organisatie}
          </Link>
        ) : (
          zaak.organisatie
        )}
        .{zaaknummer && ` Noem dan uw zaaknummer: ${zaaknummer}.`}
      </Paragraph>
    </section>
  );

  return (
    <>
      <HuidigeKruimel pad={`/lopendezaken/${zaak.id}`} label={zaak.titel} />
      <PageSearch />
      <div className="rhc-mox-card rhc-mox-stack rhc-mox-stack--2xl">
        <ZakenTabs actief={zaak.soort} />
        <Heading level={1}>{zaak.titel}</Heading>
        {zaak.gegevensBovenaan ? (
          <>
            {gegevens}
            {voortgang}
          </>
        ) : (
          <>
            {voortgang}
            {gegevens}
          </>
        )}
        {zaakBerichten}
        {contact}
      </div>
    </>
  );
};

export default ZaakPage;

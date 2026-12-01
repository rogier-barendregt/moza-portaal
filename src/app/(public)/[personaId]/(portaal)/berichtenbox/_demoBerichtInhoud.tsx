import Link from "next/link";
import {
  ActionGroup,
  DataSummary,
  DataSummaryItem,
  Heading,
  Paragraph,
  UnorderedList,
  UnorderedListItem,
  VisuallyHidden,
} from "@/components/rhc";
import type { BerichtenboxVariant } from "@/app/(private)/instellingen/_featureFlags";
import type { DemoBericht } from "@/demo";
import { formatDatum } from "./_formatDatum";
import PdfVoorbeeld from "./_pdfVoorbeeld";
import UitvalBlok from "./_uitvalBlok";

const PDF = "/voorbeeld-bijlage.pdf";
const TEKST = "/voorbeeld-bijlage.txt";

/** The attachments of a demo message; the heading follows their number. */
const BIJLAGEN = [
  { href: PDF, tekst: "Bijlage bij dit bericht (pdf)" },
  { href: TEKST, tekst: "Bijlage als tekstbestand (txt)" },
];

/**
 * Kop, gegevens, tekst en bijlagen van een demo-bericht. De variant van de
 * Berichtenbox A/B/C-test bepaalt wat er extra bij staat: B toont het bericht
 * als pdf, C geeft uitleg en directe acties.
 */
const DemoBerichtInhoud = ({
  bericht,
  variant = "a",
}: {
  bericht: DemoBericht;
  variant?: BerichtenboxVariant;
}) => {
  const inhoud =
    variant === "c" && bericht.variantCInhoud
      ? bericht.variantCInhoud
      : bericht.inhoud;

  return (
    <>
      <Heading level={1}>{bericht.onderwerp}</Heading>

      <DataSummary appearance="column">
        <DataSummaryItem itemKey="Afzender" itemValue={bericht.afzender} />
        <DataSummaryItem
          itemKey="Ontvangen"
          itemValue={formatDatum(bericht.datum)}
        />
        {bericht.zaak && (
          // Own item: DataSummaryItem only takes text as its value.
          <div className="rhc-data-summary__item">
            <dt className="rhc-data-summary__item-key">Hoort bij zaak</dt>
            <dd className="rhc-data-summary__item-value">
              <Link
                href={`/lopendezaken/${bericht.zaak.id}`}
                className="utrecht-link utrecht-link--html-a"
              >
                {bericht.zaak.titel}
              </Link>
            </dd>
          </div>
        )}
      </DataSummary>

      <UitvalBlok afzenderId={bericht.afzenderId}>
        {inhoud.map((alinea) => (
          <Paragraph key={alinea}>{alinea}</Paragraph>
        ))}

        {variant === "c" && bericht.acties && (
          <section
            aria-labelledby="wat-kunt-u-doen"
            className="rhc-mox-next-steps"
          >
            <Heading level={2} id="wat-kunt-u-doen">
              Wat kunt u doen?
            </Heading>
            {bericht.actiesUitleg && (
              <Paragraph>{bericht.actiesUitleg}</Paragraph>
            )}
            {/* Vaste role: ActionGroup telt de knoppen anders op de server dan
                in de browser, en dat geeft een hydration-fout. */}
            <ActionGroup role="group">
              {/* Links: each action goes somewhere, such as the case, the
                  website of the sender or the original message. */}
              {bericht.acties.map((actie) => (
                <Link
                  key={actie.label}
                  href={actie.href ?? PDF}
                  className={`utrecht-button-link utrecht-button-link--html-a ${
                    actie.primair
                      ? "utrecht-button-link--primary-action"
                      : "utrecht-button-link--secondary-action"
                  }`}
                >
                  {actie.label}
                </Link>
              ))}
            </ActionGroup>
          </section>
        )}

        {variant === "b" && <PdfVoorbeeld pdf={PDF} tekst={TEKST} />}

        {variant === "c" && (
          <Paragraph>
            <a
              href={PDF}
              target="_blank"
              rel="external noopener noreferrer"
              className="utrecht-link utrecht-link--html-a"
            >
              Origineel bericht openen
              <VisuallyHidden> (opent in een nieuw tabblad)</VisuallyHidden>
            </a>
          </Paragraph>
        )}

        {bericht.heeftBijlage && (
          <section className="rhc-mox-stack" aria-labelledby="bijlagen">
            <Heading level={2} id="bijlagen">
              {BIJLAGEN.length === 1 ? "Bijlage" : "Bijlagen"}
            </Heading>
            <UnorderedList>
              {BIJLAGEN.map(({ href, tekst }) => (
                <UnorderedListItem key={href}>
                  <a href={href} className="utrecht-link utrecht-link--html-a">
                    {tekst}
                  </a>
                </UnorderedListItem>
              ))}
            </UnorderedList>
          </section>
        )}
      </UitvalBlok>
    </>
  );
};

export default DemoBerichtInhoud;

"use client";

import Link from "next/link";
import { TableCell, TableRow } from "@/components/rhc";
import {
  useAssistentZaken,
  veld,
  zaakDatum,
  zaakRoute,
} from "./_assistentZaken";

/** Zaken uit de Digitale assistent, nieuwste eerst, bovenaan het overzicht. */
const AssistentZakenRijen = () => {
  const zaken = useAssistentZaken();
  if (!zaken?.length) return null;
  return (
    <>
      {[...zaken]
        .sort((a, b) => b.aangemaaktOp - a.aangemaaktOp)
        .map((zaak) => {
          const onderwerp =
            veld(zaak, ["onderwerp", "titel"]) ||
            veld(zaak, ["zaak_type"]) ||
            "Zaak";
          const route = zaakRoute(zaak);
          return (
            <TableRow
              key={zaak.id}
              role="row"
              className={route ? "rhc-mox-row-linked" : undefined}
            >
              <TableCell role="cell">
                {veld(zaak, ["organisatie", "organization", "org"])}
              </TableCell>
              <TableCell role="cell">
                {route ? (
                  <Link
                    href={route}
                    className="utrecht-link utrecht-link--html-a rhc-mox-row-linked__link"
                  >
                    {onderwerp}
                  </Link>
                ) : (
                  onderwerp
                )}
              </TableCell>
              <TableCell role="cell" className="rhc-mox-table-cell-date">
                {zaakDatum(zaak)}
              </TableCell>
              <TableCell role="cell">
                {veld(zaak, ["status", "statusLabel"])}
              </TableCell>
            </TableRow>
          );
        })}
    </>
  );
};

export default AssistentZakenRijen;

"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/rhc";
import SortableHeaderCell, {
  nextSorting,
  type Sorting,
} from "@/components/SortableHeaderCell";
import type { DemoDoneTask } from "@/demo";
import { formatDatum } from "../berichtenbox/_formatDatum";

type SortKey = "title" | "date" | "handledBy" | "organisation";

/** Done tasks in a table that sorts per column; the latest first. */
const DoneTable = ({ tasks }: { tasks: DemoDoneTask[] }) => {
  const [sorting, setSorting] = useState<Sorting<SortKey>>({
    key: "date",
    ascending: false,
  });
  const sorted = [...tasks].sort(
    (a, b) =>
      (sorting.ascending ? 1 : -1) *
      a[sorting.key].localeCompare(b[sorting.key], "nl", {
        sensitivity: "base",
      }),
  );
  const sort = (key: SortKey) => setSorting(nextSorting(sorting, key));
  const header = (key: SortKey, label: string) => (
    <SortableHeaderCell sortKey={key} sorting={sorting} onSort={sort}>
      {label}
    </SortableHeaderCell>
  );

  return (
    <div className="rhc-mox-table-container">
      <Table>
        <TableHeader>
          <TableRow>
            {header("title", "Taak")}
            {header("date", "Gedaan op")}
            {header("handledBy", "Door")}
            {header("organisation", "Organisatie")}
          </TableRow>
        </TableHeader>
        <TableBody>
          {sorted.map((task) => (
            <TableRow key={task.id}>
              <TableCell>{task.title}</TableCell>
              <TableCell className="rhc-mox-table-cell-date">
                {formatDatum(task.date)}
              </TableCell>
              <TableCell>{task.handledBy}</TableCell>
              <TableCell>{task.organisation}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default DoneTable;

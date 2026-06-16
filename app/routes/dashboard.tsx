import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
} from "@tanstack/react-table";
import { CheckIcon, ListFilterIcon, RotateCcwIcon } from "lucide-react";
import type { Route } from "./+types/dashboard";
import { getTickets, type Ticket } from "../tickets-api";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "~/components/ui/popover";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";

type FilterKey = "category" | "status";

const filterOptions = {
  category: ["Technical", "Billing", "Account", "Other"],
  status: ["Open", "Pending", "Closed"],
} satisfies Record<FilterKey, string[]>;

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Dashboard" },
    { name: "description", content: "Reports dashboard" },
  ];
}

export default function Dashboard() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  useEffect(() => {
    getTickets()
      .then((loadedTickets) => {
        setTickets(loadedTickets);
        setLoadError("");
      })
      .catch((error) => {
        setLoadError(
          error instanceof Error ? error.message : "Could not load tickets.",
        );
      })
      .finally(() => setIsLoading(false));
  }, []);

  const columns = useMemo<ColumnDef<Ticket>[]>(
    () => [
      {
        accessorKey: "id",
        header: "Report ID",
        cell: ({ row }) => (
          <Link
            className="block font-medium"
            to={`/dashboard/${row.original.id}`}
          >
            {row.original.id}
          </Link>
        ),
      },
      {
        accessorKey: "title",
        header: "Subject",
        cell: ({ row }) => (
          <Link className="block" to={`/dashboard/${row.original.id}`}>
            {row.original.title}
          </Link>
        ),
      },
      {
        accessorKey: "category",
        header: "Category",
        filterFn: selectedValuesFilter,
        cell: ({ row }) => (
          <Link className="block" to={`/dashboard/${row.original.id}`}>
            {row.original.category}
          </Link>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        filterFn: selectedValuesFilter,
        cell: ({ row }) => (
          <Link className="block" to={`/dashboard/${row.original.id}`}>
            <Badge variant="secondary">{row.original.status}</Badge>
          </Link>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Created",
        cell: ({ row }) => (
          <Link className="block" to={`/dashboard/${row.original.id}`}>
            {formatTicketDate(row.original.createdAt)}
          </Link>
        ),
      },
    ],
    [],
  );

  const table = useReactTable({
    data: tickets,
    columns,
    state: {
      columnFilters,
    },
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  const activeFilters = columnFilters.reduce((count, filter) => {
    if (Array.isArray(filter.value)) return count + filter.value.length;
    if (filter.value) return count + 1;
    return count;
  }, 0);
  const hasControls = activeFilters > 0;

  function toggleFilter(columnId: FilterKey, value: string) {
    const column = table.getColumn(columnId);
    if (!column) return;

    const selectedValues = (column.getFilterValue() as string[] | undefined) ?? [];
    const nextValues = selectedValues.includes(value)
      ? selectedValues.filter((item) => item !== value)
      : [...selectedValues, value];

    column.setFilterValue(nextValues.length ? nextValues : undefined);
  }

  function clearControls() {
    table.resetColumnFilters();
  }

  return (
    <main className="min-h-screen bg-background px-4 py-10 text-foreground">
      <section className="mx-auto w-full max-w-5xl">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Reports</h1>
            <p className="text-sm text-muted-foreground">
              {isLoading
                ? "Loading tickets..."
                : `${table.getRowModel().rows.length} of ${tickets.length} reports`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <ListFilterIcon className="size-4" />
                  Filter
                  {activeFilters > 0 && (
                    <Badge variant="secondary">{activeFilters}</Badge>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-80">
                <PopoverHeader>
                  <PopoverTitle>Filter reports</PopoverTitle>
                  <PopoverDescription>
                    Narrow the list by status or category.
                  </PopoverDescription>
                </PopoverHeader>

                <FilterGroup
                  title="Status"
                  values={filterOptions.status}
                  selectedValues={
                    (table.getColumn("status")?.getFilterValue() as string[]) ??
                    []
                  }
                  onToggle={(value) => toggleFilter("status", value)}
                />

                <FilterGroup
                  title="Category"
                  values={filterOptions.category}
                  selectedValues={
                    (table.getColumn("category")?.getFilterValue() as
                      | string[]
                      | undefined) ?? []
                  }
                  onToggle={(value) => toggleFilter("category", value)}
                />

                <Button
                  type="button"
                  variant="ghost"
                  onClick={clearControls}
                  disabled={!hasControls}
                  className="w-full justify-center"
                >
                  <RotateCcwIcon className="size-4" />
                  Clear filters
                </Button>
              </PopoverContent>
            </Popover>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={clearControls}
              disabled={!hasControls}
              aria-label="Clear filters"
            >
              <RotateCcwIcon className="size-4" />
            </Button>
          </div>
        </div>

        <Card>
          <CardContent>
            {loadError && (
              <p className="mb-4 text-sm text-destructive">{loadError}</p>
            )}
            <Table className="min-w-[720px]">
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <TableHead key={header.id}>
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow key={row.id}>
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id}>
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={columns.length}
                      className="h-24 text-center text-muted-foreground"
                    >
                      {isLoading
                        ? "Loading tickets..."
                        : "No results found."}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}

function FilterGroup({
  title,
  values,
  selectedValues,
  onToggle,
}: {
  title: string;
  values: string[];
  selectedValues: string[];
  onToggle: (value: string) => void;
}) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-medium uppercase text-muted-foreground">
        {title}
      </p>
      <div className="flex flex-wrap gap-2">
        {values.map((value) => {
          const selected = selectedValues.includes(value);

          return (
            <Button
              key={value}
              type="button"
              variant={selected ? "default" : "outline"}
              size="sm"
              onClick={() => onToggle(value)}
              className="gap-1"
            >
              {selected && <CheckIcon className="size-3" />}
              {value}
            </Button>
          );
        })}
      </div>
    </div>
  );
}

function selectedValuesFilter(
  row: { getValue: (columnId: string) => unknown },
  columnId: string,
  selectedValues: string[] | undefined,
) {
  if (!selectedValues?.length) return true;

  return selectedValues.includes(String(row.getValue(columnId)));
}

function formatTicketDate(value: string) {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString();
}

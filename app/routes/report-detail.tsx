import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { DownloadIcon, FileIcon } from "lucide-react";
import type { Route } from "./+types/report-detail";
import { getTickets, type Ticket } from "../tickets-api";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";

const currentUser = {
  role: "manager",
};

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Report" },
    { name: "description", content: "Report details" },
  ];
}

export default function ReportDetail() {
  const { reportId } = useParams();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    getTickets()
      .then((tickets) => {
        setTicket(tickets.find((item) => item.id === reportId) ?? null);
        setLoadError("");
      })
      .catch((error) => {
        setLoadError(
          error instanceof Error ? error.message : "Could not load ticket.",
        );
      })
      .finally(() => setIsLoading(false));
  }, [reportId]);

  if (isLoading) {
    return (
      <ReportShell>
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-2xl">Loading report...</CardTitle>
          </CardHeader>
        </Card>
      </ReportShell>
    );
  }

  if (loadError || !ticket) {
    return (
      <ReportShell>
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-2xl">
              {loadError || "Report not found"}
            </CardTitle>
          </CardHeader>
        </Card>
      </ReportShell>
    );
  }

  return (
    <ReportShell>
      <Card className="mt-6">
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                {ticket.id}
              </p>
              <CardTitle className="mt-1 text-2xl">{ticket.title}</CardTitle>
            </div>
            <Badge variant="secondary">{ticket.status}</Badge>
          </div>
        </CardHeader>

        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-medium text-muted-foreground">
                Category
              </dt>
              <dd className="mt-1 text-sm">{ticket.category}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted-foreground">
                Created
              </dt>
              <dd className="mt-1 text-sm">
                {formatTicketDate(ticket.createdAt)}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-sm font-medium text-muted-foreground">
                Description
              </dt>
              <dd className="mt-1 text-sm">{ticket.description}</dd>
            </div>
          </dl>

          {currentUser.role === "manager" && (
            <div className="mt-6 border-t pt-6">
              <h2 className="text-sm font-medium">Files</h2>

              {ticket.files.length > 0 ? (
                <div className="mt-3 space-y-2">
                  {ticket.files.map((file) => (
                    <div
                      key={file.name}
                      className="flex items-center justify-between gap-3 rounded-md border p-3"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <FileIcon className="size-4 shrink-0 text-muted-foreground" />
                        <span className="truncate text-sm">{file.name}</span>
                      </div>
                      <Button variant="outline" size="sm" asChild>
                        <a
                          href={`data:${file.type};charset=utf-8,${encodeURIComponent(
                            file.content,
                          )}`}
                          download={file.name}
                        >
                          <DownloadIcon className="size-4" />
                          Download
                        </a>
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">
                  No files attached.
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </ReportShell>
  );
}

function ReportShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-background px-4 py-10 text-foreground">
      <section className="mx-auto w-full max-w-3xl">
        <Button variant="outline" asChild>
          <Link to="/dashboard">Back to reports</Link>
        </Button>
        {children}
      </section>
    </main>
  );
}

function formatTicketDate(value: string) {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString();
}

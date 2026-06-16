export type TicketFile = {
  name: string;
  type: string;
  content: string;
};

export type Ticket = {
  id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  createdAt: string;
  files: TicketFile[];
};

type ApiTicket = {
  ticketid?: string | number;
  id?: string | number;
  title?: string;
  subject?: string;
  description?: string;
  category?: string;
  status?: string;
  createdAt?: string;
  created?: string;
  files?: TicketFile[];
};

export async function submitTicket({
  title,
  description,
  category,
}: {
  title: string;
  description: string;
  category?: string;
}) {
  const res = await fetch(`${API_BASE}/SubmitTicket`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title,
      description,
      category,
    }),
  });

  if (!res.ok) {
    throw new Error(`Submit failed: ${res.status}`);
  }

  return res.json();
}

export async function getTickets() {
  const res = await fetch(`${API_BASE}/tickets`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  if (!res.ok) {
    throw new Error(`Fetch failed: ${res.status}`);
  }

  const tickets = (await res.json()) as ApiTicket[];

  return tickets.map(normalizeTicket);
}

export function normalizeTicket(ticket: ApiTicket): Ticket {
  const id = String(ticket.ticketid ?? ticket.id ?? "");

  return {
    id,
    title: ticket.title ?? ticket.subject ?? "Untitled ticket",
    description: ticket.description ?? "",
    category: ticket.category ?? "Technical",
    status: ticket.status ?? "Open",
    createdAt: ticket.createdAt ?? ticket.created ?? "",
    files: ticket.files ?? [],
  };
}
const API_BASE =
  "https://n052frhndl.execute-api.eu-north-1.amazonaws.com/default";

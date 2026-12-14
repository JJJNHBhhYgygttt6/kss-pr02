import type { Priority, Ticket, TicketStatus } from "./models.js";

export const STATUS_TRANSITIONS: Readonly<Record<TicketStatus, readonly TicketStatus[]>> = {
  open: ["in_progress", "closed"],
  in_progress: ["open", "resolved"],
  resolved: ["closed", "in_progress"],
  closed: [],
};

export function canTransition(from: TicketStatus, to: TicketStatus): boolean {
  return STATUS_TRANSITIONS[from].includes(to);
}

export function changeStatus(ticket: Ticket, to: TicketStatus): Ticket {
  if (!canTransition(ticket.status, to)) {
    throw new Error(`Недопустимий перехід: ${ticket.status} → ${to}`);
  }
  return { ...ticket, status: to };
}

export function priorityWeight(priority: Priority): number {
  switch (priority) {
    case "low": return 1;
    case "medium": return 2;
    case "high": return 3;
    case "critical": return 4;
    default: {
      const exhaustive: never = priority;
      throw new Error(`Невідома важливість: ${exhaustive}`);
    }
  }
}

const statuses: readonly TicketStatus[] = ["open", "in_progress", "resolved", "closed"];
const priorities: readonly Priority[] = ["low", "medium", "high", "critical"];

export function isTicket(value: unknown): value is Ticket {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const ticket = value as Record<string, unknown>;
  return Number.isInteger(ticket.id) && (ticket.id as number) > 0 &&
    typeof ticket.title === "string" && ticket.title.trim().length > 0 &&
    (ticket.description === undefined || typeof ticket.description === "string") &&
    statuses.includes(ticket.status as TicketStatus) && priorities.includes(ticket.priority as Priority) &&
    Number.isInteger(ticket.authorId) && (ticket.authorId as number) > 0 &&
    (ticket.assigneeId === null || (Number.isInteger(ticket.assigneeId) && (ticket.assigneeId as number) > 0)) &&
    typeof ticket.createdAt === "string" && Number.isFinite(Date.parse(ticket.createdAt)) &&
    Array.isArray(ticket.tags) && ticket.tags.every((tag) => typeof tag === "string");
}

export function parseTickets(json: string): Ticket[] {
  const value: unknown = JSON.parse(json);
  if (!Array.isArray(value)) throw new Error("Очікувався масив заявок");
  return value.map((entry: unknown, index: number) => {
    if (!isTicket(entry)) throw new Error(`Некоректна заявка з індексом ${index}`);
    return entry;
  });
}

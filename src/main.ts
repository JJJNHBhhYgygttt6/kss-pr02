import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { groupBy, paginate } from "./collections.js";
import { CreateTicketInput } from "./dto/create-ticket.input.js";
import { formatTicket } from "./legacy/report.js";
import type { Ticket } from "./models.js";
import { parseTickets, priorityWeight } from "./tickets.js";
import { validate } from "./validation.js";

const tickets = parseTickets(readFileSync(resolve("data/tickets.json"), "utf8"));
const openTickets = tickets.filter((ticket) => ticket.status === "open")
  .sort((a, b) => priorityWeight(b.priority) - priorityWeight(a.priority));
console.log("Відкриті заявки за пріоритетом:");
for (const ticket of openTickets) console.log(formatTicket(ticket));

console.log("Кількість заявок за станами:", Object.fromEntries(
  Object.entries(groupBy(tickets, (ticket) => ticket.status)).map(([status, list]) => [status, list?.length ?? 0]),
));
console.log("Друга сторінка заявок:", paginate<Ticket>(tickets, 2, 3));
console.log("Помилки перевірки некоректних даних:", validate(CreateTicketInput.from({ title: " ", priority: "urgent" as never })));

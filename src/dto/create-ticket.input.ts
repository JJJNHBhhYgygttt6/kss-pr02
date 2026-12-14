import { IsIn, MaxLength, Required } from "../validation.js";
import type { CreateTicketDto, Priority } from "../models.js";

const priorities: readonly Priority[] = ["low", "medium", "high", "critical"];

export class CreateTicketInput {
  @Required()
  @MaxLength(80)
  title = "";

  @MaxLength(500)
  description?: string;

  @Required()
  @IsIn(priorities)
  priority!: Priority;

  @Required()
  authorId!: number;

  static from(data: Partial<CreateTicketDto>): CreateTicketInput {
    return Object.assign(new CreateTicketInput(), data);
  }
}

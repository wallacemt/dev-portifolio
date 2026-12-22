import { ownerRequest } from "./ownerRequest";

export type McpScope = "read" | "write";
export interface McpToken {
  id: string;
  name: string;
  prefix: string;
  scope: McpScope;
  /** Pode ler os contatos recebidos. Ausente em tokens antigos. */
  leads?: boolean | null;
  expiresAt: string | null;
  lastUsedAt: string | null;
  createdAt: string;
}

export const getMcpTokens = () => ownerRequest<McpToken[]>("get", "/mcp-tokens/private");
/** `token.token` é o valor secreto e só existe nesta resposta. */
export const createMcpToken = (data: { name: string; scope: McpScope; leads: boolean; expiresInDays: number | null }) =>
  ownerRequest<{ message: string; token: McpToken & { token: string } }>("post", "/mcp-tokens/private/create", data);
export const revokeMcpToken = (id: string) => ownerRequest<{ message: string }>("delete", `/mcp-tokens/private/${id}/delete`);

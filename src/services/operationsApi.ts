import type { OperationsOverview } from "@/types/operations";
import { ownerRequest } from "./ownerRequest";

/** `refresh` ignora o cache de 30 s da API. */
export const getOperationsOverview = (refresh = false) =>
  ownerRequest<OperationsOverview>("get", `/operations/private/overview${refresh ? "?refresh=true" : ""}`);

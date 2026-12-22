import type { Interest, InterestCategory, InterestInput } from "@/types/interest";
import { ownerRequest } from "./ownerRequest";

type Saved = { message: string; interest: Interest };

export const getInterests = () => ownerRequest<Interest[]>("get", "/interests/private");
export const saveInterest = (data: Partial<InterestInput>, id?: string) =>
  id ? ownerRequest<Saved>("put", `/interests/private/${id}/update`, data) : ownerRequest<Saved>("post", "/interests/private/create", data);
export const reorderInterests = (category: InterestCategory, ids: string[]) => ownerRequest<unknown>("put", "/interests/private/reorder", { category, ids });
export const deleteInterest = (id: string) => ownerRequest<{ message: string }>("delete", `/interests/private/${id}/delete`);

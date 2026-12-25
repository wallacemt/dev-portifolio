import type { Review, ReviewStatus } from "@/types/review";
import { ownerRequest } from "./ownerRequest";

export const getReviews = () => ownerRequest<Review[]>("get", "/reviews/private");
export const setReviewStatus = (id: string, status: ReviewStatus) =>
  ownerRequest<{ message: string; review: Review }>("put", `/reviews/private/${id}/status`, { status });
export const deleteReview = (id: string) => ownerRequest<{ message: string }>("delete", `/reviews/private/${id}/delete`);

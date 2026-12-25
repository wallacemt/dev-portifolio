import { publicGet } from "@/lib/public-api";
import { ownerId } from "@/lib/axios";
import {  ServicesResponse } from "@/types/services";


export const getService = async (language: string = "pt"): Promise<ServicesResponse> => {
  try {
    return await publicGet<ServicesResponse>(`/services/owner/${ownerId}`, { language });
  } catch (error) {
    throw error;
  }
};

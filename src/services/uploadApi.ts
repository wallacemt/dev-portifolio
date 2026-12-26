import { API, setupAuth } from "@/lib/axios";
import type { UploadResult, UploadOptions } from "@/types/badges";

export const uploadSingleFile = async (
  file: string,
  options?: UploadOptions,
): Promise<{ message: string; result: UploadResult }> => {
  try {
    setupAuth();
    const response = await API.post("/upload/single", {
      file,
      ...options,
    });
    return response.data;
  } catch (error) {
    throw new Error(
      (error as { response: { data: { error: string } } }).response?.data?.error || "Erro ao fazer upload",
    );
  }
};

/**
 * Convert File to base64 string
 */
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Erro ao converter arquivo"));
      }
    };
    reader.onerror = (error) => reject(error);
  });
};

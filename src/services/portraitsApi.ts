import type { OwnerPortrait, PortraitInput } from "@/types/portrait";
import { ownerRequest } from "./ownerRequest";
import { uploadSingleFile } from "./uploadApi";

const BASE = "/portraits/private";
/** Lado maior depois de preparada: sobra para tela cheia e sobe rápido. */
const MAX_SIDE = 2600;

export const getOwnerPortraits = () => ownerRequest<OwnerPortrait[]>("get", BASE);
export const savePortrait = (data: PortraitInput, id?: string) => (id ? ownerRequest<unknown>("put", `${BASE}/${id}/update`, data) : ownerRequest<unknown>("post", `${BASE}/create`, data));
export const reorderPortraits = (ids: string[]) => ownerRequest<unknown>("put", `${BASE}/reorder`, { ids });
export const deletePortrait = (id: string) => ownerRequest<unknown>("delete", `${BASE}/${id}/delete`);

/** Redesenha a foto: endireita a que veio deitada do celular, limita o tamanho e descarta os dados da câmera, como o lugar onde foi tirada. */
export async function preparePhoto(file: Blob): Promise<Blob> {
  const image = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Não foi possível ler esta foto"))), "image/jpeg", 0.92));
}

const toDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

export async function uploadPhoto(url: string): Promise<string> {
  const photo = await (await fetch(url)).blob();
  const { result } = await uploadSingleFile(await toDataUrl(photo), { folder: "portifolio/portraits", resourceType: "image" });
  return result.url;
}

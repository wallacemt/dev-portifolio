import type { OnAir } from "@/components/Visitor/Radio/radio";
import { ownerRequest } from "./ownerRequest";

export interface RadioTrack {
  id: string;
  title: string;
  artist: string;
  seconds: number;
  /** Segundo da música original em que o trecho começa. */
  start: number;
  addedAt: string;
}
export interface RadioUsage { storedBytes: number; todayBytes: number; monthBytes: number; nowBytesPerSecond: number }
export interface OwnerRadio { onAir: boolean; listeners: number; now: OnAir; tracks: RadioTrack[]; missing?: number; usage?: RadioUsage }
export interface NewTrack { title: string; artist: string; start?: number; file: File }

const UPLOAD_TIMEOUT_MS = 180_000;

export const getRadio = () => ownerRequest<OwnerRadio>("get", "/radio/private");
export const setOnAir = (onAir: boolean) => ownerRequest<{ message: string }>("put", "/radio/private/on-air", { onAir });
/** O arquivo vai cru no corpo; a API corta, nivela o volume e guarda. */
export const addTrack = ({ file, title, artist, start }: NewTrack) => {
  const query = new URLSearchParams({ title, artist, ...(start !== undefined && { start: String(start) }) });
  return ownerRequest<{ track: RadioTrack }>("post", `/radio/private/tracks/create?${query}`, file, { timeout: UPLOAD_TIMEOUT_MS, headers: { "Content-Type": "application/octet-stream" } });
};
export const updateTrack = (id: string, credit: { title: string; artist: string }) => ownerRequest<{ message: string }>("put", `/radio/private/tracks/${id}/update`, credit);
export const deleteTrack = (id: string) => ownerRequest<{ message: string }>("delete", `/radio/private/tracks/${id}/delete`);
/** Trecho guardado, como endereço local: a rota exige o token, que um `<audio>` não envia. */
export const getTrackAudio = async (id: string) =>
  URL.createObjectURL(await ownerRequest<Blob>("get", `/radio/private/tracks/${id}/audio`, undefined, { responseType: "blob" }));

export type ArtistStatus = "allowed" | "blocked" | "pending";
export interface RadioSync {
  scannedAt: string | null;
  folder?: string | null;
  /** Vieram da pasta e sumiram dela: esperam a decisão do dono. */
  missing?: { id: string; title: string; artist: string }[];
  /** Removidas pelo dono: o agente não manda de novo. */
  removed?: { key: string; title: string; artist: string }[];
  token: { createdAt: string; usedAt: string | null } | null;
  artists: { name: string; inFolder: number; onRadio: number; status: ArtistStatus }[];
}
export const getRadioSync = () => ownerRequest<RadioSync>("get", "/radio/private/sync");
export const setRadioRules = (rules: { artists: { name: string; allowed: boolean }[] }) =>
  ownerRequest<{ message: string }>("put", "/radio/private/sync/rules", rules);
export const resolveMissing = (ids: string[], action: "remove" | "keep") => ownerRequest<{ message: string }>("put", "/radio/private/sync/missing", { ids, action });
export const restoreRemoved = (keys: string[]) => ownerRequest<{ message: string }>("put", "/radio/private/sync/removed", { keys });
export const createAgentToken = () => ownerRequest<{ token: string }>("post", "/radio/private/sync/token");
export const revokeAgentToken = () => ownerRequest<{ message: string }>("delete", "/radio/private/sync/token");

export type Voice = "pt" | "en";
export type ClipKind = "line" | "opening" | "closing" | "pips" | "hour" | "minute";
export interface AnnouncerClip { id: string; kind: ClipKind; when: string; textPt: string; textEn: string; hasPt: boolean; hasEn: boolean }
export interface ClipText { textPt: string; textEn: string; when: string }

const ANNOUNCER = "/radio/private/announcer";
// Na primeira vez a API leva as gravações para o armazém antes de responder.
export const getClips = () => ownerRequest<AnnouncerClip[]>("get", ANNOUNCER, undefined, { timeout: UPLOAD_TIMEOUT_MS });
export const createClip = (clip: ClipText & { kind: string }) => ownerRequest<{ id: string }>("post", `${ANNOUNCER}/create`, clip);
export const updateClip = (id: string, text: ClipText) => ownerRequest<{ message: string }>("put", `${ANNOUNCER}/${id}/update`, text);
export const deleteClip = (id: string) => ownerRequest<{ message: string }>("delete", `${ANNOUNCER}/${id}/delete`);
export const setClipAudio = (id: string, voice: Voice, file: File) =>
  ownerRequest<{ message: string }>("put", `${ANNOUNCER}/${id}/audio/${voice}`, file, { timeout: UPLOAD_TIMEOUT_MS, headers: { "Content-Type": "application/octet-stream" } });
export const getClipAudio = async (id: string, voice: Voice) =>
  URL.createObjectURL(await ownerRequest<Blob>("get", `${ANNOUNCER}/${id}/audio/${voice}`, undefined, { responseType: "blob" }));

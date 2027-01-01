"use client";

import { useState } from "react";
import { Check, ExternalLink, Trash2, Undo2, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Woodcut } from "@/components/Visitor/Reviews/woodcut";
import { coverOf, paper } from "@/components/Visitor/Reviews/review-dialog";
import "@/components/Visitor/Reviews/reviews.css";
import { errorMessage } from "@/services/ownerRequest";
import { deleteReview, getReviews, setReviewStatus } from "@/services/reviewsApi";
import type { Review, ReviewStatus } from "@/types/review";
import { notifyNotificationsChanged } from "../Notifications/notifications-context";
import { ConfirmDialog, EmptyState, IconButton, LoadError, OwnerPage } from "../owner-kit";
import { useLoad } from "../use-load";

const STATUS: Record<ReviewStatus, { label: string; empty: string }> = {
  pending: { label: "Para aprovar", empty: "Nenhum recado esperando" },
  approved: { label: "No site", empty: "Nenhum recado publicado" },
  rejected: { label: "Recusados", empty: "Nenhum recado recusado" },
};
const RELATIONSHIPS: Record<Review["relationship"], string> = { colleague: "Trabalhou com você", client: "Cliente", classmate: "Estudou com você", other: "Outro" };
const ASPECTS: Record<Review["aspect"], string> = { developer: "Como desenvolvedor", person: "Como pessoa" };
const DONE: Record<ReviewStatus, string> = { approved: "Publicado. Aparece no site em alguns minutos.", rejected: "Recado recusado", pending: "De volta para aprovação" };

function ReviewCard({ review, busy, onStatus, onDelete }: { review: Review; busy: boolean; onStatus: (status: ReviewStatus) => void; onDelete: () => void }) {
  const { name, role, relationship, aspect, message, link, language, createdAt, status } = review;
  return (
    <li className="flex flex-col gap-3 rounded-lg border border-white/10 owner-vidro p-4">
      <div className="flex flex-wrap items-center gap-2">
        {review.figure && <span className="grid size-12 shrink-0 place-items-center" style={{ ...paper(coverOf(review, 0).color), background: "var(--paper)" }}><Woodcut figure={coverOf(review, 0).figure} /></span>}
        <span className="break-words font-medium">{name}</span>
        {role && <span className="break-words text-sm text-muted-foreground">{role}</span>}
        <Badge variant="secondary">{RELATIONSHIPS[relationship] ?? relationship}</Badge>
        <Badge variant="outline">{ASPECTS[aspect] ?? aspect}</Badge>
      </div>
      <p lang={language} className="max-w-prose whitespace-pre-line break-words leading-relaxed">{message}</p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 text-sm text-muted-foreground">
        <time dateTime={createdAt}>{new Date(createdAt).toLocaleDateString("pt-BR")}</time>
        {link && <a href={link} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex min-w-0 items-center gap-1 break-all text-role-link hover:underline">{link}<ExternalLink className="size-4 shrink-0" /></a>}
        <span className="ml-auto flex flex-wrap items-center gap-2">
          {status !== "approved" && <Button size="sm" variant="primary" disabled={busy} onClick={() => onStatus("approved")}><Check />Publicar</Button>}
          {status === "pending" && <Button size="sm" variant="outline" disabled={busy} onClick={() => onStatus("rejected")}><X />Recusar</Button>}
          {status === "approved" && <Button size="sm" variant="outline" disabled={busy} onClick={() => onStatus("pending")}><Undo2 />Tirar do site</Button>}
          <IconButton variant="ghost" label={`Excluir o recado de ${name}`} disabled={busy} onClick={onDelete}><Trash2 className="text-red-400" /></IconButton>
        </span>
      </div>
    </li>
  );
}

export function ReviewsManager() {
  const { data, setData, error, loading, refreshing, updatedAt, reload } = useLoad(getReviews);
  const [tab, setTab] = useState<ReviewStatus>("pending");
  const [busy, setBusy] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Review | null>(null);
  const of = (status: ReviewStatus) => data?.filter((review) => review.status === status) ?? [];

  const changeStatus = async (review: Review, status: ReviewStatus) => {
    setBusy(review.id);
    try {
      await setReviewStatus(review.id, status);
      setData((current) => current?.map((item) => (item.id === review.id ? { ...item, status } : item)) ?? null);
      toast.success(DONE[status]);
      notifyNotificationsChanged();
    } catch (reason) {
      toast.error(errorMessage(reason));
    } finally {
      setBusy(null);
    }
  };

  return (
    <OwnerPage
      title="Avaliações" description="Recados de colegas e clientes. Só aparecem na landing depois que você publica."
      onRefresh={reload} refreshing={refreshing} updatedAt={updatedAt}
      help={<p>Os recados chegam pelo formulário do site. Só os publicados aparecem, na seção de recados da landing e na página Avaliações.</p>}
    >
      {error && <LoadError full={!data} message={error} onRetry={reload} />}
      {!data && loading && <Skeleton className="h-60 w-full" />}
      {data && (
        <Tabs value={tab} onValueChange={(value) => setTab(value as ReviewStatus)}>
          <TabsList className="owner-vidro h-auto w-full flex-wrap">
            {Object.entries(STATUS).map(([key, { label }]) => (
              <TabsTrigger key={key} value={key} className="h-8">{label}<span className="text-xs text-muted-foreground tabular-nums">{of(key as ReviewStatus).length}</span></TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value={tab} className="pt-2">
            {of(tab).length === 0 ? (
              <EmptyState figure="vazio" title={STATUS[tab].empty}>Peça a colegas e clientes que escrevam pela landing, na seção de recados.</EmptyState>
            ) : (
              <ul className="space-y-3">
                {of(tab).map((review) => (
                  <ReviewCard key={review.id} review={review} busy={busy === review.id} onStatus={(status) => changeStatus(review, status)} onDelete={() => setDeleting(review)} />
                ))}
              </ul>
            )}
          </TabsContent>
        </Tabs>
      )}
      <ConfirmDialog
        open={!!deleting} title="Excluir recado" onClose={() => setDeleting(null)}
        onConfirm={async () => { if (deleting) await deleteReview(deleting.id); toast.success("Recado excluído"); notifyNotificationsChanged(); await reload(); }}
      >
        O recado de {deleting?.name} será apagado de vez. Para só esconder do site, use Recusar.
      </ConfirmDialog>
    </OwnerPage>
  );
}

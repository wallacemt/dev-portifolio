"use client";

import { CheckCircle2, Edit, ExternalLink, FileText, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge as Tag } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { matchOption } from "@/lib/validations/shared";
import { deleteBadge } from "@/services/badgeApi";
import { deleteCertification } from "@/services/certificationApi";
import { concludedFormation, deleteFormation } from "@/services/formationApi";
import { errorMessage } from "@/services/ownerRequest";
import { type Badge, CERTIFICATION_STATUS, type Certification } from "@/types/badges";
import { FORMATION_TYPES, type Formation } from "@/types/formations";
import { ActionsMenu, type CardActions, EntityCard, EntityList, type MenuAction } from "../entity-list";
import { OwnerPage, OwnerTabs } from "../owner-kit";
import { useOwnerList } from "../use-owner-list";
import { BadgeForm } from "./_components/badge-form";
import { CertificationForm } from "./_components/certification-form";
import { FormationForm } from "./_components/formation-form";

const PATH = "/owner/education";
const date = (value: string, options: Intl.DateTimeFormatOptions = {}) => new Date(value).toLocaleDateString("pt-BR", { timeZone: "UTC", ...options });
const month = (value: string) => date(value, { month: "short", year: "numeric" });

function Actions({ title, onEdit, onDelete, extra = [] }: Pick<CardActions, "onEdit" | "onDelete"> & { title: string; extra?: MenuAction[] }) {
  return (
    <>
      <Button variant="outline" onClick={onEdit}><Edit />Editar</Button>
      <ActionsMenu title={title} actions={[...extra, { label: "Excluir", icon: Trash2, onSelect: onDelete, destructive: true }]} />
    </>
  );
}

function FormationCard({ item, view, refresh, ...actions }: CardActions & { item: Formation }) {
  const conclude = async () => {
    try {
      await concludedFormation(item.id);
      toast.success("Formação concluída");
      refresh();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };
  return (
    <EntityCard
      view={view} title={item.title} image={item.image} contain
      badges={<>
        <Tag variant="secondary">{FORMATION_TYPES[matchOption(FORMATION_TYPES, item.type)] ?? item.type}</Tag>
        <Tag variant={item.concluded ? "default" : "outline"}>{item.concluded ? "Concluída" : "Em andamento"}</Tag>
      </>}
      facts={[`${month(item.initialDate)} a ${month(item.endDate)}`, `${item.workload.toLocaleString("pt-BR")} horas`]}
      actions={<Actions {...actions} title={item.title} extra={[
        { label: "Marcar como concluída", icon: CheckCircle2, onSelect: conclude, hidden: item.concluded },
        { label: "Ver certificado", icon: ExternalLink, href: item.certificationUrl, hidden: !item.certificationUrl },
      ]} />}
    >
      <p className="truncate text-sm">{item.institution}</p>
      <p className="line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
    </EntityCard>
  );
}

function CertificationCard({ item, view, onEdit, onDelete }: CardActions & { item: Certification }) {
  const when = item.status === "obtained"
    ? item.issueDate && `Emitida em ${date(item.issueDate)}`
    : item.targetDate ? `Prevista para ${month(item.targetDate)}` : "Sem previsão";
  return (
    <EntityCard
      view={view} title={item.title} image={item.badgeImageUrl} contain
      badges={<>
        <Tag variant={item.status === "obtained" ? "default" : "outline"}>{CERTIFICATION_STATUS[item.status]}</Tag>
        {item.featured && <Tag variant="secondary">Destaque</Tag>}
      </>}
      facts={[when, item.expirationDate && `Válida até ${date(item.expirationDate)}`]}
      actions={<Actions title={item.title} onEdit={onEdit} onDelete={onDelete} extra={[
        { label: "Ver credencial", icon: ExternalLink, href: item.credentialUrl, hidden: !item.credentialUrl },
        { label: "Abrir PDF", icon: FileText, href: item.certificateFile, hidden: !item.certificateFile },
      ]} />}
    >
      <p className="truncate text-sm">{item.issuer}</p>
      <p className="line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
    </EntityCard>
  );
}

function BadgeCard({ item, view, onEdit, onDelete }: CardActions & { item: Badge }) {
  return (
    <EntityCard
      view={view} title={item.title} image={item.imageUrl} contain facts={[`Emitido em ${date(item.issueDate)}`]}
      actions={<Actions title={item.title} onEdit={onEdit} onDelete={onDelete} extra={[{ label: "Ver badge", icon: ExternalLink, href: item.badgeUrl, hidden: !item.badgeUrl }]} />}
    >
      <p className="truncate text-sm">{item.issuer}</p>
      <p className="line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
    </EntityCard>
  );
}

export function FormationClientManager({ initial }: { initial: Formation | "new" | null }) {
  const formations = useOwnerList<Formation>("formations");
  const certifications = useOwnerList<Certification>("certifications");
  const badges = useOwnerList<Badge>("badges");
  const lists = [formations, certifications, badges];
  const reads = lists.map(({ updatedAt }) => updatedAt);
  return (
    <OwnerPage
      title="Formações" description="Cursos, certificações e badges."
      onRefresh={() => lists.forEach((list) => list.refresh())}
      refreshing={lists.some((list) => list.loading)}
      updatedAt={reads.every((at) => at !== null) ? Math.min(...reads as number[]) : null}
      help={<p>Formações aparecem na página Formação e na trajetória da landing. Certificações e badges aparecem na página Formação e na tela de certificações da landing.</p>}
    >
      <OwnerTabs tabs={[
        { value: "formacoes", label: "Formações", content: (
          <EntityList<Formation>
            list={formations} collection="formations" newLabel="Nova formação" noun="formação" path={PATH} initial={initial} onDelete={deleteFormation}
            renderCard={(item, actions) => <FormationCard item={item} {...actions} />} renderForm={(props) => <FormationForm {...props} />}
          />
        ) },
        { value: "certificacoes", label: "Certificações", content: (
          <EntityList<Certification>
            list={certifications} collection="certifications" newLabel="Nova certificação" noun="certificação" path={PATH} onDelete={deleteCertification}
            renderCard={(item, actions) => <CertificationCard item={item} {...actions} />} renderForm={(props) => <CertificationForm {...props} />}
          />
        ) },
        { value: "badges", label: "Badges", content: (
          <EntityList<Badge>
            list={badges} collection="badges" newLabel="Novo badge" noun="badge" path={PATH} onDelete={deleteBadge}
            renderCard={(item, actions) => <BadgeCard item={item} {...actions} />} renderForm={(props) => <BadgeForm {...props} />}
          />
        ) },
      ]} />
    </OwnerPage>
  );
}

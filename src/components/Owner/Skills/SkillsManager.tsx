"use client";

import { Edit, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { matchOption } from "@/lib/validations/shared";
import { deleteSkill } from "@/services/skillsApi";
import { SKILL_TYPES, STACKS, type Skill } from "@/types/skills";
import { ActionsMenu, EntityCard, EntityList } from "../entity-list";
import { OwnerPage } from "../owner-kit";
import { useOwnerList } from "../use-owner-list";
import { SkillForm } from "./_components/skill-form";

export function SkillsManager({ initial }: { initial: Skill | "new" | null }) {
  const list = useOwnerList<Skill>("skills");
  return (
    <OwnerPage
      title="Habilidades" description="Tecnologias e o que você domina em cada uma."
      onRefresh={list.refresh} refreshing={list.loading} updatedAt={list.updatedAt}
      help={<p>Aparecem na página Skills do site. Os destaques da landing são contados pelas tecnologias dos projetos, não por este cadastro.</p>}
    >
      <EntityList<Skill>
        list={list} collection="skills" newLabel="Nova habilidade" noun="habilidade" path="/owner/skills" initial={initial} onDelete={deleteSkill}
        renderForm={(props) => <SkillForm {...props} />}
        renderCard={(skill, { view, onEdit, onDelete }) => (
          <EntityCard
            view={view} title={skill.title} image={skill.image} contain
            badges={<>
              <Badge variant="secondary">{STACKS[skill.stack] ?? skill.stack}</Badge>
              <Badge variant="outline">{SKILL_TYPES[matchOption(SKILL_TYPES, skill.type)] ?? skill.type}</Badge>
            </>}
            facts={[`${skill.subSkils.length} ${skill.subSkils.length === 1 ? "tópico" : "tópicos"}`]}
            actions={<>
              <Button variant="outline" onClick={onEdit}><Edit />Editar</Button>
              <ActionsMenu title={skill.title} actions={[{ label: "Excluir", icon: Trash2, onSelect: onDelete, destructive: true }]} />
            </>}
          >
            <p className="line-clamp-2 text-sm text-muted-foreground" title={skill.subSkils.join(", ")}>{skill.subSkils.join(" · ")}</p>
          </EntityCard>
        )}
      />
    </OwnerPage>
  );
}

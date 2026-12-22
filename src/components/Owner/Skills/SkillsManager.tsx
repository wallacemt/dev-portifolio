"use client";

import { Edit, SmartphoneCharging, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { matchOption } from "@/lib/validations/shared";
import { deleteSkill } from "@/services/skillsApi";
import { SKILL_TYPES, STACKS, type Skill } from "@/types/skills";
import { ActionsMenu, EntityCard, EntityList } from "../entity-list";
import { OwnerPage } from "../owner-kit";
import { SkillForm } from "./_components/skill-form";

export function SkillsManager({ initial }: { initial: Skill | "new" | null }) {
  return (
    <OwnerPage title="Habilidades" icon={<SmartphoneCharging className="size-6" />} description="Tecnologias e o que você domina em cada uma.">
      <EntityList<Skill>
        collection="skills" newLabel="Nova habilidade" noun="habilidade" path="/owner/skills" initial={initial} onDelete={deleteSkill}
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

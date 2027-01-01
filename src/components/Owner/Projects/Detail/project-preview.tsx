"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageOff } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { AdminProject } from "@/types/projectInsights";
import { EmptyState } from "../../owner-kit";

function LivePreview({ url, title }: { url: string; title: string }) {
  if (!url.startsWith("https://")) return <EmptyState title="Preview ao vivo indisponível">O link do deploy precisa usar https.</EmptyState>;
  // Mesma origem com scripts anularia o sandbox; nesse caso o app roda isolado, sem cookies nem storage.
  const sandbox = `allow-scripts allow-forms${new URL(url).origin === window.location.origin ? "" : " allow-same-origin"}`;
  return (
    <>
      <iframe src={url} title={`Página inicial de ${title}`} sandbox={sandbox} referrerPolicy="no-referrer" className="aspect-[4/5] w-full rounded-md border border-white/10 bg-white sm:aspect-video" />
      <p className="mt-2 text-xs text-muted-foreground">Em branco? Alguns sites não permitem ser exibidos dentro de outra página. Use “Abrir app”.</p>
    </>
  );
}

export function ProjectPreview({ project }: { project: AdminProject }) {
  const [tab, setTab] = useState("capture");
  return (
    <Card className="owner-vidro">
      <Tabs value={tab} onValueChange={setTab}>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <CardTitle>Página inicial</CardTitle>
          <TabsList>
            <TabsTrigger value="capture">Capa atual</TabsTrigger>
            <TabsTrigger value="live" disabled={!project.deployment}>Ao vivo</TabsTrigger>
          </TabsList>
        </CardHeader>
        <CardContent>
          <TabsContent value="capture">
            {project.previewImage
              ? <Image key={project.previewImage} src={project.previewImage} alt={`Capa de ${project.title}`} width={1280} height={720} unoptimized className="aspect-video w-full rounded-md object-cover object-top" />
              : <EmptyState icon={<ImageOff />} title="Sem imagem de capa" />}
          </TabsContent>
          <TabsContent value="live">{project.deployment && <LivePreview url={project.deployment} title={project.title} />}</TabsContent>
        </CardContent>
      </Tabs>
    </Card>
  );
}

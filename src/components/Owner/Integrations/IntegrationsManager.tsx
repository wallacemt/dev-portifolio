"use client";

import { type FormEvent, useState } from "react";
import { Check, KeyRound, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getBaseURL } from "@/lib/axios";
import { createMcpToken, getMcpTokens, type McpScope, type McpToken, revokeMcpToken } from "@/services/mcpTokensApi";
import { errorMessage } from "@/services/ownerRequest";
import { CopyBlock } from "../copy-block";
import { ConfirmDialog, EmptyState, Field, LoadError, OwnerPage, SubmitButton, selectClass } from "../owner-kit";
import { useLoad } from "../use-load";
import { AiModelConfig, useModelConfig } from "./_components/ai-model-config";

const SCOPES: Record<McpScope, string> = { read: "Só leitura", write: "Leitura e escrita" };
const CAN = [
  "Resumir pendências, visitantes e métricas do portfólio e dos projetos",
  "Ler perfil, projetos, skills, formações, certificações, badges, experiências e interesses",
  "Criar e editar esses conteúdos (com escrita); a tradução é automática",
  "Montar um projeto novo a partir do GitHub, capturar as telas do app e configurar o Umami",
  "Ler os contatos recebidos, só se você permitir ao criar o token",
];
const CANNOT = ["Excluir conteúdo ou contatos", "Enviar respostas aos contatos", "Mudar e-mail, senha ou palavra secreta", "Criar ou revogar tokens"];
const TOKEN_PLACEHOLDER = "SEU_TOKEN";

const date = (value: string) => new Date(value).toLocaleDateString("pt-BR");
const isExpired = (token: McpToken) => Boolean(token.expiresAt && new Date(token.expiresAt) < new Date());

function ConnectionGuide({ token }: { token: string }) {
  const url = `${getBaseURL()}/mcp`;
  const cli = `claude mcp add --transport http portfolio ${url} --header "Authorization: Bearer ${token}"`;
  const json = JSON.stringify({ mcpServers: { portfolio: { type: "http", url, headers: { Authorization: `Bearer ${token}` } } } }, null, 2);
  return (
    <Tabs defaultValue="cli">
      <TabsList><TabsTrigger value="cli">Claude Code</TabsTrigger><TabsTrigger value="json">Outros clientes</TabsTrigger></TabsList>
      <TabsContent value="cli" className="space-y-2"><p className="text-sm">Rode no terminal:</p><CopyBlock text={cli} label="comando do Claude Code" /></TabsContent>
      <TabsContent value="json" className="space-y-2">
        <p className="text-sm">Cole na configuração de servidores MCP. O cliente precisa aceitar HTTP com cabeçalho de autorização; os que só usam login OAuth não conectam.</p>
        <CopyBlock text={json} label="configuração JSON" />
      </TabsContent>
    </Tabs>
  );
}

function CreateToken({ onCreated }: { onCreated: (value: string) => void }) {
  const [pending, setPending] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const days = Number(data.get("days"));
    setPending(true);
    try {
      const { token } = await createMcpToken({ name: String(data.get("name")).trim(), scope: data.get("scope") as McpScope, leads: data.has("leads"), expiresInDays: days || null });
      form.reset();
      onCreated(token.token);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setPending(false);
    }
  };
  return (
    <form onSubmit={submit} className="grid items-end gap-4 md:grid-cols-[2fr_1fr_1fr_auto]">
      <Field label="Nome"><Input name="name" required maxLength={60} placeholder="Claude no notebook" /></Field>
      <Field label="Permissão">
        <select name="scope" className={selectClass} defaultValue="read">{Object.entries(SCOPES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
      </Field>
      <Field label="Validade">
        <select name="days" className={selectClass} defaultValue="90"><option value="30">30 dias</option><option value="90">90 dias</option><option value="365">1 ano</option><option value="">Sem validade</option></select>
      </Field>
      <label className="flex items-start gap-3 text-sm md:col-span-full">
        <input type="checkbox" name="leads" className="mt-0.5 size-4 shrink-0 accent-role-action" aria-describedby="leads-hint" />
        <span>
          Permitir ver os contatos recebidos
          <span id="leads-hint" className="block text-muted-foreground">Nome, e-mail, telefone e mensagem de quem escreveu serão enviados ao provedor do modelo de IA.</span>
        </span>
      </label>
      <SubmitButton type="submit" className="md:col-start-4 md:row-start-1" pending={pending}>{!pending && <KeyRound />}Criar token</SubmitButton>
    </form>
  );
}

function TokenRow({ token, onRevoke }: { token: McpToken; onRevoke: () => void }) {
  const expired = isExpired(token);
  return (
    <li className="flex flex-wrap items-center gap-3 py-3">
      <div className="min-w-0 flex-1 basis-60">
        <p className="flex flex-wrap items-center gap-2">
          <span className="break-words font-medium">{token.name}</span>
          <Badge variant={token.scope === "write" ? "default" : "secondary"}>{SCOPES[token.scope]}</Badge>
          {token.leads && <Badge variant="outline">Vê contatos</Badge>}
          {expired && <Badge variant="destructive">Expirado</Badge>}
        </p>
        <p className="text-sm text-muted-foreground">
          <code>{token.prefix}…</code> · criado em {date(token.createdAt)} · {token.lastUsedAt ? `usado em ${date(token.lastUsedAt)}` : "nunca usado"} · {token.expiresAt ? `${expired ? "expirou" : "expira"} em ${date(token.expiresAt)}` : "sem validade"}
        </p>
      </div>
      <Button variant="destructive" size="sm" onClick={onRevoke}><Trash2 />Revogar</Button>
    </li>
  );
}

export function IntegrationsManager() {
  const { data: tokens, error, loading, refreshing, updatedAt, reload } = useLoad(getMcpTokens);
  const model = useModelConfig();
  const [created, setCreated] = useState<string | null>(null);
  const [revoking, setRevoking] = useState<McpToken | null>(null);

  return (
    <OwnerPage
      title="Integrações" description="Escolha o modelo usado pelo portfólio e conecte ferramentas de IA pelo protocolo MCP."
      onRefresh={() => Promise.all([reload(), model.reload()])} refreshing={refreshing || model.refreshing}
      updatedAt={updatedAt !== null && model.updatedAt !== null ? Math.min(updatedAt, model.updatedAt) : null}
      help={<p>O modelo escolhido faz as funções de IA da API, como as traduções; os tokens ligam ferramentas de IA ao painel. Nada desta tela aparece no site.</p>}
    >
      <div className="space-y-6">
        <AiModelConfig load={model} />
        <Card className="owner-vidro">
          <CardHeader><CardTitle>Tokens de acesso</CardTitle><CardDescription>Use um token para cada cliente; assim dá para revogar um sem afetar os outros.</CardDescription></CardHeader>
          <CardContent className="space-y-5">
            <CreateToken onCreated={(value) => { setCreated(value); reload(); }} />
            {created && (
              <div role="status" className="space-y-3 rounded-lg border border-role-action p-4">
                <p className="font-medium">Token criado. Copie agora: ele não será mostrado de novo.</p>
                <CopyBlock text={created} label="token" />
                <Button variant="outline" size="sm" onClick={() => setCreated(null)}><Check />Já copiei</Button>
              </div>
            )}
            {error && <LoadError full={!tokens && !model.error} message={error} onRetry={reload} />}
            {!tokens && loading && <Skeleton className="h-16 w-full" />}
            {tokens?.length === 0 && <EmptyState figure="vazio" title="Nenhum token criado" />}
            {!!tokens?.length && <ul className="divide-y divide-white/10">{tokens.map((token) => <TokenRow key={token.id} token={token} onRevoke={() => setRevoking(token)} />)}</ul>}
          </CardContent>
        </Card>

        <Card className="owner-vidro">
          <CardHeader><CardTitle>Como conectar</CardTitle><CardDescription>{created ? "Já com o token que você acabou de criar." : `Troque ${TOKEN_PLACEHOLDER} pelo token criado acima.`}</CardDescription></CardHeader>
          <CardContent><ConnectionGuide token={created ?? TOKEN_PLACEHOLDER} /></CardContent>
        </Card>

        <Card className="owner-vidro">
          <CardHeader><CardTitle>O que o modelo pode fazer</CardTitle></CardHeader>
          <CardContent className="grid gap-6 text-sm md:grid-cols-2">
            <div><h3 className="mb-2 font-medium">Pode</h3><ul className="space-y-2">{CAN.map((text) => <li key={text} className="flex gap-2"><Check className="size-4 shrink-0 translate-y-0.5 text-green-400" />{text}</li>)}</ul></div>
            <div><h3 className="mb-2 font-medium">Não pode</h3><ul className="space-y-2">{CANNOT.map((text) => <li key={text} className="flex gap-2"><X className="size-4 shrink-0 translate-y-0.5 text-red-400" />{text}</li>)}</ul></div>
          </CardContent>
        </Card>
      </div>
      <ConfirmDialog
        open={!!revoking} title="Revogar token" confirmLabel="Revogar" onClose={() => setRevoking(null)}
        onConfirm={async () => { if (revoking) await revokeMcpToken(revoking.id); toast.success("Token revogado"); await reload(); }}
      >
        O cliente que usa “{revoking?.name}” perde o acesso na hora.
      </ConfirmDialog>
    </OwnerPage>
  );
}

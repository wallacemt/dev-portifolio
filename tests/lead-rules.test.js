import { describe, expect, it } from "bun:test";
import { checkLead, EMPTY_LEAD, extrasFor, leadBody, leadDetails, leadMail, STEPS } from "../src/components/Visitor/Contact/lead-rules";

const visit = { language: "pt", source: "services", elapsedMs: 9000, turnstileToken: "t", prefilled: true, website: "", referrer: "", query: new URLSearchParams("utm_source=linkedin") };
const project = { ...EMPTY_LEAD, service: "mobile-app", description: "Um app para agendar aulas de violino.", name: " Ana ", email: "ana@example.com" };

describe("pedido de contato", () => {
  it("cobra só os campos da etapa", () => {
    expect(checkLead(EMPTY_LEAD, STEPS.project[0])).toEqual({ service: "choose" });
    expect(checkLead(EMPTY_LEAD, STEPS.project[2])).toEqual({ name: "required", email: "required" });
    expect(checkLead({ ...project, description: "curto" }, STEPS.project[1])).toEqual({ description: "short" });
    for (const fields of STEPS.project) expect(checkLead(project, fields)).toEqual({});
  });
  it("pede telefone só para quem quer resposta por WhatsApp", () => {
    const whats = { ...project, preferredChannel: "whatsapp" };
    expect(checkLead(whats, ["phone"])).toEqual({ phone: "required" });
    expect(checkLead({ ...whats, phone: "abc" }, ["phone"])).toEqual({ phone: "phone" });
    expect(checkLead({ ...whats, phone: "+55 (71) 90000-0000" }, ["phone"])).toEqual({});
  });
  it("recusa link de vaga que não seja endereço da web", () => {
    const job = { ...EMPTY_LEAD, kind: "recruiter", jobUrl: "javascript:alert(1)" };
    expect(checkLead(job, ["jobUrl"])).toEqual({ jobUrl: "link" });
  });
  it("não envia campo vazio nem campo do outro tipo de pedido", () => {
    const body = leadBody({ ...project, phone: "71900000000", jobUrl: "https://x.dev" }, visit);
    expect(body).toMatchObject({ name: "Ana", service: "mobile-app", serviceIdPrefilled: true, utmSource: "linkedin" });
    for (const key of ["phone", "jobUrl", "company", "referrer", "serviceOther"]) expect(key in body).toBe(false);
  });
  it("complementa só com o que o serviço pergunta", () => {
    expect(extrasFor("devops")).toEqual(["hasInfra"]);
    expect(leadDetails(project, "mobile")).toBeNull();
    expect(leadDetails({ ...project, platforms: ["Android"], hasInfra: "yes", stage: "idea" }, "mobile")).toEqual({ stage: "idea", notes: "Android" });
  });
  it("monta o e-mail com o texto escapado", () => {
    expect(leadMail("a@b.co", project, "App & web")).toContain("subject=App%20%26%20web&body=App%20%26%20web%0A%0AUm%20app");
  });
});

it("a verificação leva a ação que a API exige", async () => {
  // As chaves de teste da Cloudflare aceitam sem ela: só a produção acusaria a falta.
  const source = await Bun.file(new URL("../src/components/Visitor/Contact/turnstile.ts", import.meta.url)).text();
  expect(source).toContain('LEAD_ACTION = "lead"');
  expect(source).toMatch(/sitekey: SITE_KEY, action: LEAD_ACTION/);
});

import { expect, test } from "bun:test";
import { certificationSchema, certificationToForm, certificationToPayload } from "../src/lib/validations/credentials";
import { formationFromJson, formationSchema, formationToForm, formationToPayload } from "../src/lib/validations/formations";
import { accountSchema, accountToForm, accountToPayload } from "../src/lib/validations/owner";
import { projectFormSchema, projectFromJson, projectToForm } from "../src/lib/validations/project";
import { dateInput } from "../src/lib/validations/shared";
import { skillFromJson, skillSchema, skillToForm } from "../src/lib/validations/skills";

const image = "https://res.cloudinary.com/x/Capa.PNG";

test("data abre e volta no mesmo dia, sem depender do fuso", () => {
  expect(dateInput("2024-01-01T00:00:00.000Z")).toBe("2024-01-01");
  expect(dateInput("inválida")).toBe("");
  const saved = { title: "ADS", institution: "Faculdade", type: "technologist", workload: 2000, description: "Curso superior.", image, certificationUrl: null, concluded: false, initialDate: "2024-01-01T00:00:00.000Z", endDate: "2026-12-01T00:00:00.000Z" };
  const data = formationSchema.parse(formationToForm(saved));
  expect(formationToPayload(data)).toMatchObject({ initialDate: new Date(saved.initialDate), endDate: new Date(saved.endDate), certificationUrl: "" });
  expect(formationSchema.safeParse({ ...data, endDate: "2023-01-01" }).success).toBe(false);
});

test("projeto sem links nem logo pode ser editado", () => {
  const saved = { title: "Critix", description: "Plataforma de filmes.", techs: ["react"], previewImage: image, logoUrl: null, screenshots: [], deployment: null, frontend: null, backend: null, videos: [] };
  expect(projectFormSchema.parse(projectToForm(saved))).toMatchObject({ deployment: "", landing: "", logoUrl: "" });
  expect(projectToForm({ ...saved, landing: "https://critix.com/sobre" }).landing).toBe("https://critix.com/sobre");
});

test("tipo antigo da habilidade é reconhecido e valor desconhecido fica em branco", () => {
  const saved = { title: "Go", image, stack: "Backend", type: "progamationLenguage", subSkils: ["Goroutines"] };
  expect(skillSchema.parse(skillToForm(saved))).toMatchObject({ stack: "backend", type: "programmingLanguage" });
  expect(skillToForm({ ...saved, type: "xyz" }).type).toBe("");
});

test("JSON preenche sem alterar a URL da imagem", () => {
  expect(skillFromJson({ title: "Bun", image, stack: "backend", type: "Tools", subSkils: ["Testes"] })).toMatchObject({ image, type: "tools" });
  expect(formationFromJson({ tipo: "Course", imagePreview: image, dataInicio: "2026-01-10", cargahoraria: "40" })).toMatchObject({ type: "course", image, initialDate: "2026-01-10", workload: 40 });
  expect(projectFromJson({ technologys: ["React"], previewImage: image, screenshots: "x" })).toMatchObject({ techs: ["react"], previewImage: image, screenshots: undefined });
});

test("perfil: vazio limpa foto e currículo, e senha só vai quando digitada", () => {
  const owner = { name: "Nome", email: "o@x.com", occupation: "Dev", about: "Sobre mim aqui", birthDate: "2000-01-01T00:00:00.000Z", avatar: null };
  const payload = accountToPayload(accountSchema.parse(accountToForm(owner)));
  expect(payload).toMatchObject({ avatar: "", cvLinkPT: "", birthDate: new Date("2000-01-01T00:00:00.000Z") });
  expect("password" in payload).toBe(false);
  expect(accountSchema.safeParse({ ...accountToForm(owner), password: "1234567" }).success).toBe(false);
});

test("certificação obtida exige emissão e credencial; a troca de situação limpa a outra data", () => {
  const form = certificationToForm({ title: "AWS Dev", description: "Nuvem na AWS.", issuer: "AWS", status: "in_progress", targetDate: "2027-03-01T00:00:00.000Z" });
  expect(certificationSchema.safeParse(form).success).toBe(true);
  expect(certificationSchema.safeParse({ ...form, status: "obtained" }).success).toBe(false);
  expect(certificationToPayload({ ...form, status: "obtained" }).targetDate).toBe("");
});

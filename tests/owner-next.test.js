import { expect, test } from "bun:test";
import { ownerNext } from "../src/lib/owner-next";

test("aceita caminhos do painel com consulta e fragmento", () => {
  for (const path of [
    "/owner",
    "/owner/leads",
    "/owner/account?tab=orcamento#faixas",
    "/owner/projects/?search=Som%20%26%20luz",
    "/owner/projects/edi%C3%A7%C3%A3o",
  ]) {
    expect(ownerNext(path)).toBe(path);
  }
});

test("recusa caminhos externos, ambíguos e retornos ao login", () => {
  for (const path of [
    undefined, ["/owner/leads"], "", "https://host/owner", "//host/owner", "/owner.evil",
    "/owner\\leads", "/\\host/owner", "/owner//leads", "/owner/\tleads", "/owner/auth ",
    "/owner/auth", "/owner/auth/?step=login", "/owner/auth/verify",
    "%2Fowner%2Fleads", "/owner%2fleads", "/owner/%2Fhost", "/owner/%5Cleads", "/owner/%00",
    "/owner/%2561uth", "/owner/%61uth", "/owner/%", "/owner/../watch", "/owner/leads/%2e%2e/auth",
  ]) {
    expect(ownerNext(path)).toBeNull();
  }
});

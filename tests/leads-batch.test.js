import { afterAll, afterEach, expect, spyOn, test } from "bun:test";
import * as requests from "../src/services/ownerRequest";
import { LEAD_BATCH_LIMIT, updateLeadStatusBatch } from "../src/services/leadsApi";

const request = spyOn(requests, "ownerRequest");

afterEach(() => request.mockReset());
afterAll(() => request.mockRestore());

test("envia o lote com motivo e preserva o resultado de cada contato", async () => {
  const results = [{ id: "a", ok: true, status: "archived" }, { id: "b", ok: false, error: "not_found" }];
  request.mockResolvedValueOnce({ results });

  expect(await updateLeadStatusBatch(["a", "b"], "archived", "spam")).toEqual(results);
  expect(request.mock.calls).toEqual([
    ["put", "/leads/private/status/batch", { ids: ["a", "b"], status: "archived", archivedReason: "spam" }],
  ]);
});

test("se a rota não existe, tenta cada contato e segue mesmo com uma falha", async () => {
  request.mockRejectedValueOnce(Object.assign(new Error("Rota ausente"), { status: 404 }));
  request.mockRejectedValueOnce(new Error("Contato ausente"));
  request.mockResolvedValueOnce({ lead: { status: "new" } });

  expect(await updateLeadStatusBatch(["a", "b"], "new")).toEqual([
    { id: "a", ok: false }, { id: "b", ok: true, status: "new" },
  ]);
  expect(request.mock.calls.map(([, url]) => url)).toEqual([
    "/leads/private/status/batch", "/leads/private/a/status", "/leads/private/b/status",
  ]);
});

test("não reaplica escritas quando o servidor retorna outro erro", async () => {
  request.mockRejectedValueOnce(Object.assign(new Error("Falha no servidor"), { status: 503 }));

  await expect(updateLeadStatusBatch(["a"], "replied")).rejects.toThrow("Falha no servidor");
  expect(request).toHaveBeenCalledTimes(1);
});

test("recusa um lote acima do limite antes de chamar a API", async () => {
  const ids = Array.from({ length: LEAD_BATCH_LIMIT + 1 }, (_, index) => String(index));

  await expect(updateLeadStatusBatch(ids, "seen")).rejects.toThrow("Selecione até 50 contatos por vez.");
  expect(request).not.toHaveBeenCalled();
});

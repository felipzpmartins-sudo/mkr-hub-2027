import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  system: vi.fn(),
  transaction: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/db", () => ({
  ensureHubSchema: vi.fn(),
  db: {
    system: { findUnique: mocks.system },
    $transaction: mocks.transaction,
  },
}));

import { provisionMakerWalletUser } from "@/services/central-purchases";

const identity = (role: "ADMIN" | "USER" | "RESTRICTED") => ({
  accessToken: "wallet-token",
  subject: "wallet-user",
  email: "diretoria@example.com",
  name: "Pessoa",
  role,
});

beforeEach(() => {
  mocks.system.mockReset().mockResolvedValue({ id: "wallet-system", slug: "maker-wallet" });
  mocks.transaction.mockReset().mockResolvedValue({ id: "hub-user" });
});

describe("login do HUB pelo Maker Wallet", () => {
  it("recusa uma conta do Wallet que nunca foi autorizada (RESTRICTED)", async () => {
    // Qualquer pessoa podia se cadastrar no Wallet com o e-mail de outra.
    expect(await provisionMakerWalletUser(identity("RESTRICTED"))).toBeNull();
    expect(mocks.transaction).not.toHaveBeenCalled();
  });

  it("continua aceitando uma conta do Wallet autorizada", async () => {
    expect(await provisionMakerWalletUser(identity("USER"))).toEqual({ id: "hub-user" });
    expect(mocks.transaction).toHaveBeenCalledOnce();
  });
});

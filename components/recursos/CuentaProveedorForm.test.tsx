// @vitest-environment jsdom
//
// components/recursos/CuentaProveedorForm.test.tsx
// FE-004: docs/project/07-tests/FE-004.md — T-FE004-U01.
//
// No hay validación de campo-vacío optimista en cliente (FE-004
// "Comportamiento") — el submit se dispara igual con el form vacío, y es
// el rechazo del servidor (mockeado acá) el que produce el toast. Por
// eso el test no llena ningún campo antes de hacer click en "Guardar",
// igual que el script original del spec.
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { ConvexError } from "convex/values";
import { CuentaProveedorForm } from "./CuentaProveedorForm";
import { Toaster } from "@/components/ui/sonner";

const mockCreateMutation = vi.fn();

vi.mock("convex/react", () => ({
  useMutation: () => mockCreateMutation,
}));

vi.mock("@/lib/useOrgMembers", () => ({
  useOrgMembers: () => [{ userId: "user_123", name: "Fernando" }],
  resolveMemberName: (
    members: { userId: string; name: string }[] | undefined,
    userId: string,
  ) => members?.find((m) => m.userId === userId)?.name ?? userId,
}));

afterEach(() => {
  vi.clearAllMocks();
});

test("T-FE004-U01: form shows toast on mutation error, never alert", async () => {
  const alertSpy = vi.spyOn(window, "alert").mockImplementation(() => {});
  mockCreateMutation.mockRejectedValueOnce(new ConvexError("algo falló"));

  render(
    <>
      <CuentaProveedorForm mode="create" onSuccess={() => {}} onCancel={() => {}} />
      <Toaster />
    </>,
  );
  await userEvent.click(screen.getByRole("button", { name: "Guardar" }));

  expect(await screen.findByText("algo falló")).toBeInTheDocument();
  expect(alertSpy).not.toHaveBeenCalled();
});

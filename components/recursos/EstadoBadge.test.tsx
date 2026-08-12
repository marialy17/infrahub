// @vitest-environment jsdom
//
// components/recursos/EstadoBadge.test.tsx
// FE-001: docs/project/07-tests/FE-001.md — T-FE001-U01.
import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { EstadoBadge, type Estado } from "./EstadoBadge";

test.each([
  ["activo", "Activo"],
  ["por_vencer", "Por vencer"],
  ["vencido", "Vencido"],
  ["inactivo", "Inactivo"],
] satisfies [Estado, string][])(
  "T-FE001-U01: EstadoBadge renders text for %s",
  (estado, expectedText) => {
    render(<EstadoBadge estado={estado} />);
    expect(screen.getByText(expectedText)).toBeInTheDocument();
  },
);

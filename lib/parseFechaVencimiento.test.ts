// lib/parseFechaVencimiento.test.ts
//
// FE-006: docs/project/07-tests/FE-006.md — T-FE006-U01.
import { describe, expect, test } from "vitest";
import { parseFechaVencimiento } from "./parseFechaVencimiento";

test("T-FE006-U01: '2026-09-01' produce timestamp de fin de día en zona local, no medianoche UTC", () => {
  const timestamp = parseFechaVencimiento("2026-09-01");
  const d = new Date(timestamp);

  // Fin del día en la zona LOCAL de quien ejecuta el test — no
  // medianoche, y no interpretado como UTC (new Date("2026-09-01") daría
  // medianoche UTC, que en zonas horarias negativas cae el 31 de agosto
  // local).
  expect(d.getFullYear()).toBe(2026);
  expect(d.getMonth()).toBe(8); // 0-indexado: septiembre = 8
  expect(d.getDate()).toBe(1);
  expect(d.getHours()).toBe(23);
  expect(d.getMinutes()).toBe(59);
  expect(d.getSeconds()).toBe(59);
  expect(d.getMilliseconds()).toBe(999);
});

test("T-FE006-U01 (control): difiere de new Date(string ISO) sobre la misma fecha", () => {
  // Este es exactamente el bug que la convención evita: el constructor
  // de Date sobre un string 'YYYY-MM-DD' interpreta medianoche UTC, no
  // medianoche local.
  const utcMidnight = new Date("2026-09-01").getTime();
  const localEndOfDay = parseFechaVencimiento("2026-09-01");
  expect(localEndOfDay).not.toBe(utcMidnight);
});

describe("casos adicionales", () => {
  test("respeta años bisiestos", () => {
    const timestamp = parseFechaVencimiento("2028-02-29");
    const d = new Date(timestamp);
    expect(d.getMonth()).toBe(1);
    expect(d.getDate()).toBe(29);
  });
});

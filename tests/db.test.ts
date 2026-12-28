import { expect, it } from "vitest";
import { sslOptions } from "@/shared/lib/db";

it.each([
  ["postgres://u:p@localhost:5432/mural", { ssl: false }],
  ["postgres://u:p@db.exemplo.com:5432/mural", { ssl: "require" }],
  ["postgres://u:p@mural-db:5432/mural?sslmode=disable", {}],
  ["postgres://u:p@mural-db:5432/mural?sslmode=verify-full", {}],
])("SSL de %s", (url, expected) => expect(sslOptions(url)).toEqual(expected));

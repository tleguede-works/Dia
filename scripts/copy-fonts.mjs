// Copie les polices du design system dans public/fonts/ (design-system.md §Type).
// Les copies ne sont pas commitées : design/fonts/ reste la source.
import { cpSync, mkdirSync } from "node:fs";

mkdirSync("public/fonts", { recursive: true });
cpSync("design/fonts", "public/fonts", { recursive: true });

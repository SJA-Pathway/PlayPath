// After `vite build` (game -> dist/play), copy the landing page (landing/) to the dist root.
import { cpSync, existsSync } from "node:fs";
if (!existsSync("dist/play/index.html")) throw new Error("dist/play is missing: run vite build first.");
cpSync("landing", "dist", { recursive: true });
console.log("Built dist: landing at /, game at /play/");

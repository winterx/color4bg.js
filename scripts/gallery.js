// node scripts/gallery.js — 用当前清单和生成器更新 README 总览图。
import fs from "node:fs"
import path from "node:path"
import { runInBrowser } from "../test/browser.js"
import { ROOT } from "./generators.js"

const image = await runInBrowser({ roots: { "/repo/": ROOT }, page: "scripts/gallery.html" })
if (!image.startsWith("data:image/webp;base64,")) throw new Error("Expected a WebP image")
fs.writeFileSync(path.join(ROOT, "docs/backgrounds.webp"), Buffer.from(image.split(",")[1], "base64"))
console.log("Updated docs/backgrounds.webp")

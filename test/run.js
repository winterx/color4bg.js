// npm test                     检查全部生成器，并在 test/previews 生成预览图
// npm test -- curve-gradient   只检查指定的
import fs from "node:fs"
import path from "node:path"
import { execFileSync } from "node:child_process"
import { ROOT, loadGenerators } from "../scripts/generators.js"
import { runInBrowser } from "./browser.js"

const only = process.argv.slice(2)
const known = await loadGenerators()
	.then((list) => list.map(({ id }) => id))
	.catch((error) => {
		console.error(error.message)
		process.exit(1)
	})
const unknown = only.filter((id) => !known.includes(id))
if (unknown.length) {
	console.error(`Unknown: ${unknown.join(", ")}. Available: ${known.join(", ")}`)
	process.exit(1)
}

try {
	execFileSync("node", ["scripts/generate.js", "--check"], { cwd: ROOT, stdio: "inherit" })
} catch {
	process.exit(1)
}

const previews = path.join(ROOT, "test/previews")
fs.mkdirSync(previews, { recursive: true })

const { failures } = await runInBrowser({
	roots: { "/repo/": ROOT },
	query: only.length ? { only } : {},
	onProgress({ id, problems, known, preview }) {
		console.log(`${problems.length ? "FAIL" : "ok  "}  ${id}`)
		problems.forEach((problem) => console.log(`        ${problem}`))
		known.forEach((problem) => console.log(`        known: ${problem}`))
		if (preview) fs.writeFileSync(path.join(previews, `${id}.png`), Buffer.from(preview.split(",")[1], "base64"))
	},
})

console.log(failures.length ? `\n${failures.length} failed: ${failures.join(", ")}` : "\nAll passed. Previews are in test/previews")
process.exitCode = failures.length ? 1 : 0

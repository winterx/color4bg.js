// npm run compare -- main                  和 main 分支对比画面，也可以写任意 commit 或 tag
// npm run compare -- main curve-gradient   只对比指定的
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { execFileSync } from "node:child_process"
import { ROOT } from "../scripts/generators.js"
import { runInBrowser } from "./browser.js"

const [ref = "main", ...only] = process.argv.slice(2)
const base = fs.mkdtempSync(path.join(os.tmpdir(), "color4bg-base-"))

try {
	const archive = path.join(base, "base.tar")
	execFileSync("git", ["archive", "-o", archive, ref, "index.js", "src"], { cwd: ROOT, stdio: "inherit" })
	execFileSync("tar", ["-xf", archive, "-C", base])

	console.log(`Average difference from ${ref}, 0 (same) to 255:\n`)
	await runInBrowser({
		roots: { "/repo/": ROOT, "/base/": base },
		query: { mode: "compare", ...(only.length ? { only } : {}) },
		onProgress({ id, isNew, differences }) {
			const text = isNew ? "new" : differences.map(({ name, value }) => `${name} ${value < 0.05 ? "same" : value.toFixed(1)}`).join("   ")
			console.log(`${id.padEnd(18)}${text}`)
		},
	})
} finally {
	fs.rmSync(base, { recursive: true, force: true })
}

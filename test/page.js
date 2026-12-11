// 在浏览器里运行，由 test/run.js 和 test/compare.js 打开
import { checkAll } from "./checks.js"
import { compareAll } from "./compare-page.js"

const post = (url, data) => fetch(url, { method: "POST", body: JSON.stringify(data) })

const query = Object.fromEntries(new URLSearchParams(location.search))
const run = query.mode === "compare" ? compareAll : checkAll

window.addEventListener("error", ({ message }) => post("/done", { error: message }))

try {
	const result = await run({ only: query.only && query.only.split(","), report: (data) => post("/progress", data) })
	await post("/done", { result })
} catch (error) {
	await post("/done", { error: error.stack })
}

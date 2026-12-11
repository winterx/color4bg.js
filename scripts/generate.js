// 根据 src/color4bg/generators 里的文件夹生成各处清单，新增生成器后运行：npm run generate
// 加 --check 只检查是否过期，不写文件
import fs from "node:fs"
import path from "node:path"
import { ROOT, loadGenerators } from "./generators.js"

const HEADER = "// 自动生成，请勿手动修改。更新方法：npm run generate\n"

const titleCase = (text) =>
	text
		.replace(/([a-z])([A-Z])/g, "$1 $2")
		.split(/[\s_-]+/)
		.map((word) => word[0].toUpperCase() + word.slice(1))
		.join(" ")

// 可以在界面上调节的参数
const manifestParams = (params) =>
	Object.entries(params)
		.filter(([, { fixed, hidden }]) => !fixed && !hidden)
		.map(([name, { label = titleCase(name), min, max, step, default: value }]) => ({ name, label, min, max, step, default: value }))

const manifestEntry = ({ id, className, definition }) => ({
	id,
	className,
	colors: definition.colors,
	seed: definition.seeded !== false, // 随机种子是否影响画面
	loop: definition.loop !== false, // 动画是否首尾相接
	params: manifestParams(definition.params),
})

const list = await loadGenerators()
const published = list.filter(({ definition }) => !definition.draft)

// 每个参数占一行，便于查看改动
const serialize = (entries) =>
	JSON.stringify(entries, null, "\t").replace(/\{\n\t{4}"name"[^}]*\}/g, (param) => param.replace(/\n\t*/g, " "))

const files = {
	"index.js": `${HEADER}
export { ColorBg } from "./src/color4bg/ColorBg.js"

${list.map(({ id, className }) => `export { ${className} } from "./src/color4bg/generators/${id}/index.js"`).join("\n")}
`,

	"manifest.js": `${HEADER}
export { LOOP_FRAMES } from "./src/color4bg/loop.js"

export const generators = ${serialize(published.map(manifestEntry))}
`,

	"packages/react/src/generators.js": `${HEADER}
import {
${list.map(({ className }) => `\t${className},`).join("\n")}
} from "color4bg"

export const BG_CLASS_MAP = {
${list.map(({ id, className }) => `\t"${id}": ${className},`).join("\n")}
}
`,
}

const check = process.argv.includes("--check")
const outdated = Object.entries(files).filter(([file, content]) => {
	const target = path.join(ROOT, file)
	return !fs.existsSync(target) || fs.readFileSync(target, "utf8") !== content
})

if (check && outdated.length) {
	console.error(`Out of date: ${outdated.map(([file]) => file).join(", ")}. Run: npm run generate`)
	process.exit(1)
}
if (!check) {
	for (const [file, content] of outdated) fs.writeFileSync(path.join(ROOT, file), content)
	console.log(outdated.length ? `Updated ${outdated.map(([file]) => file).join(", ")}` : "Everything is up to date")
}

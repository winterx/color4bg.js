// 扫描 src/color4bg/generators，每个文件夹是一个生成器
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { classNameOf } from "../src/color4bg/naming.js"

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const DIR = path.join(ROOT, "src/color4bg/generators")

export async function loadGenerators() {
	const ids = fs.readdirSync(DIR).filter((id) => fs.existsSync(path.join(DIR, id, "index.js"))).sort()

	return Promise.all(
		ids.map(async (id) => {
			const className = classNameOf(id)
			const module = await import(pathToFileURL(path.join(DIR, id, "index.js")))
			const fail = (message) => {
				throw new Error(`src/color4bg/generators/${id}/index.js: ${message}`)
			}

			const Class = module[className]
			if (!Class) fail(`must export "${className}"`)
			const { definition } = Class
			if (definition.id !== id) fail(`id is "${definition.id}", expected "${id}" (same as the folder name)`)

			for (const [name, { default: value, min, max, fixed, hidden }] of Object.entries(definition.params)) {
				if (fixed || hidden) continue
				if (![value, min, max].every(Number.isFinite)) fail(`param "${name}" needs numeric default, min and max`)
				if (value < min || value > max) fail(`param "${name}" default ${value} is outside ${min}–${max}`)
			}

			return { id, className, definition }
		})
	)
}

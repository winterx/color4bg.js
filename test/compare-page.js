// 同时加载两个版本，逐个对比画面
import * as current from "../index.js"
import { generators } from "../manifest.js"
import { create, remove, shotAt, difference, sleep } from "./stage.js"

// 帧 0 是静态画面（已发布的预览图），帧 157 和 471 是动画中途
const CASES = [
	{ name: "still", frame: 0 },
	{ name: "still, seed 7", frame: 0, seed: 7 },
	{ name: "frame 157", frame: 157 },
	{ name: "frame 471", frame: 471 },
]

async function capture(Class, { frame, seed = 1000 }) {
	const bg = await create(Class, { seed })
	if (bg.reset && seed !== 1000) {
		bg.reset(seed)
		await sleep(50)
	}
	const image = shotAt(bg, frame)
	remove(bg)
	return image
}

export async function compareAll({ only, report }) {
	const base = await import("/base/index.js")

	for (const { id, className } of generators) {
		if (only && !only.includes(id)) continue
		const result = { id, isNew: !base[className], differences: [] }

		if (!result.isNew) {
			for (const test of CASES) {
				const value = difference(await capture(base[className], test), await capture(current[className], test))
				result.differences.push({ name: test.name, value })
			}
		}
		document.body.replaceChildren()
		await report(result)
	}
	return {}
}

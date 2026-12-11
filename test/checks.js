import * as library from "../index.js"
import { generators, LOOP_FRAMES } from "../manifest.js"
import { create, createBox, remove, shot, shotAt, tick, sleep, difference, showGaps, gaps, pendingFrames, messages } from "./stage.js"

const SAME = 0.5 // 平均差异小于它，视为同一画面
const CHANGED = 0.05 // 平均差异大于它，视为有变化

// 已知但暂不处理的问题，不算失败
const KNOWN = {
	// 第一个颜色从来不会出现。修好会改变已发布背景的画面
	"curve-gradient": ["colors: colors not used: 0"],
}

// 每项检查返回问题描述，没有问题则不返回
const checks = {
	// shader 能编译，没有报错
	async compile({ Class }) {
		const bg = await create(Class)
		shotAt(bg, 10)
		const error = bg.gl.getError()
		remove(bg)
		if (error) return `WebGL error ${error}`
	},

	// 画面不是一片纯色，而且会动
	async animate({ Class }) {
		const bg = await create(Class)
		const first = shotAt(bg, 0)
		const later = shotAt(bg, 157)

		bg.loop = false
		const { frame } = bg
		tick(30)
		const paused = bg.frame === frame && difference(shot(bg), later) < CHANGED
		remove(bg)

		const flat = new Uint8ClampedArray(first.length).map((_, i) => first[i % 4])
		if (difference(first, flat) < CHANGED) return "the image is a single flat color"
		if (difference(first, later) < CHANGED) return "nothing moves"
		if (!paused) return "still moving with loop = false"
	},

	// 首尾相接，参数调到头也一样
	async loop({ Class, info }) {
		if (!info.loop) return

		const bg = await create(Class)
		const problems = []

		const test = (name) => {
			const first = shotAt(bg, 0)
			const last = shotAt(bg, LOOP_FRAMES)
			if (difference(first, last) > SAME) return problems.push(name)

			// 最后一帧到第一帧的变化，应该和之前一帧的变化差不多，否则会跳一下
			const before = shotAt(bg, LOOP_FRAMES - 2)
			const after = shotAt(bg, LOOP_FRAMES - 1)
			if (difference(after, last) > difference(before, after) * 2 + SAME) problems.push(name)
		}

		test("default")
		for (const { name, min, max, default: value } of info.params) {
			for (const v of [min, (min + max) / 2, max]) {
				bg.update(name, v)
				test(`${name}=${v}`)
			}
			bg.update(name, value)
		}
		remove(bg)

		if (problems.length) return `jumps between the last frame and the first: ${problems.join(", ")}`
	},

	// 同一个种子画面一样，不同种子画面不同
	async seed({ Class, info }) {
		const a = await create(Class, { seed: 7 })
		const first = shotAt(a, 100)
		const b = await create(Class, { seed: 7 })
		const again = difference(first, shotAt(b, 100))

		b.reset(1234)
		await sleep(50)
		const other = difference(first, shotAt(b, 100))

		b.reset(7)
		await sleep(50)
		const back = difference(first, shotAt(b, 100))
		remove(a)
		remove(b)

		if (again > SAME) return "two backgrounds with the same seed look different"
		if (back > SAME) return "reset(seed) looks different from creating with that seed"
		if (info.seed && other < CHANGED) return "seed has no effect. If intended, add: seeded: false"
		if (!info.seed && other > CHANGED) return "seed has an effect. Remove: seeded: false"
	},

	// 每个参数都有效果
	async params({ Class, info }) {
		const bg = await create(Class)
		const unused = info.params.filter(({ name, min, max, default: value }) => {
			bg.update(name, min)
			const low = shotAt(bg, 157)
			// 角度类参数首尾相同，所以中间也要看
			const changed = [min + (max - min) * 0.3, max].some((v) => {
				bg.update(name, v)
				return difference(low, shotAt(bg, 157)) > CHANGED
			})
			bg.update(name, value)
			return !changed
		})
		const restored = difference(shotAt(bg, 157), await withFresh(Class, 157))
		remove(bg)

		if (unused.length) return `no visible effect: ${unused.map(({ name }) => name).join(", ")}`
		if (restored > SAME) return "default values differ from the initial image"
	},

	// 每个颜色都用上了
	async colors({ Class, info }) {
		const bg = await create(Class)
		const look = async (colors) => {
			bg.colors(colors)
			await sleep(50)
			return [0, 100, 250, 400].map((frame) => shotAt(bg, frame))
		}

		// 换掉其中一个颜色，画面应该有变化。灰底和白底都试，因为有的背景会根据颜色深浅来取色
		const unused = new Set(Array(info.colors).keys())
		for (const color of ["#808080", "#ffffff"]) {
			const base = Array(info.colors).fill(color)
			const before = await look(base)
			for (const i of [...unused]) {
				const after = await look(base.with(i, "#ff0000"))
				if (before.some((image, n) => difference(image, after[n]) > CHANGED)) unused.delete(i)
			}
		}
		remove(bg)

		if (unused.size) return `colors not used: ${[...unused].join(", ")}`
	},

	// 各种比例和缩放都铺满画布
	async resize({ Class }) {
		const problems = []
		const bg = await create(Class)
		showGaps(bg)
		const box = bg.parentDom

		const test = (name) => {
			tick(3)
			const { width, height } = bg.gl.canvas.style
			if (parseInt(width) !== box.clientWidth || parseInt(height) !== box.clientHeight) problems.push(`${name}: canvas size is wrong`)
			for (const frame of [0, 157, 471]) {
				const gap = gaps(shotAt(bg, frame))
				if (gap > 0.01) return problems.push(`${name}: ${Math.round(gap * 100)}% of the edge is not covered at frame ${frame}`)
			}
		}

		for (const [w, h] of [[640, 360], [360, 640], [1300, 200], [1200, 800], [300, 150]]) {
			box.style.width = w + "px"
			box.style.height = h + "px"
			bg.resize()
			test(`resized to ${w}x${h}`)

			bg.reset()
			await sleep(50)
			test(`reset at ${w}x${h}`)
		}
		remove(bg)

		if (problems.length) return problems.join("; ")
	},

	// 容器一开始没有尺寸，之后才显示
	async hidden({ Class }) {
		const box = createBox()
		box.style.display = "none"
		const count = messages.length
		const bg = await create(Class, {}, box)
		messages.splice(count) // 这里的提示是预期的
		box.style.display = ""
		await sleep(300)
		tick(3)
		await sleep(50)
		const late = shotAt(bg, 100)
		remove(bg)

		if (difference(late, await withFresh(Class, 100)) > SAME) return "shown later, the image is different"
	},

	// 销毁后不留东西
	async destroy({ Class }) {
		const box = createBox()
		const before = pendingFrames()

		const bg = await create(Class, {}, box)
		bg.destroy()
		if (box.children.length) return "destroy() leaves elements in the container"
		if (pendingFrames() !== before) return "destroy() leaves the animation running"
		if (!bg.gl.isContextLost()) return "destroy() keeps the WebGL context"

		// 之后的调用不应报错
		bg.destroy()
		bg.resize()
		bg.reset(1)
		tick(3)

		const again = await create(Class, {}, box)
		const same = difference(shotAt(again, 100), await withFresh(Class, 100)) < SAME
		remove(again)
		if (!same) return "creating again in the same container looks different"
	},
}

async function withFresh(Class, frame) {
	const bg = await create(Class)
	const image = shotAt(bg, frame)
	remove(bg)
	return image
}

// 预览图，画不出来时返回空
async function preview(Class) {
	try {
		const bg = await create(Class, {}, createBox(960, 540))
		const image = bg.gl.canvas.toDataURL("image/png")
		remove(bg)
		return image
	} catch {
		return null
	}
}

export async function checkAll({ only, report }) {
	const failures = []

	for (const info of generators) {
		if (only && !only.includes(info.id)) continue
		const Class = library[info.className]
		let problems = []

		for (const [name, check] of Object.entries(checks)) {
			messages.length = 0
			let problem
			try {
				problem = await check({ Class, info })
			} catch (error) {
				problem = error.message
			}
			if (problem) problems.push(`${name}: ${problem}`)
			for (const message of new Set(messages)) problems.push(`${name}: console: ${message.split("\n")[0]}`)
			document.body.replaceChildren()

			// 编译不过，后面的检查都没有意义
			if (name === "compile" && problems.length) break
		}

		const known = problems.filter((problem) => KNOWN[info.id]?.includes(problem))
		problems = problems.filter((problem) => !known.includes(problem))

		await report({ id: info.id, problems, known, preview: await preview(Class) })
		if (problems.length) failures.push(info.id)
	}

	return { failures }
}

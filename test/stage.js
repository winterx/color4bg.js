// 测试用的舞台：接管 requestAnimationFrame 来精确控制帧，并提供截图和对比

// ---- 时间 ----

let callbacks = new Map()
let nextId = 1
let now = 1000

window.requestAnimationFrame = (callback) => {
	callbacks.set(nextId, callback)
	return nextId++
}
window.cancelAnimationFrame = (id) => callbacks.delete(id)

export function tick(count = 1) {
	for (let i = 0; i < count; i++) {
		now += 1000 / 60
		const current = callbacks
		callbacks = new Map()
		current.forEach((callback) => callback(now))
	}
}

export const pendingFrames = () => callbacks.size

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// ---- 报错 ----

export const messages = []
for (const level of ["warn", "error"]) {
	console[level] = (...args) => messages.push(args.join(" "))
}

// ---- 创建背景 ----

export const PALETTE = ["#D1ADFF", "#98D69B", "#FAE390", "#FFACD8", "#7DD5FF", "#FF8A65"]

let nextBox = 0

export function createBox(width = 640, height = 360) {
	const box = document.createElement("div")
	box.id = "box" + nextBox++
	box.style.cssText = `width: ${width}px; height: ${height}px`
	document.body.append(box)
	return box
}

// 创建背景并绘制好第一帧
export async function create(Class, params = {}, box = createBox()) {
	const bg = new Class({ dom: box.id, colors: PALETTE, seed: 1000, ...params })
	await sleep(50) // 部分背景要等贴图解码
	tick(3)
	return bg
}

export function remove(bg) {
	bg.destroy()
	bg.parentDom.remove()
}

// ---- 截图 ----

const SHOT_W = 320
const SHOT_H = 180

export function shot(bg) {
	const canvas = document.createElement("canvas")
	canvas.width = SHOT_W
	canvas.height = SHOT_H
	const context = canvas.getContext("2d", { willReadFrequently: true })
	context.drawImage(bg.gl.canvas, 0, 0, SHOT_W, SHOT_H)
	return context.getImageData(0, 0, SHOT_W, SHOT_H).data
}

// 跳到第 frame 帧。画到贴图的背景要多画一次，屏幕上才是这一帧
export function shotAt(bg, frame) {
	bg.loop = true
	bg.frame = frame - 1
	tick()
	bg.loop = false
	tick(2)
	return shot(bg)
}

// 两张截图的平均差异，0~255
export function difference(a, b) {
	let sum = 0
	for (let i = 0; i < a.length; i++) sum += Math.abs(a[i] - b[i])
	return sum / a.length
}

// 没有画到的地方显示成洋红色，而不是黑色，这样不会和本来就是黑色的画面混淆
export function showGaps(bg) {
	const { gl } = bg
	gl.clearColor = () => WebGL2RenderingContext.prototype.clearColor.call(gl, 1, 0, 1, 1)
}

// 画面四边没有画到的比例
export function gaps(pixels) {
	let gap = 0
	let total = 0
	for (let y = 0; y < SHOT_H; y++) {
		for (let x = 0; x < SHOT_W; x++) {
			if (x > 0 && x < SHOT_W - 1 && y > 0 && y < SHOT_H - 1) continue
			const i = (y * SHOT_W + x) * 4
			if (pixels[i] > 250 && pixels[i + 1] < 5 && pixels[i + 2] > 250) gap++
			total++
		}
	}
	return gap / total
}

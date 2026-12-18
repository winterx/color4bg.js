import { generators } from "../manifest.js"
import { defaultColors } from "./palettes.js"
import { byId, controls, copy, gallery, notify, playback, selectBackground } from "./ui.js"

const ratios = [...document.querySelectorAll("[data-ratio]")]
const box = byId("box")
let bg, info, state
let request = 0
let saveTimer

function settings(item, query) {
	const colors = query.get("colors")?.split(",")
	const seed = Number(query.get("seed") || 1000)
	const options = {}
	for (const param of item.params) {
		const raw = query.get(param.name)
		const value = Number(raw)
		const steps = (value - param.min) / param.step
		const valid = raw?.trim() && value >= param.min && value <= param.max && Math.abs(steps - Math.round(steps)) < 1e-6
		options[param.name] = valid ? value : param.default
	}
	return {
		colors: colors?.length === item.colors && colors.every(c => /^[0-9a-f]{6}$/i.test(c))
			? colors.map(c => "#" + c.toUpperCase()) : defaultColors(item),
		seed: item.seed && Number.isSafeInteger(seed) ? seed : 1000,
		loop: query.get("loop") !== "0",
		ratio: ratios.find(button => button.dataset.ratio === query.get("ratio"))?.dataset.ratio ?? "fit",
		options
	}
}

// 切换背景新增历史记录，拖动滑杆只更新当前记录。
function save() {
	clearTimeout(saveTimer)
	saveTimer = null
	const query = new URLSearchParams({ bg: info.id })
	if (state.ratio !== "fit") query.set("ratio", state.ratio)
	if (!state.loop) query.set("loop", "0")
	if (state.seed !== 1000) query.set("seed", state.seed)
	if (state.colors.join() !== defaultColors(info).join()) query.set("colors", state.colors.map(c => c.slice(1)).join())
	for (const param of info.params) {
		if (state.options[param.name] !== param.default) query.set(param.name, state.options[param.name])
	}
	history.replaceState(null, "", "?" + query)
}

function scheduleSave() {
	clearTimeout(saveTimer)
	saveTimer = setTimeout(save, 120)
}

function setRatio(ratio) {
	box.dataset.ratio = state.ratio = ratio
	for (const button of ratios) button.setAttribute("aria-pressed", button.dataset.ratio === ratio)
}

function setBusy(busy) {
	document.querySelector("aside").inert = busy
	for (const button of document.querySelectorAll("header button, main button")) button.disabled = busy
}

async function load() {
	const id = ++request
	clearTimeout(saveTimer)
	saveTimer = null
	const query = new URLSearchParams(location.search)
	const item = generators.find(g => g.id === query.get("bg")) ?? generators.find(g => g.id === "curve-gradient") ?? generators[0]
	byId("error").hidden = true
	setBusy(true)
	try {
		const module = await import("../src/color4bg/generators/" + item.id + "/index.js")
		if (id !== request) return
		info = item
		state = settings(info, query)
		const Class = module[info.className]
		bg?.destroy()
		bg = null
		setRatio(state.ratio)
		bg = new Class({ dom: "box", ...config() })
		selectBackground(info, Class.definition)
		controls(info, state, bg, scheduleSave)
		playback(bg.loop)
		save()
	} catch (error) {
		if (id !== request) return
		console.error(error)
		byId("error").textContent = "Unable to load " + item.id + ". Try a different background."
		byId("error").hidden = false
	} finally {
		if (id === request) setBusy(!bg)
	}
}

function config() {
	const { colors, seed, loop, options } = state
	return { colors, seed: info.seed ? seed : undefined, loop, options: info.params.length ? options : undefined }
}

gallery(generators, item => {
	if (saveTimer) save()
	const query = new URLSearchParams({ bg: item.id })
	if (state?.ratio) query.set("ratio", state.ratio)
	if (state?.loop === false) query.set("loop", "0")
	history.pushState(null, "", "?" + query)
	load()
})
window.addEventListener("popstate", load)

byId("reset").onclick = () => {
	history.replaceState(null, "", "?bg=" + info.id + "&ratio=" + state.ratio)
	load()
}
byId("play").onclick = () => {
	state.loop = bg.loop = !bg.loop
	playback(bg.loop)
	save()
}
for (const button of ratios) {
	button.onclick = () => {
		setRatio(button.dataset.ratio)
		save()
	}
}
let resizeTimer
new ResizeObserver(() => {
	const { clientWidth: width, clientHeight: height } = box
	byId("dimensions").textContent = width + " × " + height
	clearTimeout(resizeTimer)
	if (!bg || !width || !height) return
	if (width !== bg.canvasW || height !== bg.canvasH) bg.resize()
	// 缩放时先让画面铺满，等尺寸稳定再按新比例重建几何体。
	const current = bg
	if (width !== bg.width || height !== bg.height) {
		resizeTimer = setTimeout(() => {
			if (current === bg) bg.reset()
		}, 100)
	}
}).observe(box)

// 统计实际推进的动画帧数，避免高刷新率屏幕把 60 FPS 显示成 120。
let previous
setInterval(() => {
	if (!bg) return
	const now = performance.now()
	if (bg.loop && previous?.bg === bg && previous.playing) {
		const fps = Math.round((bg.frame - previous.frame) * 1000 / (now - previous.time))
		byId("fps").textContent = fps + " FPS"
	}
	previous = { bg, time: now, frame: bg.frame, playing: bg.loop }
}, 750)

byId("share").onclick = () => {
	save()
	copy(location.href, "Link copied")
}
byId("code").onclick = () => {
	const options = JSON.stringify({ dom: "box", ...config() }, null, 2)
	byId("snippet").textContent = 'import { ' + info.className + ' } from "color4bg"\n\nconst bg = new ' + info.className + '(' + options + ')'
	document.querySelector("dialog").showModal()
}
byId("copy").onclick = () => copy(byId("snippet").textContent, "Code copied")
byId("export").onclick = () => {
	const current = bg
	// 在背景完成这一帧之后、浏览器清空 WebGL 绘图缓冲区之前读取。
	requestAnimationFrame(() => {
		if (current !== bg) return
		current.gl.canvas.toBlob(blob => {
			if (!blob) return notify("PNG export failed")
			const link = document.createElement("a")
			link.href = URL.createObjectURL(blob)
			link.download = current.name + ".png"
			link.click()
			setTimeout(() => URL.revokeObjectURL(link.href), 1000)
		})
	})
}

load()

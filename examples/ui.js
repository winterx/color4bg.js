import { defaultColors, palettes } from "./palettes.js"

export const byId = id => document.getElementById(id)
export const title = info => info.id.split("-").map(word => word[0].toUpperCase() + word.slice(1)).join(" ")

export function gallery(generators, navigate) {
	byId("count").textContent = generators.length
	for (const info of generators) {
		const link = document.createElement("a")
		link.href = "?bg=" + info.id
		link.dataset.bg = info.id
		const image = new Image()
		image.alt = ""
		image.loading = "lazy"
		image.onerror = () => {
			// 新生成器还没有缩略图时，先用默认配色占位。
			const swatch = document.createElement("span")
			swatch.className = "thumbnail"
			swatch.style.background = "linear-gradient(125deg," + defaultColors(info).join(",") + ")"
			image.replaceWith(swatch)
		}
		image.src = "./assets/images/" + info.id + ".jpg"
		link.append(image, title(info))
		link.onclick = event => {
			if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
			event.preventDefault()
			if (new URLSearchParams(location.search).get("bg") !== info.id) navigate(info)
		}
		byId("gallery").append(link)
	}
}

export function selectBackground(info, definition) {
	document.title = title(info) + " · Color4Bg"
	byId("title").textContent = title(info)
	// 这里展示生成器的定义方式。单 shader 配置 size 后也会有内部 pass。
	byId("mode").textContent = definition.fragment ? "Single shader" : definition.output ? "Multi-pass" : "Custom"
	document.querySelector("[aria-current]")?.removeAttribute("aria-current")
	const link = document.querySelector('[data-bg="' + info.id + '"]')
	link.setAttribute("aria-current", "page")
	link.scrollIntoView({ block: "nearest", inline: "nearest" })
}

function paletteControls(state, change) {
	const menu = byId("palette")
	const swatches = byId("swatches")
	menu.replaceChildren(...Object.keys(palettes).map(name => new Option(name, name)))
	const custom = new Option("Custom", "")
	custom.disabled = true
	menu.add(custom)

	function displayPalette() {
		menu.value = Object.keys(palettes).find(name =>
			state.colors.every((color, i) => color === palettes[name][i])
		) ?? ""
		state.colors.forEach((color, i) => {
			swatches.children[i].value = color
			swatches.children[i].title = color
		})
	}

	swatches.replaceChildren(...state.colors.map((_, i) => {
		const input = document.createElement("input")
		input.type = "color"
		input.setAttribute("aria-label", "Color " + (i + 1))
		input.oninput = () => {
			state.colors[i] = input.value.toUpperCase()
			displayPalette()
			change(state.colors)
		}
		return input
	}))
	menu.onchange = () => {
		state.colors = palettes[menu.value].slice(0, state.colors.length)
		displayPalette()
		change(state.colors)
	}
	displayPalette()
}

export function controls(info, state, bg, save) {
	paletteControls(state, colors => {
		bg.colors(colors)
		save()
	})

	const seed = byId("seed")
	byId("seed-panel").hidden = !info.seed
	seed.value = state.seed
	seed.onchange = () => {
		if (Number.isSafeInteger(seed.valueAsNumber)) {
			state.seed = seed.valueAsNumber
			bg.reset(state.seed)
			save()
		}
		seed.value = state.seed
	}
	byId("random").onclick = () => {
		seed.value = Math.floor(Math.random() * 100000)
		seed.onchange()
	}

	byId("params").replaceChildren(...info.params.map(({ name, label, min, max, step }, i) => {
		const group = document.createElement("div")
		const row = document.createElement("div")
		row.className = "row"
		const caption = document.createElement("label")
		caption.textContent = label
		const slider = document.createElement("input")
		const number = document.createElement("input")
		Object.assign(slider, { type: "range", min, max, step, value: state.options[name], id: "slider-" + i })
		Object.assign(number, { type: "number", min, max, step, value: slider.value })
		caption.htmlFor = slider.id
		number.setAttribute("aria-label", label + " value")
		slider.oninput = () => {
			number.value = slider.value
			state.options[name] = slider.valueAsNumber
			bg.update(name, slider.valueAsNumber)
			save()
		}
		number.onchange = () => {
			// 借助 range 的原生 min/max/step 约束，保证两个输入框一致。
			if (number.value !== "") slider.value = number.value
			slider.oninput()
		}
		row.append(caption, number)
		group.append(row, slider)
		return group
	}))
}

export function playback(playing) {
	byId("play").title = playing ? "Pause" : "Play"
	byId("play").setAttribute("aria-label", byId("play").title)
	byId("symbol").setAttribute("d", playing ? "M5 4h5v16H5zM14 4h5v16h-5z" : "M6 3v18l15-9z")
	byId("fps").classList.toggle("paused", !playing)
	byId("fps").textContent = playing ? "– FPS" : "Paused"
}

let noticeTimer
export function notify(message) {
	const notice = byId("notice")
	// 原生 dialog 在顶层显示，复制代码时提示也要放在弹窗内。
	const parent = document.querySelector("dialog[open]") ?? document.body
	parent.append(notice)
	clearTimeout(noticeTimer)
	notice.textContent = message
	notice.hidden = false
	noticeTimer = setTimeout(() => notice.hidden = true, 2000)
}

export async function copy(text, message) {
	try {
		await navigator.clipboard.writeText(text)
		notify(message)
	} catch {
		window.prompt("Copy manually", text)
	}
}

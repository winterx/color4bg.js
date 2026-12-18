export const palettes = {
	Agate: ["#E72570", "#FFE3C4", "#008467", "#009ED4", "#321057", "#F6AC36"],
	Pastel: ["#D1ADFF", "#98D69B", "#FAE390", "#FFACD8", "#7DD5FF", "#D1ADFF"],
	"Glossy pastel": ["#FE8BFC", "#BD9FFB", "#8EDBFD", "#C4F5EF", "#E7F9FE", "#E9FFE0"],
	Vivid: ["#F00911", "#F3AA00", "#F6EE0B", "#39E90D", "#195ED2", "#F00911"],
	Blue: ["#007FFE", "#3099FE", "#60B2FE", "#90CCFE", "#C0E5FE", "#F0FFFE"],
	Monochrome: ["#000000", "#3F3F3F", "#7F7F7F", "#DADADA", "#EAEAEA", "#F3F3F3"],
	"Black & vivid": ["#000000", "#F00911", "#F3AA00", "#F6EE0B", "#39E90D", "#195ED2"]
}

const presets = {
	"abstract-shape": "Blue",
	"aesthetic-fluid": "Vivid",
	"ambient-light": "Vivid",
	"big-blob": "Pastel",
	"chaos-waves": "Pastel",
	"gilded-agate": "Agate",
	"grid-array": "Blue",
	"triangles-mosaic": "Pastel"
}

export function defaultColors(info) {
	return palettes[presets[info.id] ?? "Glossy pastel"].slice(0, info.colors)
}

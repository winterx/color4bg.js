import { Geometry } from "../../../ogl/src/index.js"

const CELL = 100
// 网格的范围是画布的多少倍
const SPREAD = 12

// 由随机错位的网格点，生成一片三角面。每个三角面一个随机颜色
export function buildMosaic({ gl, width, height, rng }) {
	const factor = rng()

	const gridW = width * SPREAD
	const gridH = height * SPREAD
	const cols = Math.floor(gridW / CELL) + 2
	const rows = Math.floor(gridH / CELL) + 2

	const points = []
	for (let row = 0; row < rows; row++) {
		for (let col = 0; col < cols; col++) {
			let x = col * CELL - gridW / 2
			let y = row * -CELL + gridH / 2

			// 最外一圈不错位
			if (col > 0 && col < cols - 1 && row > 0 && row < rows - 1) {
				x += (rng() * CELL - CELL / 2) * factor
				y += (rng() * CELL - CELL / 2) * factor
			}

			points.push([x, y])
		}
	}

	const positions = []
	const colors = []
	const uvs = []

	points.forEach(([x, y], i) => {
		const lastCol = i % cols === cols - 1
		const lastRow = i >= points.length - cols

		const here = [x, y]
		const right = lastCol ? [x + CELL, y] : points[i + 1]
		const down = lastRow ? [x, y - CELL] : points[i + cols]
		const diag = lastCol || lastRow ? [x + CELL, y - CELL] : points[i + cols + 1]

		const z = rng() * 200 - 100
		const color1 = rng()
		const color2 = rng()

		// 两个三角面组成一格
		positions.push(...here, 0, ...down, z, ...right, 0)
		positions.push(...right, 0, ...down, z, ...diag, 0)

		for (let n = 0; n < 9; n++) colors.push(color1)
		for (let n = 0; n < 9; n++) colors.push(color2)

		// 两个三角面用同样的 uv，只影响颗粒
		for (let n = 0; n < 2; n++) {
			for (const point of [here, down, right]) uvs.push(point[0] / width, point[1] / height)
		}
	})

	return new Geometry(gl, {
		position: { size: 3, data: new Float32Array(positions) },
		color: { size: 3, data: new Float32Array(colors) },
		uv: { size: 2, data: new Float32Array(uvs) },
	})
}

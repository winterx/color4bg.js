// const { execSync } = require('child_process');
import { execSync } from "child_process"

const generators = [
	"aesthetic-fluid",
	"abstract-shape",
	"ambient-light",
	"big-blob",
	"blur-dot",
	"blur-gradient",
	"chaos-waves",
	"curve-gradient",
	"grid-array",
	"random-cubes",
	"swirling-curves",
	"triangles-mosaic",
	"wavy-waves",
]

generators.forEach((id) => {
	console.log(`Building ${id}...`)
	execSync("npx rollup -c", { stdio: "inherit", env: { ...process.env, GENERATOR: id } })
	console.log(`${id} built successfully.`)
})

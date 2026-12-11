import { execSync } from "node:child_process"
import { loadGenerators } from "./scripts/generators.js"

const generators = (await loadGenerators()).filter(({ definition }) => !definition.draft)

generators.forEach(({ id }) => {
	console.log(`Building ${id}...`)
	execSync("npx rollup -c", { stdio: "inherit", env: { ...process.env, GENERATOR: id } })
	console.log(`${id} built successfully.`)
})

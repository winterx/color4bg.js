// 启动一个本地服务器和无界面 Chrome，打开指定页面，等它把结果发回来
import fs from "node:fs"
import http from "node:http"
import os from "node:os"
import path from "node:path"
import { spawn } from "node:child_process"

const TYPES = { ".html": "text/html", ".js": "text/javascript" }
const TIMEOUT = 5 * 60 * 1000

const CHROME_PATHS = [
	process.env.CHROME_PATH,
	"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
	"/Applications/Chromium.app/Contents/MacOS/Chromium",
	"/usr/bin/google-chrome",
	"/usr/bin/chromium",
	"/usr/bin/chromium-browser",
	"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
]

/**
 * roots       { 网址前缀: 本地文件夹 }
 * page        相对于 /repo/ 的页面路径
 * query       传给页面的参数
 * onProgress  页面每完成一步时调用
 */
export async function runInBrowser({ roots, page = "test/page.html", query = {}, onProgress = () => {} }) {
	const chromePath = CHROME_PATHS.find((file) => file && fs.existsSync(file))
	if (!chromePath) throw new Error("Chrome not found. Set CHROME_PATH to its location.")

	const profile = fs.mkdtempSync(path.join(os.tmpdir(), "color4bg-test-"))
	let chrome, server

	try {
		return await new Promise((resolve, reject) => {
			server = http.createServer((req, res) => {
				const url = decodeURIComponent(req.url.split("?")[0])

				if (req.method === "POST") {
					let body = ""
					req.on("data", (chunk) => (body += chunk))
					req.on("end", () => {
						res.end()
						const message = JSON.parse(body)
						if (url === "/done") message.error ? reject(new Error(message.error)) : resolve(message.result)
						else onProgress(message)
					})
					return
				}

				const prefix = Object.keys(roots).find((key) => url.startsWith(key))
				const file = prefix && path.join(roots[prefix], url.slice(prefix.length))
				if (!file || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
					res.writeHead(404).end()
					return
				}
				res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" })
				fs.createReadStream(file).pipe(res)
			})

			server.listen(0, "127.0.0.1", () => {
				const url = `http://127.0.0.1:${server.address().port}/repo/${page}?${new URLSearchParams(query)}`
				chrome = spawn(chromePath, ["--headless=new", `--user-data-dir=${profile}`, "--no-first-run", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader", "--window-size=1400,900", url], { stdio: "ignore" })
				chrome.on("error", reject)
				chrome.on("exit", () => reject(new Error("Chrome closed before the tests finished")))
			})

			setTimeout(() => reject(new Error("Timed out")), TIMEOUT).unref()
		})
	} finally {
		if (chrome && chrome.exitCode === null) {
			const exited = new Promise((done) => chrome.once("exit", done))
			chrome.kill()
			await exited
		}
		if (server) {
			server.closeAllConnections()
			server.close()
		}
		fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
	}
}

// 动画每隔这么多帧回到起点。站点录制视频正好录这么长，所以首尾相接
export const LOOP_FRAMES = 628

const TWO_PI = Math.PI * 2

// 一个循环里从 0 到 2π
const angle = (frame) => ((frame % LOOP_FRAMES) / LOOP_FRAMES) * TWO_PI

/**
 * 用在 sin / cos 里的时间。一个循环里转 cycles 圈，cycles 可以是任意数：
 *   - 不少于 1 圈：取整，保证首尾相接
 *   - 不到 1 圈：改成来回摆动，走过的总路程不变
 */
export function loopAngle(frame, cycles = 1) {
	if (cycles >= 1) return angle(frame) * Math.round(cycles)
	return loopSwing(frame, cycles * Math.PI)
}

/**
 * 来回摆动的时间：从 0 走到 distance，再原路退回 0
 */
export function loopSwing(frame, distance) {
	return (distance * (1 - Math.cos(angle(frame)))) / 2
}

/**
 * 用来移动噪声采样位置的时间：绕半径为 1 的圆走一圈，从 (0, 0) 出发再回到 (0, 0)。
 * shader 里对应 u_loop，用法是 noise(p + u_loop * 速度)
 */
export function loopPath(frame) {
	return [Math.cos(angle(frame)) - 1, Math.sin(angle(frame))]
}

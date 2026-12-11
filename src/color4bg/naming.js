// 文件夹名 → 类名，如 curve-gradient → CurveGradientBg
export const classNameOf = (id) => id.split("-").map((word) => word[0].toUpperCase() + word.slice(1)).join("") + "Bg"

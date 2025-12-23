import { nodeResolve } from "@rollup/plugin-node-resolve"
import terser from "@rollup/plugin-terser"
import commonjs from "@rollup/plugin-commonjs"

export default [
  {
    input: "./src/index.js",
    plugins: [
      commonjs(), // 加载非esm资源
      nodeResolve({ browser: true })
    ],
    output: [
      {
        name: "iserverGeojson",
        file: "./dist/iserver-geojson-src.js",
        format: "umd",
        banner: renderBanner()
      },
      {
        name: "iserverGeojson",
        file: "./dist/iserver-geojson.js",
        format: "umd",
        banner: renderBanner(),
        plugins: [terser()]
      }
    ]
  }
]
function renderBanner() {
  const update = getTime()

  return `/**
 * 超图iserver服务返回的json转为geojson工具类
 * 编译日期：${update}
 * 版权所有：Copyright by 木遥
 */`
}
function getTime() {
  const now = new Date()
  let m = now.getMonth() + 1
  m = m < 10 ? "0" + m : m
  let d = now.getDate()
  d = d < 10 ? "0" + d : d
  let h = now.getHours()
  h = h < 10 ? "0" + h : h
  let min = now.getMinutes()
  min = min < 10 ? "0" + min : min
  return `${now.getFullYear()}-${m}-${d} ${h}:${min}`
}

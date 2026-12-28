/* Copyright© 2000 - 2022 SuperMap Software Co.Ltd. All rights reserved.
 * This program are made available under the terms of the Apache License, Version 2.0
 * which accompanies this distribution and is available at http://www.apache.org/licenses/LICENSE-2.0.html. */
import { Geometry } from "../Geometry.js"
import { Bounds } from "../Bounds.js"
import { Util } from "../Util.js"
import { Point } from "./Point.js"
import "./LineString.js"
import "../Pixel.js"
import "../LonLat.js"

/**
 * @class GeometryGeoText
 * @aliasclass Geometry.GeoText
 * @deprecatedclass SuperMap.Geometry.GeoText
 * @classdesc 文本标签类。
 * @category BaseTypes Geometry
 * @extends {Geometry}
 * @param {number} x - x 坐标。
 * @param {number} y - y 坐标。
 * @param {string} text - 标签中的文本内容。
 * @usage
 */
export class GeoText extends Geometry {
  constructor(x, y, text) {
    super(x, y, text)
    /**
     * @member {number} GeometryGeoText.prototype.x
     * @description 横坐标。
     */
    this.x = parseFloat(x)

    /**
     * @member {number} GeometryGeoText.prototype.y
     * @description 纵坐标。
     */
    this.y = parseFloat(y)

    /**
     * @member {string} GeometryGeoText.prototype.text
     * @description 标签中的文本内容。
     */
    this.text = text.toString()

    /**
     * @member {Object} GeometryGeoText.prototype.bsInfo
     * @description 标签范围的基础信息。
     * @property {number} w - bounds 的宽。
     * @property {number} h - bounds 的高度。
     */
    this.bsInfo = {
      h: null,
      w: null
    }
    this.element = typeof document !== "undefined" ? document.createElement("span") : null
    this.CLASS_NAME = "SuperMap.Geometry.GeoText"
    this.geometryType = "GeoText"
  }

  /**
   * @function GeometryGeoText.prototype.destroy
   * @description 销毁文本标签类。
   */
  destroy() {
    super.destroy()
    this.x = null
    this.y = null
    this.text = null
  }

  /**
   * @function GeometryGeoText.prototype.getCentroid
   * @description 获取标签对象的质心。
   * @returns {GeometryPoint} 标签对象的质心。
   */
  getCentroid() {
    return new Point(this.x, this.y)
  }

  /**
   * @function GeometryGeoText.prototype.clone
   * @description 克隆标签对象。
   * @returns {GeometryGeoText} 克隆后的标签对象。
   */
  clone(obj) {
    if (obj == null) {
      obj = new GeoText(this.x, this.y, this.text)
    }
    Util.applyDefaults(obj, this)
    return obj
  }

  /**
   * @function GeometryGeoText.prototype.calculateBounds
   * @description 计算标签对象的范围。
   */
  calculateBounds() {
    this.bounds = new Bounds(this.x, this.y, this.x, this.y)
  }

  /**
   * @function GeometryGeoText.prototype.getLabelPxBoundsByLabel
   * @description 根据绘制好的标签获取文字标签的像素范围，参数的单位是像素；此方法相对于 getLabelPxBoundsByText 效率较低，但支持所有格式的文本。
   * @param {Object} locationPixel - 标签的位置点，该对象含有属性 x（横坐标），属性 y（纵坐标）。
   * @param {string} labelWidth - 标签的宽度，如：“90px”。
   * @param {string} labelHeight - 标签的高度。
   * @param {Object} style - 标签的 style。
   * @returns {Bounds} 标签的像素范围。
   */
  getLabelPxBoundsByLabel(locationPixel, labelWidth, labelHeight, style) {
    let labelPxBounds, left, bottom, top, right
    const locationPx = Util.cloneObject(locationPixel)

    // 计算文本行数
    const theText = style.label || this.text
    const textRows = theText.split("\n")
    const laberRows = textRows.length

    // 处理文字对齐
    labelWidth = parseFloat(labelWidth)
    labelHeight = parseFloat(labelHeight)
    if (laberRows > 1) {
      labelHeight = parseFloat(labelHeight) * laberRows
    }
    if (style.labelAlign && style.labelAlign !== "cm") {
      switch (style.labelAlign) {
        case "lt":
          locationPx.x += labelWidth / 2
          locationPx.y += labelHeight / 2
          break
        case "lm":
          locationPx.x += labelWidth / 2
          break
        case "lb":
          locationPx.x += labelWidth / 2
          locationPx.y -= labelHeight / 2
          break
        case "ct":
          locationPx.y += labelHeight / 2
          break
        case "cb":
          locationPx.y -= labelHeight / 2
          break
        case "rt":
          locationPx.x -= labelWidth / 2
          locationPx.y += labelHeight / 2
          break
        case "rm":
          locationPx.x -= labelWidth / 2
          break
        case "rb":
          locationPx.x -= labelWidth / 2
          locationPx.y -= labelHeight / 2
          break
        default:
          break
      }
    }

    this.bsInfo.h = labelHeight
    this.bsInfo.w = labelWidth

    // bounds的四边
    left = locationPx.x - parseFloat(labelWidth) / 2
    bottom = locationPx.y + parseFloat(labelHeight) / 2
    right = locationPx.x + parseFloat(labelWidth) / 2
    top = locationPx.y - parseFloat(labelHeight) / 2

    labelPxBounds = new Bounds(left, bottom, right, top)

    return labelPxBounds
  }

  /**
   * @function GeometryGeoText.prototype.getLabelPxBoundsByText
   * @description 根据文本内容获取文字标签的像素范围。
   * @param {Object} locationPixel - 标签的位置点，该对象含有属性 x（横坐标），属性 y（纵坐标）。
   * @param {Object} style - 标签的样式。
   * @returns {Bounds} 标签的像素范围。
   */
  getLabelPxBoundsByText(locationPixel, style) {
    let labelPxBounds, left, bottom, top, right
    const labelSize = this.getLabelPxSize(style)
    const locationPx = Util.cloneObject(locationPixel)

    // 处理文字对齐
    if (style.labelAlign && style.labelAlign !== "cm") {
      switch (style.labelAlign) {
        case "lt":
          locationPx.x += labelSize.w / 2
          locationPx.y += labelSize.h / 2
          break
        case "lm":
          locationPx.x += labelSize.w / 2
          break
        case "lb":
          locationPx.x += labelSize.w / 2
          locationPx.y -= labelSize.h / 2
          break
        case "ct":
          locationPx.y += labelSize.h / 2
          break
        case "cb":
          locationPx.y -= labelSize.h / 2
          break
        case "rt":
          locationPx.x -= labelSize.w / 2
          locationPx.y += labelSize.h / 2
          break
        case "rm":
          locationPx.x -= labelSize.w / 2
          break
        case "rb":
          locationPx.x -= labelSize.w / 2
          locationPx.y -= labelSize.h / 2
          break
        default:
          break
      }
    }

    this.bsInfo.h = labelSize.h
    this.bsInfo.w = labelSize.w

    left = locationPx.x - labelSize.w / 2
    bottom = locationPx.y + labelSize.h / 2
    // 处理斜体字
    if (style.fontStyle && style.fontStyle === "italic") {
      right = locationPx.x + labelSize.w / 2 + parseInt(parseFloat(style.fontSize) / 2)
    } else {
      right = locationPx.x + labelSize.w / 2
    }
    top = locationPx.y - labelSize.h / 2

    labelPxBounds = new Bounds(left, bottom, right, top)

    return labelPxBounds
  }

  /**
   * @function GeometryGeoText.prototype.getLabelPxSize
   * @description 获取 label 的像素大小。
   * @param {Object} style - 标签样式。
   * @returns {Object} 标签大小对象，属性 w 表示标签的宽度，属性 h 表示标签的高度。
   */
  getLabelPxSize(style) {
    let text
    let // 文本内容
      fontSize
    const // 字体大小
      spacing = 1
    const // 两个字符间的间距（单位：px）
      lineSpacing = 0.2
    const bgstrokeWidth = parseFloat(style.strokeWidth) // 标签背景框边框的宽度

    text = style.label || this.text
    if (style.fontSize) {
      fontSize = parseFloat(style.fontSize)
    } else {
      fontSize = parseFloat("12px")
    }

    // 标签宽高
    let labelW, labelH

    const textRows = text.split("\n")
    const numRows = textRows.length

    if (numRows > 1) {
      labelH = fontSize * numRows + numRows + bgstrokeWidth + lineSpacing * fontSize
    } else {
      labelH = fontSize + bgstrokeWidth + lineSpacing * fontSize + 1
    }

    // 取最大宽度
    labelW = 0
    if (this.labelWTmp && labelW < this.labelWTmp) {
      labelW = this.labelWTmp
    }
    for (let i = 0; i < numRows; i++) {
      const textCharC = this.getTextCount(textRows[i])
      const labelWTmp = (this.labelWTmp = Util.getTextBounds(style, textRows[i], this.element).textWidth + textCharC.textC * spacing + bgstrokeWidth)
      if (labelW < labelWTmp) {
        labelW = labelWTmp
      }
    }

    const labelSize = {} // 标签大小
    labelSize.h = labelH
    labelSize.w = labelW

    return labelSize
  }

  /**
   * @function GeometryGeoText.prototype.getTextCount
   * @description 获取 text 中的字符个数。
   * @param {string} text - 字符串。
   * @returns {Object} 字符个数统计结果，属性 cnC 表示中文字符个数，属性 enC 表示英文字符个数，属性 textC 表示字符总个数。
   */
  getTextCount(text) {
    const textCharCount = {}

    let cnCount = 0
    let enCount = 0

    for (let i = 0; i < text.length; i++) {
      if (text.charCodeAt(i) > 255) {
        // 遍历判断字符串中每个字符的Unicode码,大于255则为中文
        cnCount++
      } else {
        enCount++
      }
    }
    // 中午字符个数
    textCharCount.cnC = cnCount
    // 英文字符个数
    textCharCount.enC = enCount
    // 字符总个数
    textCharCount.textC = text.length

    return textCharCount
  }
}

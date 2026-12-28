/* Copyright© 2000 - 2022 SuperMap Software Co.Ltd. All rights reserved.
 * This program are made available under the terms of the Apache License, Version 2.0
 * which accompanies this distribution and is available at http://www.apache.org/licenses/LICENSE-2.0.html. */
import { Vector } from "../commontypes/Vector.js"
import { Util } from "../commontypes/Util.js"
import { Bounds } from "../commontypes/Bounds.js"
import { Collection } from "../commontypes/geometry/Collection.js"
import { JSONFormat } from "./JSON.js"
import { Point } from "../commontypes/geometry/Point.js"
import { MultiPoint } from "../commontypes/geometry/MultiPoint.js"
import { LineString } from "../commontypes/geometry/LineString.js"
import { MultiLineString } from "../commontypes/geometry/MultiLineString.js"
import { LinearRing } from "../commontypes/geometry/LinearRing.js"
import { Polygon } from "../commontypes/geometry/Polygon.js"
import { MultiPolygon } from "../commontypes/geometry/MultiPolygon.js"

import { ServerGeometry } from "../iServer/ServerGeometry.js"

const GEOMETRY_TYPE_INFO = {
  point: { extractor: "point", type: "Point" },
  pointeps: { extractor: "point", type: "Point" },
  multipoint: { extractor: "multipoint", type: "MultiPoint" },
  linestring: { extractor: "linestring", type: "LineString" },
  line: { extractor: "linestring", type: "LineString" },
  linearring: { extractor: "linestring", type: "LineString" },
  lineps: { extractor: "linestring", type: "LineString" },
  lineeps: { extractor: "linestring", type: "LineString" },
  multilinestring: { extractor: "multilinestring", type: "MultiLineString" },
  linem: { extractor: "multilinestring", type: "MultiLineString" },
  polygon: { extractor: "polygon", type: "Polygon" },
  region: { extractor: "polygon", type: "Polygon" },
  regioneps: { extractor: "polygon", type: "Polygon" },
  multipolygon: { extractor: "multipolygon", type: "MultiPolygon" },
  text: { extractor: "text", type: "Point" },
  collection: { extractor: "collection", type: "GeometryCollection" },
  geometrycollection: { extractor: "collection", type: "GeometryCollection" },
  box: { extractor: "box", type: "Polygon" },
  rectangle: { extractor: "rectangle", type: "Polygon" },
  geotext: { extractor: "geotext", type: "Point" }
}

function hasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key)
}

function setProperty(obj, key, value) {
  if (key === "__proto__") {
    Object.defineProperty(obj, key, {
      value: value,
      enumerable: true,
      configurable: true,
      writable: true
    })
  } else {
    obj[key] = value
  }
}

function isGeometryObject(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return false
  }
  if (input.geometry && typeof input.geometry === "object") {
    return false
  }
  return (
    (hasOwn(input, "parts") && hasOwn(input, "points")) ||
    hasOwn(input, "geoParts") ||
    hasOwn(input, "geometryType") ||
    (hasOwn(input, "type") && (hasOwn(input, "points") || hasOwn(input, "coordinates")))
  )
}

/**
 * @class GeoJSONFormat
 * @aliasclass Format.GeoJSON
 * @deprecatedclass SuperMap.Format.GeoJSON
 * @classdesc  GeoJSON 的读和写。使用 {@link GeoJSONObject} 构造器创建一个 GeoJSON 解析器。
 * @category BaseTypes Format
 * @param {Object} [options] - 可选参数。
 * @param {string} [options.indent="    "] - 用于格式化输出，indent 字符串会在每次缩进的时候使用一次。
 * @param {string} [options.space=" "] - 用于格式化输出，space 字符串会在名值对的 ":" 后边添加。
 * @param {string} [options.newline="\n"] - 用于格式化输出, newline 字符串会用在每一个名值对或数组项末尾。
 * @param {number} [options.level=0] - 用于格式化输出, 表示的是缩进级别。
 * @param {boolean} [options.pretty=false] - 是否在序列化的时候使用额外的空格控制结构。在 write 方法中使用。
 * @param {boolean} [options.nativeJSON] - 需要被注册的监听器对象。
 * @param {boolean} [options.ignoreExtraDims=true] - 忽略维度超过 2 的几何要素。
 * @extends {JSONFormat}
 * @usage
 */
export class GeoJSON extends JSONFormat {
  constructor(options) {
    super(options)
    /**
     * @member {boolean} [GeoJSONFormat.prototype.ignoreExtraDims=true]
     * @description 忽略维度超过 2 的几何要素。
     */
    this.ignoreExtraDims = true

    this.CLASS_NAME = "SuperMap.Format.GeoJSON"
    /**
     * @member {Object} GeoJSONFormat.prototype.parseCoords
     * @private
     * @description 一个属性名对应着 GeoJSON 对象的几何类型的对象。每个属性其实都是一个实际上做解析用的方法。
     */
    this.parseCoords = {
      /**
       * @function GeoJSONFormat.parseCoords.point
       * @description 将一组坐标转成一个 {@link Geometry} 对象。
       * @param {Object} array - GeoJSON 片段中的一组坐标。
       * @returns {Geometry} 一个几何对象。
       */
      point: function (array) {
        // if (this.ignoreExtraDims === false && array.length != 2) {
        //   throw "Only 2D points are supported: " + array
        // }
        return new Point(array[0], array[1])
      },

      /**
       * @function GeoJSONFormat.parseCoords.multipoint
       * @description 将坐标组数组转化成为一个 {@link Geometry} 对象。
       * @param {Object} array - GeoJSON 片段中的坐标组数组。
       * @returns {Geometry} 一个几何对象。
       */
      multipoint: function (array) {
        const points = []
        let p = null
        for (let i = 0, len = array.length; i < len; ++i) {
          p = this.parseCoords.point.apply(this, [array[i]])
          points.push(p)
        }
        return new MultiPoint(points)
      },

      /**
       * @function GeoJSONFormat.parseCoords.linestring
       * @description 将坐标组数组转化成为一个 {@link Geometry} 对象。
       * @param {Object} array - GeoJSON 片段中的坐标组数组。
       * @returns {Geometry} 一个几何对象。
       */
      linestring: function (array) {
        const points = []
        let p = null
        for (let i = 0, len = array.length; i < len; ++i) {
          p = this.parseCoords.point.apply(this, [array[i]])
          points.push(p)
        }
        return new LineString(points)
      },

      /**
       * @function GeoJSONFormat.parseCoords.multilinestring
       * @description 将坐标组数组转化成为一个 {@link Geometry} 对象。
       * @param {Object} array - GeoJSON 片段中的坐标组数组。
       * @returns {Geometry} 一个几何对象。
       */
      multilinestring: function (array) {
        const lines = []
        let l = null
        for (let i = 0, len = array.length; i < len; ++i) {
          l = this.parseCoords.linestring.apply(this, [array[i]])
          lines.push(l)
        }
        return new MultiLineString(lines)
      },

      /**
       * @function GeoJSONFormat.parseCoords.polygon
       * @description 将坐标组数组转化成为一个 {@link Geometry} 对象。
       * @returns {Geometry} 一个几何对象。
       */
      polygon: function (array) {
        const rings = []
        let r, l
        for (let i = 0, len = array.length; i < len; ++i) {
          try {
            l = this.parseCoords.linestring.apply(this, [array[i]])
          } catch (err) {
            throw err
          }
          r = new LinearRing(l.components)
          rings.push(r)
        }
        return new Polygon(rings)
      },

      /**
       * @function GeoJSONFormat.parseCoords.multipolygon
       * @description 将坐标组数组转化成为一个 {@link Geometry} 对象。
       * @param {Object} array - GeoJSON 片段中的坐标组数组。
       * @returns {Geometry} 一个几何对象。
       */
      multipolygon: function (array) {
        const polys = []
        let p = null
        for (let i = 0, len = array.length; i < len; ++i) {
          try {
            p = this.parseCoords.polygon.apply(this, [array[i]])
          } catch (err) {
            throw err
          }
          polys.push(p)
        }
        return new MultiPolygon(polys)
      },

      /**
       * @function GeoJSONFormat.parseCoords.box
       * @description 将坐标组数组转化成为一个 {@link Geometry} 对象。
       * @param {Array} array - GeoJSON 片段中的坐标组数组。
       * @returns {Geometry} 一个几何对象。
       */
      box: function (array) {
        // if (array.length != 2) {
        //   // throw "GeoJSON box coordinates must have 2 elements"
        // }
        return new Polygon([
          new LinearRing([
            new Point(array[0][0], array[0][1]),
            new Point(array[1][0], array[0][1]),
            new Point(array[1][0], array[1][1]),
            new Point(array[0][0], array[1][1]),
            new Point(array[0][0], array[0][1])
          ])
        ])
      }
    }
    /**
     * @member {Object} GeoJSONFormat.prototype.extract
     * @private
     * @description 一个属性名对应着GeoJSON类型的对象。其值为相应的实际的解析方法。
     */
    this.extract = {
      /**
       * @function GeoJSONFormat.extract.feature
       * @description 返回一个表示单个要素对象的 GeoJSON 的一部分。
       * @param {SuperMap.ServerFeature} feature - iServer 要素对象。
       * @returns {Object} 一个表示点的对象。
       */
      feature: function (feature) {
        if (!feature) {
          return {
            type: "Feature",
            properties: {},
            geometry: null
          }
        }
        const sourceGeometry = feature.geometry
        const geom = this.extract.geometry.apply(this, [sourceGeometry])
        const json = {
          type: "Feature",
          properties: this.createAttributes(feature) || {},
          geometry: geom
        }

        if (sourceGeometry && sourceGeometry.type === "TEXT") {
          json.properties.texts = sourceGeometry.texts
          json.properties.textStyle = sourceGeometry.textStyle
        }
        if (feature.fid !== undefined && feature.fid !== null && feature.fid !== "") {
          json.id = feature.fid
        }
        if (feature.ID !== undefined && feature.ID !== null && feature.ID !== "") {
          json.id = feature.ID
        }
        return json
      },

      /**
       * @function GeoJSONFormat.extract.geometry
       * @description 返回一个表示单个几何对象的 GeoJSON 的一部分。
       * @param {Object} geometry - iServer 几何对象。
       * @returns {Object} 一个表示几何体的对象。
       */
      geometry: function (geometry) {
        if (geometry == null) {
          return null
        }
        let geo = geometry
        if (!hasOwn(geometry, "geometryType")) {
          const rawType = String(geometry.type || "").toUpperCase()
          let normalized = geometry
          if (!geometry.parts && Array.isArray(geometry.points) && geometry.points.length) {
            let parts = null
            if (rawType === "POINT" || rawType === "POINTEPS") {
              parts = new Array(geometry.points.length).fill(1)
            } else if (
              rawType === "LINE" ||
              rawType === "LINEM" ||
              rawType === "LINEPS" ||
              rawType === "LINEEPS" ||
              rawType === "REGION" ||
              rawType === "REGIONEPS" ||
              rawType === "TEXT"
            ) {
              parts = [geometry.points.length]
            }
            if (parts) {
              normalized = Object.assign({}, geometry, { parts: parts })
            }
          }
          const converted = new ServerGeometry(normalized).toGeometry()
          geo = converted || normalized
        }
        const geometryType = geo.geometryType || geo.type
        if (!geometryType) {
          return null
        }
        const info = GEOMETRY_TYPE_INFO[String(geometryType).toLowerCase()]
        if (!info) {
          return null
        }
        const extractor = this.extract[info.extractor]
        if (typeof extractor !== "function") {
          return null
        }
        const data = extractor.apply(this, [geo])
        if (data == null) {
          return null
        }
        if (info.type === "GeometryCollection") {
          return {
            type: "GeometryCollection",
            geometries: data
          }
        }
        return {
          type: info.type,
          coordinates: data
        }
      },

      /**
       * @function GeoJSONFormat.extract.point
       * @description 从一个点对象中返回一个坐标组。
       * @param {GeometryPoint} point - 一个点对象。
       * @returns {Array} 一个表示一个点的坐标组。
       */
      point: function (point) {
        if (!point) {
          return null
        }
        const p = [point.x, point.y]
        for (const name in point) {
          if (
            name !== "x" &&
            name !== "y" &&
            name !== "id" &&
            name !== "SRID" &&
            name !== "type" &&
            name !== "CLASS_NAME" &&
            name !== "geometryType" &&
            name !== "parent" &&
            name !== "bounds" &&
            name !== "element" &&
            point[name] !== null &&
            typeof point[name] !== "object" &&
            !isNaN(point[name])
          ) {
            p.push(point[name])
          }
        }
        return p
      },

      /**
       * @function GeoJSONFormat.extract.point
       * @description 从一个文本对象中返回一个坐标组。
       * @param {Object} geo - 一个文本对象。
       * @returns {Array} 一个表示一个点的坐标组。
       */
      text: function (geo) {
        if (!geo || !geo.points || !geo.points[0]) {
          return null
        }
        return [geo.points[0].x, geo.points[0].y]
      },

      /**
       * @function GeoJSONFormat.extract.geotext
       * @description 从客户端文本几何对象中返回一个坐标组。
       * @param {Object} geo - 客户端文本几何对象。
       * @returns {Array} 一个表示点的坐标组。
       */
      geotext: function (geo) {
        return [geo.x, geo.y]
      },

      /**
       * @function GeoJSONFormat.extract.rectangle
       * @description 从客户端矩形对象中返回一组线环。
       * @param {Object} geo - 客户端矩形对象。
       * @returns {Array} 一组表示面的线环。
       */
      rectangle: function (geo) {
        if (!geo) {
          return null
        }
        const x = Number(geo.x)
        const y = Number(geo.y)
        const width = Number(geo.width)
        const height = Number(geo.height)
        if (![x, y, width, height].every(Number.isFinite)) {
          return null
        }
        return [
          [
            [x, y],
            [x + width, y],
            [x + width, y + height],
            [x, y + height],
            [x, y]
          ]
        ]
      },

      /**
       * @function GeoJSONFormat.extract.multipoint
       * @description 从一个多点对象中返一个坐标组数组。
       * @param {GeometryMultiPoint} multipoint - 多点对象。
       * @returns {Array} 一个表示多点的坐标组数组。
       */
      multipoint: function (multipoint) {
        const array = []
        for (let i = 0, len = multipoint.components.length; i < len; ++i) {
          array.push(this.extract.point.apply(this, [multipoint.components[i]]))
        }
        return array
      },

      /**
       * @function GeoJSONFormat.extract.linestring
       * @description 从一个线对象中返回一个坐标组数组。
       * @param {Linestring} linestring - 线对象。
       * @returns {Array} 一个表示线对象的坐标组数组。
       */
      linestring: function (linestring) {
        const array = []
        for (let i = 0, len = linestring.components.length; i < len; ++i) {
          array.push(this.extract.point.apply(this, [linestring.components[i]]))
        }
        return array
      },

      /**
       * @function GeoJSONFormat.extract.multilinestring
       * @description 从一个多线对象中返回一个线数组。
       * @param {GeometryMultiLineString} multilinestring - 多线对象。
       *
       * @returns {Array} 一个表示多线的线数组。
       */
      multilinestring: function (multilinestring) {
        const array = []
        for (let i = 0, len = multilinestring.components.length; i < len; ++i) {
          array.push(this.extract.linestring.apply(this, [multilinestring.components[i]]))
        }
        return array
      },

      /**
       * @function GeoJSONFormat.extract.polygon
       * @description 从一个面对象中返回一组线环。
       * @param {GeometryPolygon} polygon - 面对象。
       * @returns {Array} 一组表示面的线环。
       */
      polygon: function (polygon) {
        const array = []
        for (let i = 0, len = polygon.components.length; i < len; ++i) {
          array.push(this.extract.linestring.apply(this, [polygon.components[i]]))
        }
        return array
      },

      /**
       * @function GeoJSONFormat.extract.multipolygon
       * @description 从一个多面对象中返回一组面。
       * @param {GeometryMultiPolygon} multipolygon - 多面对象。
       * @returns {Array} 一组表示多面的面。
       */
      multipolygon: function (multipolygon) {
        const array = []
        for (let i = 0, len = multipolygon.components.length; i < len; ++i) {
          array.push(this.extract.polygon.apply(this, [multipolygon.components[i]]))
        }
        return array
      },

      /**
       * @function GeoJSONFormat.extract.collection
       * @description 从一个几何要素集合中一组几何要素数组。
       * @param {GeometryCollection} collection - 几何要素集合。
       * @returns {Array} 一组表示几何要素集合的几何要素数组。
       */
      collection: function (collection) {
        const components = collection.components || []
        const array = []
        for (let i = 0; i < components.length; ++i) {
          const item = this.extract.geometry.apply(this, [components[i]])
          if (item) {
            array.push(item)
          }
        }
        return array
      }
    }
  }

  /**
   * @function GeoJSONFormat.prototype.read
   * @description 将 GeoJSON 对象或者GeoJSON 对象字符串转换为 SuperMap Feature 对象。
   * @param {GeoJSONObject} json - GeoJSON 对象。
   * @param {string} [type='FeaureCollection'] - 可选的字符串，它决定了输出的格式。支持的值有："Geometry","Feature"，和 "FeatureCollection"，如果此值为null。
   * @param {function} filter - 对象中每个层次每个键值对都会调用此函数得出一个结果。每个值都会被 filter 函数的结果所替换掉。这个函数可被用来将某些对象转化成某个类相应的对象，或者将日期字符串转化成Date对象。
   * @returns {Object}  返回值依赖于 type 参数的值。
   *     -如果 type 等于 "FeatureCollection"，返回值将会是 {@link FeatureVector} 数组。
   *     -如果 type 为 "Geometry",输入的 JSON 对象必须表示一个唯一的几何体，然后返回值就会是 {@link Geometry}。
   *     -如果 type 为 "Feature"，输入的 JSON 对象也必须表示的一个要素，这样返回值才会是 {@link FeatureVector}。
   */

  read(json, type, filter) {
    type = type || "FeatureCollection"
    let results = null
    let obj = null
    if (typeof json === "string") {
      obj = super.read(json, filter)
    } else {
      obj = json
    }
    if (!obj) {
      // console.error("Bad JSON: " + json);
    } else if (typeof obj.type !== "string") {
      // console.error("Bad GeoJSON - no type: " + json);
    } else if (this.isValidType(obj, type)) {
      switch (type) {
        case "Geometry":
          try {
            results = this.parseGeometry(obj)
          } catch (err) {
            // console.error(err);
          }
          break
        case "Feature":
          try {
            results = this.parseFeature(obj)
            results.type = "Feature"
          } catch (err) {
            // console.error(err);
          }
          break
        case "FeatureCollection":
          // for type FeatureCollection, we allow input to be any type
          results = []
          switch (obj.type) {
            case "Feature":
              try {
                results.push(this.parseFeature(obj))
              } catch (err) {
                results = null
                // console.error(err);
              }
              break
            case "FeatureCollection":
              if (!Util.isArray(obj.features)) {
                results = []
                break
              }
              for (let i = 0, len = obj.features.length; i < len; ++i) {
                try {
                  results.push(this.parseFeature(obj.features[i]))
                } catch (err) {
                  results = null
                  // console.error(err);
                }
              }
              break
            default:
              try {
                const geom = this.parseGeometry(obj)
                results.push(new Vector(geom))
              } catch (err) {
                results = null
                // console.error(err);
              }
          }
          break
        default:
          break
      }
    }
    return results
  }

  /**
   * @function GeoJSONFormat.prototype.write
   * @description iServer Geometry JSON 对象 转 GeoJSON对象字符串。
   * @param {Object} obj - iServer Geometry JSON 对象。
   * @param {boolean} [pretty=false] - 是否使用换行和缩进来控制输出。
   * @returns {GeoJSONObject} 一个 GeoJSON 字符串，它表示了输入的几何对象，要素对象，或者要素对象数组。
   */
  write(obj, pretty) {
    return super.write(this.toGeoJSON(obj), pretty)
  }

  /**
   * @function GeoJSONFormat.prototype.fromGeoJSON
   * @version 9.1.1
   * @description 将 GeoJSON 对象或者GeoJSON 对象字符串转换为iServer Feature JSON。
   * @param {GeoJSONObject} json - GeoJSON 对象。
   * @param {string} [type='FeaureCollection'] - 可选的字符串，它决定了输出的格式。支持的值有："Geometry","Feature"，和 "FeatureCollection"，如果此值为null。
   * @param {function} filter - 对象中每个层次每个键值对都会调用此函数得出一个结果。每个值都会被 filter 函数的结果所替换掉。这个函数可被用来将某些对象转化成某个类相应的对象，或者将日期字符串转化成Date对象。
   * @returns {Object}  iServer Feature JSON。
   */
  fromGeoJSON(json, type, filter) {
    const feature = this.read(json, type, filter)
    if (!Util.isArray(feature)) {
      return this._toiSevrerFeature(feature)
    }
    return feature.map((element) => {
      return this._toiSevrerFeature(element)
    })
  }

  /**
   * @function GeoJSONFormat.prototype.toGeoJSON
   * @version 9.1.1
   * @description 将 iServer Feature JSON 对象转换为 GeoJSON 对象。
   * @param {Object} obj - iServer Feature JSON。
   * @returns {GeoJSONObject}  GeoJSON 对象。
   */
  toGeoJSON(obj) {
    if (obj === null || obj === undefined) {
      return {
        type: "FeatureCollection",
        features: []
      }
    }
    if (typeof obj === "string") {
      obj = JSON.parse(obj)
      if (obj === null || obj === undefined) {
        return {
          type: "FeatureCollection",
          features: []
        }
      }
    }
    let geojson = {
      type: null
    }
    if (Util.isArray(obj)) {
      geojson.type = "FeatureCollection"
      geojson.features = []
      for (let i = 0; i < obj.length; ++i) {
        const element = obj[i]
        if (element === null || element === undefined || typeof element !== "object") {
          continue
        }
        if (isGeometryObject(element)) {
          const feature = {}
          feature.geometry = element
          geojson.features.push(this.extract.feature.apply(this, [feature]))
        } else {
          geojson.features.push(this.extract.feature.apply(this, [element]))
        }
      }
    } else if (typeof obj === "object" && isGeometryObject(obj)) {
      const feature = {}
      feature.geometry = obj
      geojson = this.extract.feature.apply(this, [feature])
    } else if (typeof obj === "object") {
      geojson = this.extract.feature.apply(this, [obj])
    } else {
      return {
        type: "FeatureCollection",
        features: []
      }
    }

    return geojson
  }

  /**
   *  @function GeoJSONFormat.prototype.isValidType
   *  @description 检查一个 GeoJSON 对象是否和给定的类型相符的合法的对象。
   *  @returns {boolean} GeoJSON 是否是给定类型的合法对象。
   *  @private
   */
  isValidType(obj, type) {
    let valid = false
    switch (type) {
      case "Geometry":
        if (
          Util.indexOf(["Point", "MultiPoint", "LineString", "MultiLineString", "Polygon", "MultiPolygon", "Box", "GeometryCollection"], obj.type) ==
          -1
        ) {
          // unsupported geometry type
          // console.error("Unsupported geometry type: " +
          // obj.type);
        } else {
          valid = true
        }
        break
      case "FeatureCollection":
        // allow for any type to be converted to a feature collection
        valid = true
        break
      default:
        // for Feature types must match
        if (obj.type == type) {
          valid = true
        } else {
          // console.error("Cannot convert types from " +
          // obj.type + " to " + type);
        }
    }
    return valid
  }

  /**
   * @function GeoJSONFormat.prototype.parseFeature
   * @description 将一个 GeoJSON 中的 feature 转化成 {@link FeatureVector}> 对象。
   * @private
   * @param {GeoJSONObject} obj - 从 GeoJSON 对象中创建一个对象。
   * @returns {FeatureVector} 一个要素。
   */
  parseFeature(obj) {
    if (!obj || typeof obj !== "object") {
      return null
    }
    let geometry
    const attributes = obj.properties ? obj.properties : {}
    const bbox = (obj.geometry && obj.geometry.bbox) || obj.bbox
    try {
      geometry = this.parseGeometry(obj.geometry)
    } catch (err) {
      // deal with bad geometries
      throw err
    }
    const feature = new Vector(geometry, attributes)
    if (bbox) {
      feature.bounds = Bounds.fromArray(bbox)
    }
    if (obj.id !== undefined && obj.id !== null && obj.id !== "") {
      if (feature.geometry) {
        feature.geometry.id = obj.id
      }
      feature.fid = obj.id
    }
    return feature
  }

  /**
   * @function GeoJSONFormat.prototype.parseGeometry
   * @description 将一个 GeoJSON 中的几何要素转化成 {@link Geometry} 对象。
   * @param {GeoJSONObject} obj - 从 GeoJSON 对象中创建一个对象。
   * @returns {Geometry} 一个几何要素。
   * @private
   */
  parseGeometry(obj) {
    if (obj == null) {
      return null
    }
    let geometry
    if (obj.type == "GeometryCollection") {
      if (!Util.isArray(obj.geometries)) {
        return null
      }
      const numGeom = obj.geometries.length
      const components = new Array(numGeom)
      for (let i = 0; i < numGeom; ++i) {
        components[i] = this.parseGeometry(obj.geometries[i])
      }
      geometry = new Collection(components)
    } else {
      if (!obj.type || !Util.isArray(obj.coordinates)) {
        return null
      }
      const parser = this.parseCoords[String(obj.type).toLowerCase()]
      if (typeof parser !== "function") {
        return null
      }
      try {
        geometry = parser.apply(this, [obj.coordinates])
      } catch (err) {
        // deal with bad coordinates
        throw err
      }
    }
    return geometry
  }

  /**
   * @function GeoJSONFormat.prototype.createCRSObject
   * @description 从一个要素对象中创建一个坐标参考系对象。
   * @param {FeatureVector} object - 要素对象。
   * @private
   * @returns {GeoJSONObject} 一个可作为 GeoJSON 对象的 CRS 属性使用的对象。
   */
  createCRSObject(object) {
    const proj = object.layer.projection.toString()
    let crs = {}
    if (proj.match(/epsg:/i)) {
      const code = parseInt(proj.substring(proj.indexOf(":") + 1))
      if (code == 4326) {
        crs = {
          type: "name",
          properties: {
            name: "urn:ogc:def:crs:OGC:1.3:CRS84"
          }
        }
      } else {
        crs = {
          type: "name",
          properties: {
            name: "EPSG:" + code
          }
        }
      }
    }
    return crs
  }

  _toiSevrerFeature(feature) {
    if (!feature) {
      return null
    }
    const attributes = feature.attributes || {}
    const attrNames = []
    const attrValues = []
    for (const attr in attributes) {
      attrNames.push(attr)
      attrValues.push(attributes[attr])
    }
    const geometry = ServerGeometry.fromGeometry(feature.geometry)
    const newFeature = {
      fieldNames: attrNames,
      fieldValues: attrValues,
      geometry: geometry
    }
    if (geometry) {
      geometry.id = feature.fid
    }
    return newFeature
  }

  createAttributes(feature) {
    if (!feature) {
      return null
    }
    const attr = {}
    processFieldsAttributes(feature, attr)
    const exceptKeys = ["fieldNames", "fieldValues", "geometry", "stringID", "ID"]
    for (const key in feature) {
      if (exceptKeys.indexOf(key) > -1 || !hasOwn(feature, key)) {
        continue
      }
      setProperty(attr, key, feature[key])
    }

    function processFieldsAttributes(feature, attributes) {
      if (!(hasOwn(feature, "fieldNames") && hasOwn(feature, "fieldValues"))) {
        return
      }
      const names = feature.fieldNames
      const values = feature.fieldValues
      if (!names) {
        return
      }
      for (let i = 0; i < names.length; i++) {
        if (names[i] === undefined || names[i] === null) {
          continue
        }
        setProperty(attributes, String(names[i]), values ? values[i] : undefined)
      }
    }

    return attr
  }
}

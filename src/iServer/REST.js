/**
 * @enum GeometryType
 * @description 几何对象枚举,定义了一系列几何对象类型。
 * @category BaseTypes Constant
 * @type {string}
 * @usage
 * ```
 * // 浏览器
 * <script type="text/javascript" src="{cdn}"></script>
 * <script>
 *   const result = {namespace}.GeometryType.LINE;
 *
 * </script>
 * // ES6 Import
 * import { GeometryType } from '{npm}';
 *
 * const result = GeometryType.LINE;
 * ```
 */
export const GeometryType = {
  /** LINE */
  LINE: "LINE",
  /** LINEM */
  LINEM: "LINEM",
  /** POINT */
  POINT: "POINT",
  /** REGION */
  REGION: "REGION",
  /** POINTEPS */
  POINTEPS: "POINTEPS",
  /** LINEEPS */
  LINEEPS: "LINEEPS",
  /** REGIONEPS */
  REGIONEPS: "REGIONEPS",
  /** ELLIPSE */
  ELLIPSE: "ELLIPSE",
  /** CIRCLE */
  CIRCLE: "CIRCLE",
  /** TEXT */
  TEXT: "TEXT",
  /** RECTANGLE */
  RECTANGLE: "RECTANGLE",
  /** UNKNOWN */
  UNKNOWN: "UNKNOWN",
  /** GEOCOMPOUND */
  GEOCOMPOUND: "GEOCOMPOUND"
}

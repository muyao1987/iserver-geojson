import { GeoJSON } from "./format/GeoJSON.js"

export function toGeoJSON(features) {
  const geoJSONFormat = new GeoJSON()
  return geoJSONFormat.toGeoJSON(features)
}

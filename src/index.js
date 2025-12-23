import { GeoJSON } from "./format/GeoJSON"

export function toGeoJSON(features) {
  const geoJSONFormat = new GeoJSON()
  return geoJSONFormat.toGeoJSON(features)
}

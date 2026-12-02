/**
 * Geolocation & Geofencing utilities for Qissa Restaurant & Grill
 * Location: Al Thanyah First, Barsha Heights, Dubai, UAE
 */

export const QISSA_COORDINATES = {
  lat: 25.0985,
  lng: 55.1744,
  name: "Qissa Restaurant & Grill, Barsha Heights",
} as const;

export const QISSA_LAT = QISSA_COORDINATES.lat;
export const QISSA_LNG = QISSA_COORDINATES.lng;

/**
 * Maximum guaranteed free delivery radius in kilometers
 */
export const MAX_DELIVERY_RADIUS_KM = 2.0;

/**
 * Calculates the great-circle distance between two coordinates in kilometers
 * using the standard Haversine formula.
 *
 * @param lat1 Latitude of point 1 (degrees)
 * @param lon1 Longitude of point 1 (degrees)
 * @param lat2 Latitude of point 2 (degrees, defaults to Qissa Barsha Heights)
 * @param lon2 Longitude of point 2 (degrees, defaults to Qissa Barsha Heights)
 * @returns Distance in kilometers rounded to 1 decimal place (e.g. 1.4)
 */
export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number = QISSA_LAT,
  lon2: number = QISSA_LNG
): number {
  const R = 6371; // Earth's mean radius in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return Math.round(distance * 10) / 10;
}

/**
 * Checks whether user coordinates fall within the maximum delivery radius
 */
export function checkDeliveryEligibility(
  userLat: number,
  userLng: number
): {
  isEligible: boolean;
  distanceKm: number;
} {
  const distanceKm = calculateDistanceKm(userLat, userLng);
  return {
    isEligible: distanceKm <= MAX_DELIVERY_RADIUS_KM,
    distanceKm,
  };
}

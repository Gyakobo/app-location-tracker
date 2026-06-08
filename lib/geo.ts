// Pure geo math. In the real app this lives twice - utils/geo.py (server, the)
// authoritative copy) and @fsm/lib/utils/geo.ts (mobile, the live estimate).
// NO I/O, so it's trivially unit-testable, which is the whole point of keeping
// distance logic here instead of inlining it.

export type Coord = { latitude: number; longitude: number };

const EARTH_RADIUS_M = 6_371_000;
const toRad = (deg: number) => (deg * Math.PI) / 180.0;

// Great-circle distance between two coordinates, in metres.
export function haversineMeters(a: Coord, b: Coord): number {
    const dLat = toRad(b.latitude - a.latitude);
    const dLon = toRad(b.longitude - a.longitude);
    const lat1 = toRad(a.latitude);
    const lat2 = toRad(b.latitude);

    const h = 
        Math.sin(dLat/2) ** 2 + 
        Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;

    return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
}

/*export function metersToMiles(m: number): number {
    return m / 1609.344;
}*/

export const metersToMiles = (m: number) => m / 1609.344;

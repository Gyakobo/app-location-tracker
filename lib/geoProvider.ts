import { Coord, haversineMeters } from "./geo";

// -- The adapter boundary (spec D6) --------------------------------------------
// Every geocode/route call goes through this interface. In the real FSM app the
// implementation is `GeoapifyGeoProvider` - server-side, one API key in 
// `Geolocation` Settings, never in the mobile bundle. Swapping to Google/Mapbox/ 
// OSRM later means writing one new class; not a single caller changes.


// ── A stand-in so the test app needs no API key ─────────────────────────────
// Deterministic: a given address always yields the same coordinate.
const SEED: Record<string, Coord> = {
    "123 Main St": { latitude: 39.9526, longitude: -75.1652 },
    "500 Market St": { latitude: 39.9509, longitude: -75.1575 },
    "1900 Ben Franklin Pkwy": { latitude: 39.9656, longitude: -75.181 },
    "3000 Grant Ave": { latitude: 40.0726, longitude: -75.0299 },
  };

export interface GeoProvider {
    // The real provider returns GeoJSON road geometry; we expose the already-
    // decoded coordinate list so the map can drop it straight into a line.

    geocode (address: string): Promise<
        { 
            coord: Coord; 
            status: "OK" | "Failed"
        }
    >;

    route (
        waypoints: Coord[]
    ): Promise<
        { 
            coords: Coord[]; 
            distanceMeters: number;
            timeSeconds: number
        }
    >;
}

export class MockGeoProvider implements GeoProvider {
    async geocode(address: string) {
        const hit = SEED[address];

        // Unknown address -> stable pseudo-coordinate so the demo still pins it.
        if (hit)
            return { 
                coord: hit, 
                status: "OK" as const 
            };

        const h = [...address].reduce((n, c) => n + c.charCodeAt(0), 0); 

        return {
            coord: {
                latitude: 39.95 + (h % 50) / 1000, 
                longitude: -75.16 - (h % 70) / 1000
            },
            status: "OK" as const, 
        }
    }

    // The mock can't follow roads (no provider), so its returns straight segments
    // and a haversine total. The REAL provider returns road-following geometry - 
    // but the map code and the the day_route contract are byte-for-byte identical.
    async route(waypoints: Coord[]) {
        let distanceMeters = 0;
        for (let i=1; i<waypoints.length; i++) {
            distanceMeters += haversineMeters(waypoints[i-1], waypoints[i]);
        }
        return {
            coords: waypoints,
            distanceMeters,
            timeSeconds: distanceMeters / 13.4
        }
    }

};








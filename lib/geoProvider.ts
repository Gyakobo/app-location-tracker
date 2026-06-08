import { Coord, haversineMeters } from "./geo";

// -- The adapter boundary (spec D6) --------------------------------------------
// Every geocode/route call goes through this interface. In the real FSM app the
// implementation is `GeoapifyGeoProvider` - server-side, one API key in 
// `Geolocation` Settings, never in the mobile bundle. Swapping to Google/Mapbox/ 
// OSRM later means writing one new class; not a single caller changes.

export interface GeoProvider {
    // The real provider returns GeoJSON road geometry; we expose the already-
    // decoded coordinate list so the map can drop it straight into a line.

    geocode (address: string): Promise<
        { 
            coord: Coord; 
            status: "OK" | "Failed"
        }
    >;

    router (
        waypoints: Coord[]
    ): Promise<
        { 
            coords: Coord[]; 
            distanceMeters: number;
            timeSeconds: number
        }
    >;
}






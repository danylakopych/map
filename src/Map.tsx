import { useEffect, useRef } from "react";
import mapboxgl, { Map } from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN || "";

interface MapProps {
  center: [number, number];
  zoom: number;
  onMove: (center: [number, number], zoom: number) => void;
  onInit: (map: Map) => void;
}

export default function MarineMap({ center, zoom, onMove, onInit }: MapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const map = new mapboxgl.Map({
      container: containerRef.current,
      center,
      zoom,
    });

    map.on("move", () => {
      const c = map.getCenter();
      const z = map.getZoom();
      onMove([c.lng, c.lat], z);
    });

    map.on("load", () => {
      if (!map.getSource("marine")) {
        map.addSource("marine", {
          type: "vector",
          url: import.meta.env.VITE_MAPBOX_SOURCE_URL,
        });

        map.addSource("bathymetry-dem", {
          type: "raster-dem",
          url: "mapbox://mapbox.terrain-rgb",
          tileSize: 512,
        });

        map.addLayer({
          id: "hillshade",
          type: "hillshade",
          source: "bathymetry-dem",
          paint: {
            "hillshade-shadow-color": "#000000",
            "hillshade-exaggeration": 0.3,
            "hillshade-illumination-direction": 315,
          },
        });

        map.addLayer({
          id: "depare-fill",
          type: "fill",
          source: "marine",
          "source-layer": "depare",
          paint: {
            "fill-color": [
              "step",
              ["get", "DRVAL1"],
              "#08306b", 2,    
              "#08519c", 4,    
              "#2171b5", 10,  
              "#4292c6", 15,  
              "#6baed6", 25,   
              "#9ecae1", 50,   
              "#c6dbef", 100,  
              "#eff3ff", 200,  
            ],
            "fill-opacity": 0.8,
          },
        });

        map.addLayer({
          id: "contours-major",
          type: "line",
          source: "marine",
          "source-layer": "contours",
          filter: ["in", ["get", "VALDCO"], ["literal", [50, 200, 500]]],
          paint: {
            "line-color": "#0a3d91",
            "line-width": 1.5,
          },
        });

        map.addLayer({
          id: "contours-minor",
          type: "line",
          source: "marine",
          "source-layer": "contours",
          filter: ["<", ["get", "VALDCO"], 20],
          minzoom: 10,
          paint: {
            "line-color": "#1464d2",
            "line-width": 0.5,
            "line-opacity": 0.6,
          },
        });

        map.addLayer({
          id: "soundings",
          type: "symbol",
          source: "marine",
          "source-layer": "soundings",
          minzoom: 9,
          layout: {
            "text-field": ["to-string", ["get", "VALSOU"]],
            "text-size": [
              "interpolate",
              ["linear"],
              ["zoom"],
              9, 10,
              14, 16,
            ],
          },
          paint: {
            "text-color": "#001f3f",
            "text-halo-color": "#ffffff",
            "text-halo-width": 1.5,
          },
        });

        map.addLayer({
          id: "shoreline",
          type: "line",
          source: "marine",
          "source-layer": "shoreline",
          paint: {
            "line-color": "#000000",
            "line-width": 1.2,
          },
        });

        map.addLayer({
          id: "tide",
          type: "fill",
          source: "marine",
          "source-layer": "land_tide",
          paint: {
            "fill-color": "#2ecc40", // зелений
            "fill-opacity": 0.4,
          },
        });
      }

      onInit(map);
    });

    

    return () => {
      map.remove();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{ width: "100vw", height: "100vh" }}
    />
  );
}

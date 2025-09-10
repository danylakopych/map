import { useState } from "react";
import MarineMap from "./Map";
import { Map } from "mapbox-gl";

const INITIAL_CENTER: [number, number] = [-95.0242, 28.9941];
const INITIAL_ZOOM = 10;

function App() {
  const [center, setCenter] = useState<[number, number]>(INITIAL_CENTER);
  const [zoom, setZoom] = useState(INITIAL_ZOOM);
  const [map, setMap] = useState<Map | null>(null);

  const handleMove = (c: [number, number], z: number) => {
    setCenter(c);
    setZoom(z);
  };

  return (
    <div className="relative w-screen h-screen">
      <MarineMap
        center={center}
        zoom={zoom}
        onMove={handleMove}
        onInit={setMap}
      />
    </div>
  );
}

export default App;

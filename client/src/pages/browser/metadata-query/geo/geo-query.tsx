import React, { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, Marker, Circle, LayerGroup, Polyline } from 'react-leaflet';
import { Icon } from 'leaflet';
import GeoQueryTypes from './geo-query-types';
import TrackView from './track-view';

function DraggableMarker({ updatePosition, defaultPosition, radius }) {
  const customIcon = new Icon({
    iconUrl: 'pin.png',
    iconSize: [25, 25],
  });
  const [draggable, setDraggable] = useState(false);
  const [position, setPosition] = useState(defaultPosition);
  const markerRef = useRef(null);

  useEffect(() => {
    setPosition(defaultPosition);
  }, [defaultPosition.lat, defaultPosition.lng]);

  const eventHandlers = useMemo(
    () => ({
      dragend() {
        const marker = markerRef.current;
        if (marker != null) {
          setPosition(marker.getLatLng());
          updatePosition(marker.getLatLng());
        }
      },
    }),
    [radius, updatePosition]
  );
  const toggleDraggable = useCallback(() => {
    setDraggable((d) => !d);
  }, []);

  return (
    <Marker
      draggable={true}
      eventHandlers={eventHandlers}
      position={position}
      icon={customIcon}
      ref={markerRef}
    ></Marker>
  );
}

export const GeoQuery = ({
  queryName,
  description,
  validator,
  handleQueryValid,
  trackData,
  geoPositionUpdate,
  setGeoPositionUpdate,
}) => {
  const defaultCenter = {
    lat: 51.505,
    lng: -0.09,
  };

  const defaultRadius = 20000;
  const fillBlueOptions = { fillColor: 'blue' };
  const minRadius = 100;
  const maxRadius = 1000000;
  const [position, setPosition] = useState(defaultCenter);
  const [latInput, setLatInput] = useState(String(defaultCenter.lat));
  const [lonInput, setLonInput] = useState(String(defaultCenter.lng));
  const [radius, setRadius] = useState(defaultRadius);
  const [show, setShow] = useState(true);
  const queryTypes = ['captures', 'annotations'];
  const [selectedQueryType, setSelectedQueryType] = useState('captures');
  const handleRadiusChange = (e) => {
    const value = parseInt(e.target.value);
    setRadius(value);
    setGeoPositionUpdate('manual');
    const valid = validator({ lat: position.lat, lon: position.lng, radius: value, queryType: selectedQueryType });
    handleQueryValid(queryName, valid);
  };
  const handlePositionChange = (updatedPosition) => {
    const valid = validator({
      lat: updatedPosition.lat,
      lon: updatedPosition.lng,
      radius: radius,
      queryType: selectedQueryType,
    });
    setPosition(updatedPosition);
    setLatInput(String(updatedPosition.lat));
    setLonInput(String(updatedPosition.lng));
    setGeoPositionUpdate('manual');
    handleQueryValid(queryName, valid);
  };

  const handleCoordinateChange = (field: 'lat' | 'lng', rawValue: string) => {
    if (field === 'lat') {
      setLatInput(rawValue);
    } else {
      setLonInput(rawValue);
    }
    if (rawValue.trim() === '') {
      return;
    }
    const parsed = Number(rawValue);
    if (!Number.isFinite(parsed)) {
      return;
    }
    if (field === 'lat' && (parsed < -90 || parsed > 90)) {
      return;
    }
    if (field === 'lng' && (parsed < -180 || parsed > 180)) {
      return;
    }
    const updatedPosition = field === 'lat' ? { lat: parsed, lng: position.lng } : { lat: position.lat, lng: parsed };
    const valid = validator({
      lat: updatedPosition.lat,
      lon: updatedPosition.lng,
      radius: radius,
      queryType: selectedQueryType,
    });
    setPosition(updatedPosition);
    setGeoPositionUpdate('manual');
    handleQueryValid(queryName, valid);
  };

  const getCenter = () => {
    if (geoPositionUpdate === 'manual') {
      return position;
    }
    if (trackData.length > 0) {
      return trackData[(trackData.length / 2) | 0];
    }
    return position;
  };

  return (
    <div className="mb-10">
      <div className="divider mb-8">
        <div className="tooltip" data-tip={description}>
          <button onClick={() => setShow(!show)} className="btn btn-success w-80">
            {queryName}
          </button>
        </div>
      </div>
      {show && (
        <div>
          <input
            onChange={handleRadiusChange}
            type="range"
            min={minRadius}
            max={maxRadius}
            value={radius}
            step={100}
            className="range range-success"
          />
          <div className="badge badge-lg mb-3">Radius: {radius}m</div>
          <div className="flex flex-wrap gap-4 mb-4">
            <label className="inline-flex items-center gap-2">
              <span className="text-sm font-medium">Latitude:</span>
              <input
                type="number"
                step="any"
                min={-90}
                max={90}
                value={latInput}
                onChange={(e) => handleCoordinateChange('lat', e.target.value)}
                aria-label="Latitude"
                data-testid="geo-lat-input"
                className="input input-sm input-bordered w-36 text-base-content bg-base-100"
              />
            </label>
            <label className="inline-flex items-center gap-2">
              <span className="text-sm font-medium">Longitude:</span>
              <input
                type="number"
                step="any"
                min={-180}
                max={180}
                value={lonInput}
                onChange={(e) => handleCoordinateChange('lng', e.target.value)}
                aria-label="Longitude"
                data-testid="geo-lon-input"
                className="input input-sm input-bordered w-36 text-base-content bg-base-100"
              />
            </label>
          </div>
          <GeoQueryTypes types={queryTypes} selected={selectedQueryType} handleSelection={setSelectedQueryType} />
          <MapContainer center={position} zoom={8} scrollWheelZoom={true}>
            <TrackView center={getCenter()} />
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {trackData.length > 0 && <Polyline pathOptions={{ color: 'red' }} positions={trackData} />}
            <LayerGroup>
              <Circle center={position} pathOptions={fillBlueOptions} radius={radius} />
            </LayerGroup>
            <DraggableMarker radius={radius} updatePosition={handlePositionChange} defaultPosition={position} />
          </MapContainer>
        </div>
      )}
    </div>
  );
};

export default GeoQuery;

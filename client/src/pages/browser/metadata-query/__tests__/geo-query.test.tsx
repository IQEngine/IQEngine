import React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import GeoQuery from '@/pages/browser/metadata-query/geo/geo-query';

vi.mock('react-leaflet', () => ({
  MapContainer: ({ children }: { children: React.ReactNode }) => <div data-testid="map-container">{children}</div>,
  TileLayer: () => null,
  Marker: ({ position }: { position: { lat: number; lng: number } }) => (
    <div data-testid="geo-marker" data-lat={position.lat} data-lng={position.lng} />
  ),
  Circle: () => null,
  LayerGroup: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  Polyline: () => null,
  useMap: () => ({ setView: vi.fn() }),
}));

describe('Test GeoQuery editable lat/lon fields', () => {
  test('renders editable latitude and longitude fields and updates query and marker on valid input', () => {
    const validatorMock = vi.fn(({ lat, lon, radius, queryType }) => `${queryType}_geo=${lon},${lat},${radius}`);
    const handleQueryValidMock = vi.fn();
    const setGeoPositionUpdateMock = vi.fn();

    render(
      <GeoQuery
        queryName="geo"
        description="lat and long with radius"
        validator={validatorMock}
        handleQueryValid={handleQueryValidMock}
        trackData={[]}
        geoPositionUpdate="manual"
        setGeoPositionUpdate={setGeoPositionUpdateMock}
      />
    );

    const latInput = screen.getByTestId('geo-lat-input') as HTMLInputElement;
    const lonInput = screen.getByTestId('geo-lon-input') as HTMLInputElement;

    expect(latInput.value).toBe('51.505');
    expect(lonInput.value).toBe('-0.09');

    fireEvent.change(latInput, { target: { value: '39.9255' } });
    expect(validatorMock).toHaveBeenLastCalledWith({
      lat: 39.9255,
      lon: -0.09,
      radius: 20000,
      queryType: 'captures',
    });
    expect(handleQueryValidMock).toHaveBeenLastCalledWith('geo', 'captures_geo=-0.09,39.9255,20000');

    fireEvent.change(lonInput, { target: { value: '32.8663' } });
    expect(validatorMock).toHaveBeenLastCalledWith({
      lat: 39.9255,
      lon: 32.8663,
      radius: 20000,
      queryType: 'captures',
    });
    expect(handleQueryValidMock).toHaveBeenLastCalledWith('geo', 'captures_geo=32.8663,39.9255,20000');

    const marker = screen.getByTestId('geo-marker');
    expect(marker.getAttribute('data-lat')).toBe('39.9255');
    expect(marker.getAttribute('data-lng')).toBe('32.8663');
  });

  test('ignores out-of-range latitude and longitude values', () => {
    const validatorMock = vi.fn();
    const handleQueryValidMock = vi.fn();
    const setGeoPositionUpdateMock = vi.fn();

    render(
      <GeoQuery
        queryName="geo"
        description="lat and long with radius"
        validator={validatorMock}
        handleQueryValid={handleQueryValidMock}
        trackData={[]}
        geoPositionUpdate="manual"
        setGeoPositionUpdate={setGeoPositionUpdateMock}
      />
    );

    const latInput = screen.getByTestId('geo-lat-input');
    const lonInput = screen.getByTestId('geo-lon-input');

    fireEvent.change(latInput, { target: { value: '95' } });
    fireEvent.change(latInput, { target: { value: '-91' } });
    fireEvent.change(lonInput, { target: { value: '181' } });
    fireEvent.change(lonInput, { target: { value: '-200' } });

    expect(validatorMock).not.toHaveBeenCalled();
    expect(handleQueryValidMock).not.toHaveBeenCalled();
  });
});

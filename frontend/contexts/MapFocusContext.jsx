import React, { createContext, useState, useContext } from 'react';

const MapFocusContext = createContext();

export const useMapFocus = () => {
  const context = useContext(MapFocusContext);
  if (!context) {
    throw new Error('useMapFocus must be used within a MapFocusProvider');
  }
  return context;
};

export const MapFocusProvider = ({ children }) => {
  const [focusedLocation, setFocusedLocation] = useState(null);

  const focusOnLocation = (locationData) => {
    console.log('Setting focused location:', locationData);
    setFocusedLocation(locationData);
  };

  const clearFocusedLocation = () => {
    setFocusedLocation(null);
  };

  return (
    <MapFocusContext.Provider value={{
      focusedLocation,
      focusOnLocation,
      clearFocusedLocation
    }}>
      {children}
    </MapFocusContext.Provider>
  );
};
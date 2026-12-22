import React from 'react';
import { MapPin, Globe, Landmark, Building2 } from 'lucide-react';
import SelectDropdown from './ui/SelectDropdown';

export default function LocationSelector({
  searchValue,
  onSearchChange,
  country,
  onCountryChange,
  state,
  onStateChange,
  city,
  onCityChange,
  area,
  onAreaChange,
  error,
}) {
  return (
    <div className="input-group">
      <label className="input-group__label">
        Hospital Location<span className="required">*</span>
      </label>

      {/* Search location */}
      <div className="input-wrapper">
        <span className="input-wrapper__icon">
          <MapPin />
        </span>
        <input
          type="text"
          className={`input-wrapper__field${error ? ' input-wrapper__field--error' : ''}`}
          placeholder="Search your location"
          value={searchValue}
          onChange={onSearchChange}
          aria-label="Search your location"
        />
      </div>

      {/* Location grid (Balanced 2x2 layout with proper breathing space) */}
      <div className="location-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 12px', marginTop: 10 }}>
        {/* Country */}
        <SelectDropdown
          placeholder="Country"
          icon={<Globe size={15} />}
          value={country}
          onChange={onCountryChange}
          options={['India', 'USA', 'UK', 'Canada', 'Australia']}
          size="medium"
        />

        {/* State */}
        <SelectDropdown
          placeholder="State"
          icon={<Landmark size={15} />}
          value={state}
          onChange={onStateChange}
          options={['Tamil Nadu', 'Karnataka', 'Maharashtra', 'Delhi', 'Kerala']}
          size="medium"
        />

        {/* City */}
        <SelectDropdown
          placeholder="City"
          icon={<Building2 size={15} />}
          value={city}
          onChange={onCityChange}
          options={['Chennai', 'Bangalore', 'Mumbai', 'Delhi', 'Hyderabad']}
          size="medium"
        />

        {/* Area / Locality */}
        <SelectDropdown
          placeholder="Area / Locality"
          icon={<MapPin size={15} />}
          value={area}
          onChange={onAreaChange}
          options={['Area 1', 'Area 2']}
          size="medium"
        />
      </div>

      {error && (
        <div className="field-error" role="alert" style={{ marginTop: '6px' }}>
          {error}
        </div>
      )}
    </div>
  );
}

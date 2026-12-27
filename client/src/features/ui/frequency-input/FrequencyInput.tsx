import React, { useEffect, useState } from 'react';

export type FrequencyUnit = 'Hz' | 'kHz' | 'MHz' | 'GHz';

export const FREQUENCY_UNIT_MULTIPLIERS: Record<FrequencyUnit, number> = {
  Hz: 1,
  kHz: 1e3,
  MHz: 1e6,
  GHz: 1e9,
};

export const FREQUENCY_UNITS: FrequencyUnit[] = ['Hz', 'kHz', 'MHz', 'GHz'];

export interface FrequencyInputProps {
  valueHz: number | string;
  onChangeHz: (hz: number) => void;
  defaultUnit?: FrequencyUnit;
  label?: string;
  inputTestId?: string;
  unitTestId?: string;
  minHz?: number;
  maxHz?: number;
  className?: string;
}

function formatScaledValue(hz: number, unit: FrequencyUnit): string {
  if (!Number.isFinite(hz)) {
    return '';
  }
  const scaled = hz / FREQUENCY_UNIT_MULTIPLIERS[unit];
  return String(Number(scaled.toPrecision(12)));
}

export const FrequencyInput = ({
  valueHz,
  onChangeHz,
  defaultUnit = 'Hz',
  label,
  inputTestId,
  unitTestId,
  minHz = 0,
  maxHz,
  className = '',
}: FrequencyInputProps) => {
  const [unit, setUnit] = useState<FrequencyUnit>(defaultUnit);
  const numericHz = Number(valueHz);
  const [displayValue, setDisplayValue] = useState<string>(() => formatScaledValue(numericHz, defaultUnit));

  useEffect(() => {
    const parsedCurrent = parseFloat(displayValue);
    const currentHz = Number.isFinite(parsedCurrent)
      ? Math.round(parsedCurrent * FREQUENCY_UNIT_MULTIPLIERS[unit])
      : NaN;
    if (Number.isFinite(numericHz) && currentHz !== numericHz) {
      setDisplayValue(formatScaledValue(numericHz, unit));
    }
  }, [numericHz, unit]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setDisplayValue(raw);
    if (raw.trim() === '') {
      return;
    }
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) {
      return;
    }
    const hz = Math.round(parsed * FREQUENCY_UNIT_MULTIPLIERS[unit]);
    if (hz < minHz) {
      return;
    }
    if (maxHz !== undefined && hz > maxHz) {
      return;
    }
    onChangeHz(hz);
  };

  const handleUnitChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nextUnit = e.target.value as FrequencyUnit;
    setUnit(nextUnit);
    if (Number.isFinite(numericHz)) {
      setDisplayValue(formatScaledValue(numericHz, nextUnit));
    }
  };

  return (
    <div className={`inline-flex items-center gap-2 ${className}`.trim()}>
      {label && <span className="text-lg">{label}</span>}
      <input
        type="number"
        step="any"
        min={minHz / FREQUENCY_UNIT_MULTIPLIERS[unit]}
        max={maxHz !== undefined ? maxHz / FREQUENCY_UNIT_MULTIPLIERS[unit] : undefined}
        value={displayValue}
        onChange={handleInputChange}
        aria-label={label ? `${label} value` : 'Frequency value'}
        data-testid={inputTestId}
        className="input input-sm input-bordered w-40 text-base-content bg-base-100"
      />
      <select
        value={unit}
        onChange={handleUnitChange}
        aria-label={label ? `${label} unit` : 'Frequency unit'}
        data-testid={unitTestId}
        className="select select-sm select-bordered text-base-content bg-base-100"
      >
        {FREQUENCY_UNITS.map((u) => (
          <option key={u} value={u}>
            {u}
          </option>
        ))}
      </select>
    </div>
  );
};

export default FrequencyInput;

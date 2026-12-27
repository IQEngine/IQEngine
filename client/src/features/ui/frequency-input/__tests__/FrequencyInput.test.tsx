import React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { FrequencyInput } from '@/features/ui/frequency-input/FrequencyInput';

describe('FrequencyInput', () => {
  test('defaults to Hz and emits edited frequency in Hz', () => {
    const onChangeHz = vi.fn();
    render(
      <FrequencyInput
        label="From:"
        valueHz={30000000}
        onChangeHz={onChangeHz}
        inputTestId="freq-input"
        unitTestId="freq-unit"
      />
    );

    const input = screen.getByTestId('freq-input') as HTMLInputElement;
    const select = screen.getByTestId('freq-unit') as HTMLSelectElement;

    expect(select.value).toBe('Hz');
    expect(input.value).toBe('30000000');

    fireEvent.change(input, { target: { value: '45000000' } });
    expect(onChangeHz).toHaveBeenCalledWith(45000000);
  });

  test('converts displayed value and user input when switching between Hz, kHz, MHz, and GHz', () => {
    const onChangeHz = vi.fn();
    render(
      <FrequencyInput
        label="To:"
        valueHz={300000000}
        onChangeHz={onChangeHz}
        inputTestId="freq-input"
        unitTestId="freq-unit"
      />
    );

    const input = screen.getByTestId('freq-input') as HTMLInputElement;
    const select = screen.getByTestId('freq-unit') as HTMLSelectElement;

    fireEvent.change(select, { target: { value: 'MHz' } });
    expect(input.value).toBe('300');

    fireEvent.change(input, { target: { value: '2.45' } });
    expect(onChangeHz).toHaveBeenLastCalledWith(2450000);

    fireEvent.change(select, { target: { value: 'GHz' } });
    fireEvent.change(input, { target: { value: '1.5' } });
    expect(onChangeHz).toHaveBeenLastCalledWith(1500000000);

    fireEvent.change(select, { target: { value: 'kHz' } });
    fireEvent.change(input, { target: { value: '500' } });
    expect(onChangeHz).toHaveBeenLastCalledWith(500000);
  });

  test('ignores empty and negative values', () => {
    const onChangeHz = vi.fn();
    render(
      <FrequencyInput
        valueHz={1000}
        onChangeHz={onChangeHz}
        inputTestId="freq-input"
        unitTestId="freq-unit"
        minHz={0}
      />
    );

    const input = screen.getByTestId('freq-input');
    fireEvent.change(input, { target: { value: '' } });
    fireEvent.change(input, { target: { value: '-50' } });
    expect(onChangeHz).not.toHaveBeenCalled();
  });
});

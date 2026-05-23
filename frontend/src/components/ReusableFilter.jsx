import React, { useState, useEffect } from 'react';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';

/**
 * ReusableFilter — JSON-config-driven filter bar.
 * Each module declares a filterConfig array; no filter UI is repeated.
 *
 * Config shape per item:
 *   { field, label, type: 'text'|'dropdown'|'daterange',
 *     placeholder?, optionsKey?, options?, optionLabel?, optionValue? }
 *
 * Props:
 *   filterConfig  - array of config objects
 *   optionsMap    - { [optionsKey]: [{label, value}] } for dynamic dropdown options
 *   value         - current filter values (for external reset)
 *   onApply       - (filters) => void
 *   onClear       - (emptyFilters) => void
 *   onFieldChange - (field, value) => void — fires on every field change (used for cascades)
 */
export default function ReusableFilter({
  filterConfig = [],
  optionsMap = {},
  value = {},
  onApply,
  onClear,
  onFieldChange,
}) {
  const [localFilters, setLocalFilters] = useState({ ...value });

  useEffect(() => {
    setLocalFilters({ ...value });
  }, [JSON.stringify(value)]);

  const updateField = (field, val) => {
    setLocalFilters((prev) => ({ ...prev, [field]: val }));
    onFieldChange?.(field, val);
  };

  const applyFilters = () => onApply?.({ ...localFilters });

  const clearFilters = () => {
    const empty = {};
    filterConfig.forEach((c) => {
      if (c.type === 'daterange') {
        empty[c.field + 'From'] = null;
        empty[c.field + 'To'] = null;
      } else {
        empty[c.field] = '';
      }
    });
    setLocalFilters(empty);
    onClear?.(empty);
  };

  const renderField = (config) => {
    if (config.type === 'text') {
      return (
        <InputText
          value={localFilters[config.field] || ''}
          onChange={(e) => updateField(config.field, e.target.value)}
          placeholder={config.placeholder || 'Search...'}
          className="w-full"
          onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
        />
      );
    }

    if (config.type === 'dropdown') {
      const options = config.optionsKey
        ? optionsMap[config.optionsKey] || []
        : config.options || [];
      return (
        <Dropdown
          value={localFilters[config.field] || null}
          options={options}
          optionLabel={config.optionLabel || 'label'}
          optionValue={config.optionValue || 'value'}
          placeholder={config.placeholder || 'All'}
          showClear
          className="w-full"
          onChange={(e) => updateField(config.field, e.value ?? '')}
        />
      );
    }

    if (config.type === 'daterange') {
      return (
        <div className="daterange-pair">
          <Calendar
            value={localFilters[config.field + 'From'] || null}
            onChange={(e) => updateField(config.field + 'From', e.value)}
            placeholder="From date"
            dateFormat="yy-mm-dd"
            showIcon
            className="flex-1"
          />
          <span className="daterange-sep">to</span>
          <Calendar
            value={localFilters[config.field + 'To'] || null}
            onChange={(e) => updateField(config.field + 'To', e.value)}
            placeholder="To date"
            dateFormat="yy-mm-dd"
            showIcon
            className="flex-1"
          />
        </div>
      );
    }

    return null;
  };

  return (
    <Card className="filter-card">
      <div className="filter-grid">
        {filterConfig.map((config) => (
          <div
            key={config.field}
            className={`filter-item${config.type === 'daterange' ? ' filter-item--wide' : ''}`}
          >
            <label className="filter-label">{config.label}</label>
            {renderField(config)}
          </div>
        ))}
      </div>
      <div className="filter-actions">
        <Button label="Apply Filters" icon="pi pi-search" onClick={applyFilters} />
        <Button
          label="Clear Filters"
          icon="pi pi-times"
          severity="secondary"
          outlined
          onClick={clearFilters}
        />
      </div>
    </Card>
  );
}

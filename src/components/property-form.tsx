"use client";

import React from 'react';
import type { PropertyData } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Input } from './ui/input';

interface PropertyFormProps {
  data: PropertyData;
  onChange: (data: PropertyData) => void;
}

const DebouncedInput = ({ value, onChange, ...props }: React.ComponentProps<typeof Input> & { value: string | number, onChange: (value: any) => void }) => {
  const [internalValue, setInternalValue] = React.useState(value);

  React.useEffect(() => {
    setInternalValue(value);
  }, [value]);

  React.useEffect(() => {
    const handler = setTimeout(() => {
      if (internalValue !== value) {
        onChange(internalValue);
      }
    }, 500);

    return () => {
      clearTimeout(handler);
    };
  }, [internalValue, onChange, value]);

  return <Input value={internalValue} onChange={(e) => setInternalValue(e.target.value)} {...props} />;
};


export default function PropertyForm({ data, onChange }: PropertyFormProps) {
  const handleChange = (field: keyof PropertyData, value: string | number) => {
    const isNumeric = ['purchasePrice', 'squareFootage', 'yearBuilt'].includes(field);
    onChange({ ...data, [field]: isNumeric ? Number(value) || 0 : value });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Property Details</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-6">
        <div className="grid gap-2">
          <Label htmlFor="address">Address</Label>
          <DebouncedInput
            id="address"
            value={data.address}
            onChange={(val) => handleChange('address', val)}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="purchasePrice">Purchase Price</Label>
            <DebouncedInput
              id="purchasePrice"
              type="number"
              value={data.purchasePrice}
              onChange={(val) => handleChange('purchasePrice', val)}
              prefix="$"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="squareFootage">Square Footage</Label>
            <DebouncedInput
              id="squareFootage"
              type="number"
              value={data.squareFootage}
              onChange={(val) => handleChange('squareFootage', val)}
              suffix="sqft"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="propertyType">Property Type</Label>
            <DebouncedInput
              id="propertyType"
              value={data.propertyType}
              onChange={(val) => handleChange('propertyType', val)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="yearBuilt">Year Built</Label>
            <DebouncedInput
              id="yearBuilt"
              type="number"
              value={data.yearBuilt}
              onChange={(val) => handleChange('yearBuilt', val)}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

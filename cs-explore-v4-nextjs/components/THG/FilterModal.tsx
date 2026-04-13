'use client';

import { useEffect, useState } from 'react';

export default function FilterModal({
  staticData,
  onFilter,
  isVisible,
  onClose,
}: {
  staticData: any;
  onFilter: (data: any) => void;
  isVisible: boolean;
  onClose: () => void;
}) {
  const [brands, setBrands] = useState<string[]>([]);

  useEffect(() => {
    const brandSelect = document.getElementById('brand-select') as HTMLSelectElement;
    const websiteSelect = document.getElementById('website-select') as HTMLSelectElement;

    const handleWebsiteChange = () => {
      const selectedWebsite = websiteSelect.value;
      const brandOptions =
        staticData.brand_and_Site.find((s: any) => s.site_name === selectedWebsite)?.brand_name || [];
      setBrands(brandOptions);
    };

    websiteSelect?.addEventListener('change', handleWebsiteChange);
    return () => websiteSelect?.removeEventListener('change', handleWebsiteChange);
  }, [staticData]);

  const handleSubmit = () => {
    const form = document.getElementById('filterForm') as HTMLFormElement;
    const formData = new FormData(form);
    const obj: Record<string, any> = {};
    formData.forEach((value, key) => {
      if (obj[key]) {
        if (!Array.isArray(obj[key])) obj[key] = [obj[key]];
        obj[key].push(value);
      } else {
        obj[key] = value;
      }
    });
    if (typeof obj.channelCheckbox === 'string') obj.channelCheckbox = [obj.channelCheckbox];
    onFilter(obj);

    // Clear inputs
    (document.getElementById('brandInput') as HTMLInputElement).value = '';
    (document.getElementById('websiteInput') as HTMLInputElement).value = '';
    onClose();
  };

  if (!isVisible) return null; // ✅ don't render at all when hidden

  return (
    <div className="fixed inset-0 bg-opacity-70 z-[9999] flex items-center justify-center backdrop-blur-sm">
      <div className="w-[90%] max-w-md bg-white rounded shadow-lg">
        <div className="border-b px-4 py-2 flex justify-between items-center">
          <h5 className="text-lg font-semibold">Filter Form</h5>
          <button onClick={onClose} className="text-gray-600 hover:text-black text-xl">&times;</button>
        </div>
        <div className="p-4">
          <form id="filterForm" className="space-y-4">
            <div>
              <label className="block text-sm font-medium">Date Range</label>
              <input type="text" className="form-control w-full" id="dateRangePicker" name="dateRange" required />
              <input type="hidden" id="startDate" name="startDate" required />
              <input type="hidden" id="endDate" name="endDate" required />
            </div>
            <div>
              <label className="block text-sm font-medium">Website</label>
              <select id="website-select" name="website" className="form-control w-full">
                <option value="" disabled selected>Select...</option>
                {Array.from(new Set<string>(staticData.brand_and_Site.map((item: any) => item.site_name))).map((site) => (
                  <option key={site} value={site}>{site}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium">Brand</label>
              <select id="brand-select" name="brand" className="form-control w-full">
                <option value="" disabled selected>Select...</option>
                {brands.map((brand) => (
                  <option key={brand} value={brand}>{brand}</option>
                ))}
              </select>
            </div>
            <fieldset className="border rounded p-2">
              <label className="block text-sm font-medium mb-1">Region</label>
              {Object.entries(staticData.regions as Record<string, string>).map(([key, name]) => (
                <div key={key} className="form-check">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="regionRadio"
                    id={`regionRadio${key}`}
                    value={key}
                  />
                  <label
                    className="form-check-label ml-1"
                    htmlFor={`regionRadio${key}`}
                  >
                    {name}
                  </label>
                </div>
              ))}
            </fieldset>
            <div>
              <input type="text" className="form-control w-full" id="retailMedia" name="retailMedia" placeholder="Retail Media contact name" />
            </div>
            <div>
              <label className="block text-sm font-medium">Channels</label>
              <div className="flex flex-wrap max-h-[100px] overflow-y-auto gap-2">
                {staticData.channel_deliverable.map((item: any, index: number) => (
                  <div key={index} className="form-check w-1/2">
                    <input className="form-check-input" type="checkbox" id={`channelCheckbox${index}`} name="channelCheckbox" value={item.key} />
                    <label className="form-check-label ml-1" htmlFor={`channelCheckbox${index}`}>{item.channel}</label>
                  </div>
                ))}
              </div>
            </div>
          </form>
        </div>
        <div className="border-t px-4 py-2 flex justify-end gap-2">
          <button className="btn btn-primary" onClick={handleSubmit}>Search</button>
          <button className="btn btn-secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

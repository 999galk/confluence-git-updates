// components/THG/FilterNav.tsx
'use client';

import { useEffect, useMemo, useState } from 'react';
import debounce from 'lodash.debounce';

export default function FilterNav({
  campaigns,
  staticData,
  onFilter,
  onTimelineChange,
  onOpenModal
}: {
  campaigns: any[];
  staticData: any;
  onFilter: (data: any) => void;
  onTimelineChange: (days: number) => void;
  onOpenModal: () => void;
}) {
  const [brand, setBrand] = useState('');
  const [website, setWebsite] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  const debouncedFilter = useMemo(() => {
    return debounce((brandVal: string, websiteVal: string) => {
      onFilter({ brand: brandVal, website: websiteVal });
    }, 300);
  }, [onFilter]);

  useEffect(() => {
    debouncedFilter(brand, website);
    return () => debouncedFilter.cancel();
  }, [brand, website, debouncedFilter]);

  return (
    <div className="filter-container bg-[#e6eaf0] mt-1 rounded-b-md mb-3 p-5">
      <div className="flex gap-2 items-center">
        <button type="button" className="btn" onClick={onOpenModal}>
          <csm-icon className="p-0" size-l name="search" />
        </button>

        <input
          id="brandInput"
          className="form-control w-1/4 p-3 bg-white text-gray-800"
          placeholder="Search By Brand"
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
        />

        <input
          id="websiteInput"
          className="form-control w-1/4 p-3 bg-white text-gray-800"
          placeholder="Search By Website"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />

        <div className="ml-auto relative">
          <div
            className="dropdown-toggle cursor-pointer"
            id="timeline-dropdown"
            onClick={() => setShowDropdown(!showDropdown)}
          >
            Timeline view ↓
          </div>

          {showDropdown && (
            <div className="dropdown-menu absolute right-0 z-10 bg-white border border-gray-300 shadow-md rounded mt-2">
              {[1, 7, 30].map((val) => (
                <a
                  key={val}
                  className="dropdown-item block px-4 py-2 hover:bg-gray-100"
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    setShowDropdown(false);
                    onTimelineChange(val);
                  }}
                >
                  {val === 1 ? 'Days' : val === 7 ? 'Weeks' : 'Months'}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

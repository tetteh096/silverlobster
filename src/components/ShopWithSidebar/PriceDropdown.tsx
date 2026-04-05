import { useState, useEffect } from 'react';
import RangeSlider from 'react-range-slider-input';
import 'react-range-slider-input/dist/style.css';

interface PriceDropdownProps {
  minPrice?: number;
  maxPrice?: number;
  priceRange: { from: number; to: number };
  onPriceChange: (range: { from: number; to: number }) => void;
}

const PriceDropdown = ({ 
  minPrice = 0, 
  maxPrice = 100, 
  priceRange, 
  onPriceChange 
}: PriceDropdownProps) => {
  const [toggleDropdown, setToggleDropdown] = useState(true);
  const [localRange, setLocalRange] = useState<[number, number]>([priceRange.from, priceRange.to]);

  // Update local range when priceRange prop changes
  useEffect(() => {
    setLocalRange([priceRange.from, priceRange.to]);
  }, [priceRange]);

  const handleSliderChange = (values: number[]) => {
    const newRange = {
      from: Math.floor(values[0]),
      to: Math.ceil(values[1]),
    };
    setLocalRange([values[0], values[1]] as [number, number]);
    onPriceChange(newRange);
  };

  return (
    <div className="bg-white shadow-sm rounded-2xl overflow-hidden border border-gray-100 mt-6">
      <div
        onClick={() => setToggleDropdown(!toggleDropdown)}
        className="cursor-pointer py-4 px-6 bg-black flex items-center justify-between"
      >
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-white/10 rounded-md">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-white font-bold text-lg">Price Filter</h3>
        </div>
        <svg 
          className={`w-5 h-5 text-white transition-transform duration-300 ${toggleDropdown ? 'rotate-180' : ''}`} 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      <div className={`p-8 transition-all duration-300 ${toggleDropdown ? 'block' : 'hidden'}`}>
        <div id="pricingOne">
          <div className="price-range">
            <RangeSlider
              id="range-slider-gradient"
              className="margin-lg mb-8"
              min={minPrice}
              max={maxPrice}
              step={1}
              value={localRange}
              onInput={handleSliderChange}
            />

            <div className="flex items-center justify-between pt-4 gap-4">
              <div className="flex-1">
                <span className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Min</span>
                <div className="flex items-center bg-gray-50 border border-gray-100 rounded-lg px-3 py-2">
                  <span className="text-xs font-bold text-red-600 mr-2">GHC</span>
                  <span className="text-sm font-black text-dark">{priceRange.from}</span>
                </div>
              </div>

              <div className="flex-1 text-right">
                <span className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Max</span>
                <div className="flex items-center justify-end bg-gray-50 border border-gray-100 rounded-lg px-3 py-2">
                   <span className="text-xs font-bold text-red-600 mr-2">GHC</span>
                   <span className="text-sm font-black text-dark">{priceRange.to}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PriceDropdown;

"use client";

import { useState } from "react";

const CategoryItem = ({ category, isSelected, onToggle }) => {
  return (
    <button
      style={isSelected ? { backgroundColor: '#16a34a', color: '#fff', transform: 'scale(1.02)', boxShadow: '0 4px 12px rgba(22,163,74,0.3)' } : {}}
      className={`${
        isSelected
          ? ""
          : "bg-white text-gray-700 hover:bg-green-50 border border-gray-100 hover:border-green-200"
      } w-full text-left px-5 py-4 rounded-xl text-sm font-bold transition-all duration-300 mb-2.5 last:mb-0 group flex items-center justify-between`}
      onClick={() => onToggle(category.value)}
    >
      <div className="flex items-center gap-3">
        <div
          style={isSelected ? { backgroundColor: '#fff' } : { backgroundColor: '#bbf7d0' }}
          className="w-1.5 h-6 rounded-full transition-all duration-300 group-hover:opacity-80"
        />
        <span>{category.name}</span>
      </div>
      {category.products !== undefined && (
        <span
          style={isSelected ? { backgroundColor: 'rgba(255,255,255,0.25)', color: '#fff' } : {}}
          className={`text-xs px-2.5 py-1 rounded-full font-bold transition-colors ${isSelected ? '' : 'bg-gray-100 text-gray-500 group-hover:bg-green-100'}`}
        >
          {category.products}
        </span>
      )}
    </button>
  );
};

const CategoryDropdown = ({ categories, selectedCategories, onCategoryToggle }) => {
  const [toggleDropdown, setToggleDropdown] = useState(true);

  return (
    <div className="bg-white shadow-sm rounded-2xl overflow-hidden border border-gray-100">
      <div
        className="py-4 px-6 flex items-center justify-between cursor-pointer"
        style={{ backgroundColor: '#16a34a' }}
        onClick={() => setToggleDropdown(!toggleDropdown)}
      >
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-md" style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}>
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
            </svg>
          </div>
          <h3 className="text-white font-bold text-lg">Menu Sections</h3>
        </div>
        <svg
          className={`w-5 h-5 text-white transition-transform duration-300 ${toggleDropdown ? 'rotate-180' : ''}`}
          fill="none" stroke="currentColor" viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      <div className={`flex-col py-6 px-5 transition-all duration-300 ${toggleDropdown ? "flex" : "hidden"}`}>
        {categories.map((category, key) => (
          <CategoryItem
            key={key}
            category={category}
            isSelected={selectedCategories.includes(category.value)}
            onToggle={onCategoryToggle}
          />
        ))}
      </div>
    </div>
  );
};

export default CategoryDropdown;

"use client";

import { useState } from "react";

const CategoryItem = ({ category, isSelected, onToggle }) => {
  return (
    <button
      className={`${
        isSelected 
          ? "bg-red-600 text-white" 
          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
      } px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200`}
      onClick={() => onToggle(category.value)}
    >
      {category.name}
    </button>
  );
};

const CategoryDropdown = ({ categories, selectedCategories, onCategoryToggle }) => {
  const [toggleDropdown, setToggleDropdown] = useState(true);

  return (
    <div className="bg-white shadow-1 rounded-lg">
      <div className="py-3 px-6 border-b-2 border-red-600">
        <h3 className="text-dark font-semibold text-lg">Search</h3>
      </div>

      {/* dropdown && 'shadow-filter */}
      {/* <!-- dropdown menu --> */}
      <div
        className={`flex-wrap gap-2 py-6 px-6 ${
          toggleDropdown ? "flex" : "hidden"
        }`}
      >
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

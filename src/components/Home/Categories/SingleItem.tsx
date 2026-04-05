import { Category } from "@/types/category";
import React from "react";
import Image from "next/image";
import Link from "next/link";

const SingleItem = ({ item }: { item: Category }) => {
  return (
    <Link href="/shop-with-sidebar" className="group flex flex-col items-center">
      <div className="w-[100px] h-[100px] sm:w-[120px] sm:h-[120px] rounded-2xl overflow-hidden mb-3 shadow-sm group-hover:shadow-md transition-all duration-300 group-hover:scale-105 border border-gray-100">
        <Image 
          src={item.img} 
          alt={item.title} 
          width={120} 
          height={120}
          className="object-cover w-full h-full"
          loading="lazy"
        />
      </div>
      <h3 className="text-sm sm:text-base font-semibold text-center text-gray-800 group-hover:text-green-600 transition-colors duration-300"
        style={{ fontFamily: "'Montserrat', sans-serif" }}>
        {item.title}
      </h3>
    </Link>
  );
};

export default SingleItem;

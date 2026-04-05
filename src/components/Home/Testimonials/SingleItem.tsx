import React from "react";
import { Testimonial } from "@/types/testimonial";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const SingleItem = ({ testimonial }: { testimonial: Testimonial }) => {
  const initials = getInitials(testimonial.authorName);

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-6 sm:p-7 m-1 hover:shadow-md transition-shadow duration-300">
      <div className="flex items-center gap-0.5 mb-4">
        {[...Array(5)].map((_, i) => (
          <svg key={i} className="w-4 h-4 text-amber-400 fill-amber-400" viewBox="0 0 24 24">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
        ))}
      </div>

      <p className="text-gray-600 text-sm leading-relaxed mb-5">{testimonial.review}</p>

      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 text-white font-bold text-xs"
          style={{ background: 'linear-gradient(135deg, #4ade80, #16a34a)' }}
          aria-hidden
        >
          {initials}
        </div>
        <div>
          <h3 className="font-semibold text-sm text-gray-900" style={{ fontFamily: "'Montserrat', sans-serif" }}>{testimonial.authorName}</h3>
          <p className="text-xs text-gray-400">{testimonial.authorRole}</p>
        </div>
      </div>
    </div>
  );
};

export default SingleItem;

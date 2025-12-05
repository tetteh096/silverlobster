"use client";
import React from "react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

interface AnimatedWrapperProps {
  children: React.ReactNode;
  animation?: "fade-in-up" | "fade-in" | "slide-in-left" | "slide-in-right" | "scale-in";
  delay?: number;
  className?: string;
  threshold?: number;
}

const AnimatedWrapper = ({ 
  children, 
  animation = "fade-in-up", 
  delay = 0, 
  className = "",
  threshold = 0.1
}: AnimatedWrapperProps) => {
  const { ref, isVisible } = useScrollAnimation({ threshold });

  return (
    <div
      ref={ref}
      className={`animate-on-scroll ${isVisible ? `visible ${animation}` : ''} ${className}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
};

export default AnimatedWrapper;

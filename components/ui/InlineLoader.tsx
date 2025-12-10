"use client";

import { useEffect, useState } from "react";
import Lottie from "lottie-react";

interface InlineLoaderProps {
  text?: string;
  className?: string;
}

export default function InlineLoader({ 
  text = "Loading...",
  className = ""
}: InlineLoaderProps) {
  const [animationData, setAnimationData] = useState(null);

  useEffect(() => {
    // Load the Lottie animation data
    fetch("/loading.json")
      .then((response) => response.json())
      .then((data) => setAnimationData(data))
      .catch((error) => console.error("Failed to load Lottie animation:", error));
  }, []);

  if (!animationData) {
    // Fallback spinner while loading the Lottie animation
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
        <span>{text}</span>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="w-4 h-4">
        <Lottie
          animationData={animationData}
          loop={true}
          autoplay={true}
          style={{ width: "100%", height: "100%" }}
        />
      </div>
      <span>{text}</span>
    </div>
  );
}
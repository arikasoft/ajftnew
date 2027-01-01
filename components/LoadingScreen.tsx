
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

export default function LoadingScreen() {
  const [visible, setVisible] = useState(true);
  const [fade, setFade] = useState(false);

  useEffect(() => {
    const finishLoading = () => {
      setFade(true);
      setTimeout(() => setVisible(false), 500);
    };

    if (document.readyState === "complete") {
      const timer = setTimeout(finishLoading, 900);
      return () => clearTimeout(timer);
    }

    window.addEventListener("load", finishLoading, { once: true });

    const fallback = setTimeout(finishLoading, 8000);

    return () => {
      window.removeEventListener("load", finishLoading);
      clearTimeout(fallback);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className={`ajft-loader ${fade ? "fade-out" : ""}`}>
      <div className="ajft-loader-content">
        <Image
          src="/ajft-logo.png"
          alt="Anand Jivan Foundation Trust"
          width={300}
          height={200}
          priority
          className="ajft-loader-logo"
        />
        <div className="ajft-loader-track">
          <span />
        </div>
      
      </div>
    </div>
  );
}

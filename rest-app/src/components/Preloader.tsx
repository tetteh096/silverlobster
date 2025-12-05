'use client';

import { useEffect, useState } from 'react';

export default function Preloader() {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => {
      setLoaded(true);
      document.body.classList.add('loaded');
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={`preload ${loaded ? 'loaded' : ''}`} data-preaload>
      <div className="circle"></div>
      <p className="text">Cravings</p>
    </div>
  );
}


import { useState, useEffect } from 'react';

interface NewsTickerProps {
  items: string[];
}

export function NewsTicker({ items }: NewsTickerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setCurrentIndex(prev => (prev + 1) % items.length);
        setFade(true);
      }, 400);
    }, 5000);
    return () => clearInterval(interval);
  }, [items.length]);

  return (
    <div className="news-ticker">
      <span className="news-label">📰 NEWS</span>
      <span className={`news-text ${fade ? 'fade-in' : 'fade-out'}`}>
        {items[currentIndex]}
      </span>
    </div>
  );
}

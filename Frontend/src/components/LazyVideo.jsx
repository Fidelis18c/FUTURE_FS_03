import { useState, useEffect, useRef } from 'react';

// A muted looping video that downloads only when the visitor scrolls near it,
// so videos further down the page don't hold up the images above them.
// The poster (a still of the first frame) shows until it starts.
const LazyVideo = ({ src, poster, className }) => {
  const ref = useRef(null);
  const [near, setNear] = useState(() => !('IntersectionObserver' in window));

  useEffect(() => {
    if (near) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setNear(true),
      { rootMargin: '300px' }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [near]);

  return (
    <video
      ref={ref}
      src={near ? src : undefined}
      poster={poster}
      preload="none"
      autoPlay
      muted
      loop
      playsInline
      className={className}
    />
  );
};

export default LazyVideo;

import about from '../assets/about.jpg';
import c2 from '../assets/c2.webp';
import c4 from '../assets/c4.webp';
import c5 from '../assets/c5.webp';
import c6 from '../assets/c6.webp';
import stat1 from '../assets/stat1.webp';

const photos = [about, c2, stat1, c5, c6, c4];

// the tour's own photo, or one of the design photos (always the same one for a given tour)
export default function TourImage({ tour, ...props }) {
  const fallback = photos[parseInt(tour?._id?.slice(-4) || '0', 16) % photos.length];
  return (
    <img
      src={tour?.imageUrl || fallback}
      alt=""
      onError={(e) => {
        e.currentTarget.onerror = null;
        e.currentTarget.src = fallback;
      }}
      {...props}
    />
  );
}

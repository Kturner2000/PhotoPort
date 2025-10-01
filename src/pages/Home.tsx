import MasonryGallery from "../components/MasonryGallery/MasonryGallery";
import { usePhotos } from "../hooks/usePhotos"; // adapt path as needed

export default function Home() {
  const { photos, isLoading, error } = usePhotos();

  if (error) {
    return <div style={{ color: "red" }}>Error: {error}</div>;
  }

  if (!photos || photos.length === 0) {
    return <div>No photos found.</div>;
  }

  return (
    <div>
      <MasonryGallery photos={photos} />
      {isLoading && <div>Loading photos...</div>}
    </div>
  );
}

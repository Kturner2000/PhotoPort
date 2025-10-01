import { useParams } from "react-router-dom";
import { usePhotos } from "../hooks/usePhotos";
import MasonryGallery from "../components/MasonryGallery/MasonryGallery";

export default function CategoryPage() {
  // Extract the category param from current route
  const { category } = useParams();

  // Pass the category to the hook to fetch photos filtered by category
  const { photos, isPhotoLoading, error } = usePhotos(category);
  
  if (error) {
    return <div style={{ color: "red" }}>{error}</div>;
  }

  if (isPhotoLoading) {
    return <div>Loading photos...</div>;
  }

  if (!photos.length) {
    return <div>No photos found{category ? ` in category "${category}"` : ""}.</div>;
  }

  return <MasonryGallery photos={photos} />;
}

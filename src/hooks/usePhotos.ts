import { useState, useEffect } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../firebase";

export function usePhotos(category = null) {
  const [photos, setPhotos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchPhotos() {
      setIsLoading(true);
      setError(null);

      try {
        let photosQuery = collection(db, "photos");

        if (category) {
          // Query with category filter
          photosQuery = query(photosQuery, where("category", "==", category));
        }

        const photoSnapshot = await getDocs(photosQuery);
        const photoList = photoSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));

        setPhotos(photoList);
      } catch (err) {
        console.error("Failed to fetch photos:", err);
        setError("Failed to load photos.");
      } finally {
        setIsLoading(false);
      }
    }

    fetchPhotos();
  }, [category]); // refetch if category changes

  return { photos, isLoading, error };
}

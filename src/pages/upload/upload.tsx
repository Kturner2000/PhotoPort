import { useState, useRef } from "react";
import { db, storage } from "../../firebase"; // import your firebase config
import {
  ref as storageRef,
  uploadBytesResumable,
  getDownloadURL,
} from "firebase/storage";
import { collection, addDoc, Timestamp } from "firebase/firestore";
import { v4 as uuidv4 } from "uuid"; // add UUID import
import styles from "./upload.module.css";
import { Plus, X } from "lucide-react";
import toast from "react-hot-toast";

type Photo = {
  id: string;
  file: File;
  preview: string;
  alt: string;
  category: string;
  progress: number;
};

export default function UploadPhotos() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Handle file selection and generate previews
  async function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(e.target.files ?? []).filter((file) =>
      file.type.startsWith("image/")
    );

    if (selectedFiles.length !== (e.target.files?.length ?? 0)) {
      toast.error("Some selected files are not images");
    }

    // Generate previews in batch for ordered loading
    const previews = await Promise.all(
      selectedFiles.map(
        (file) =>
          new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.readAsDataURL(file);
          })
      )
    );

    const newPhotos: Photo[] = selectedFiles.map((file, i) => ({
      id: uuidv4(),
      file,
      preview: previews[i],
      alt: "",
      category: "",
      progress: 0,
    }));

    setPhotos((prev) => [...prev, ...newPhotos]);
  }

  function removePhoto(id: string) {
    setPhotos((prev) => prev.filter((photo) => photo.id !== id));
  }

  function handleAltChange(id: string, value: string) {
    setPhotos((prev) =>
      prev.map((photo) =>
        photo.id === id ? { ...photo, alt: value } : photo
      )
    );
  }

  function handleCategoryChange(id: string, value: string) {
    setPhotos((prev) =>
      prev.map((photo) =>
        photo.id === id ? { ...photo, category: value } : photo
      )
    );
  }

  async function uploadSinglePhoto(photo: Photo) {
    if (!photo.alt || !photo.category) {
      throw new Error("Alt text and category are required");
    }

    const fileRef = storageRef(
      storage,
      `photos/${photo.category}/${uuidv4()}_${photo.file.name}`
    );
    const uploadTask = uploadBytesResumable(fileRef, photo.file);

    return new Promise<string>((resolve, reject) => {
      uploadTask.on(
        "state_changed",
        (snapshot) => {
          const progressPercent = Math.round(
            (snapshot.bytesTransferred / snapshot.totalBytes) * 100
          );
          setPhotos((prev) =>
            prev.map((p) =>
              p.id === photo.id ? { ...p, progress: progressPercent } : p
            )
          );
        },
        (error) => {
          console.error("Upload failed:", error);
          reject(error);
        },
        async () => {
          try {
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
            await addDoc(collection(db, "photos"), {
              src: downloadURL,
              alt: photo.alt,
              category: photo.category,
              createdAt: Timestamp.now(),
            });
            resolve(downloadURL);
          } catch (firestoreError) {
            reject(firestoreError);
          }
        }
      );
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (photos.length === 0) {
      toast.error("Please select at least one image to upload");
      return;
    }

    // Validate all photos have alt + category
    for (const photo of photos) {
      if (!photo.alt || !photo.category) {
        toast.error("Please fill out alt text and select category for all photos");
        return;
      }
    }

    try {
      setUploading(true);

      await Promise.all(photos.map((photo) => uploadSinglePhoto(photo)));

      toast.success("All photos uploaded successfully!");
      setPhotos([]);
    } catch (error: any) {
      toast.error("Failed to upload photos: " + error.message);
      console.error(error);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className={styles.container}>
      <form onSubmit={handleSubmit}>
        <div className={styles.imageGrid}>
          {photos.map((photo) => (
            <div key={photo.id} className={styles.previewContainer}>
              <div className="relative">
                <img
                  src={photo.preview}
                  alt={`Preview for ${photo.file.name}`}
                  className={styles.preview}
                />
                <button
                  className={styles.removeButton}
                  onClick={() => removePhoto(photo.id)}
                  type="button"
                  disabled={uploading}
                >
                  <X className="size-3" />
                </button>

                <input
                  type="text"
                  placeholder="Alt text"
                  value={photo.alt}
                  onChange={(e) => handleAltChange(photo.id, e.target.value)}
                  className={styles.input}
                  disabled={uploading}
                />

                <div className={styles.categoryGroup}>
                  <label htmlFor={`category-${photo.id}`}>Category</label>
                  <select
                    id={`category-${photo.id}`}
                    aria-label="Category select"
                    value={photo.category}
                    onChange={(e) => handleCategoryChange(photo.id, e.target.value)}
                    disabled={uploading}
                  >
                    <option value="">Select a category</option>
                    <option value="animals">Animals</option>
                    <option value="portraits">Portraits</option>
                    <option value="travel">Travel</option>
                    <option value="nature">Nature</option>
                  </select>
                </div>

                {uploading && (
                  <div>Upload progress: {photo.progress ?? 0}%</div>
                )}
              </div>
            </div>
          ))}

          <input
            type="file"
            accept="image/*"
            className="hidden"
            ref={fileInputRef}
            onChange={handleImageChange}
            multiple
            disabled={uploading}
          />

          <button
            type="button"
            className={styles.addButton}
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            <Plus size={20} />
          </button>
        </div>

        <button type="submit" className={styles.submitButton} disabled={uploading}>
          Upload Photos
        </button>
      </form>
    </div>
  );
}

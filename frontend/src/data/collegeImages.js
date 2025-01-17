// Collection of high-quality, generic college campus themed images
export const campusImages = [
  // Library images
  'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&q=80', // Classic university library
  'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&q=80', // Modern library study area

  // Campus buildings/architecture
  'https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?auto=format&fit=crop&q=80', // Classic campus architecture
  'https://images.unsplash.com/photo-1492538368677-f6e0afe31dcc?auto=format&fit=crop&q=80', // Modern campus building

  // Campus life/quads
  'https://images.unsplash.com/photo-1607237138185-eedd9c632b0b?auto=format&fit=crop&q=80', // Campus quad
  'https://images.unsplash.com/photo-1591429939960-b7d5add10b5c?auto=format&fit=crop&q=80', // Student life

  // Lecture halls
  'https://images.unsplash.com/photo-1519452635265-7b1fbfd1e4e0?auto=format&fit=crop&q=80', // Modern lecture hall
  'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&q=80', // Traditional classroom
];

// Function to get a random image from the collection
export const getRandomCampusImage = () => {
  const randomIndex = Math.floor(Math.random() * campusImages.length);
  return campusImages[randomIndex];
}; 
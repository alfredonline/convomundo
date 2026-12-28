// Free photographs under the Unsplash License (commercial use allowed, credit appreciated).
// The "ar" parameter asks Unsplash for a crop of that shape.
const photo = (id: string, ar: string) =>
  `https://images.unsplash.com/photo-${id}?ar=${encodeURIComponent(ar)}&fit=crop&crop=faces`;

export const PHOTOS = {
  cafe: {
    src: photo("1760623681430-9224e69d9683", "3:4"),
    alt: "Two women talking and laughing at a café table",
    by: "Julio Lopez",
    profile: "https://unsplash.com/@juliolopez",
  },
  terrace: {
    src: photo("1527525591638-6fa607ae2f39", "4:3"),
    alt: "A man in conversation at an outdoor café",
    by: "Shane Rounce",
    profile: "https://unsplash.com/@shanerounce",
  },
  friends: {
    src: photo("1582298537624-c6a00f906e51", "5:4"),
    alt: "Four friends chatting over hot drinks",
    by: "Toa Heftiba",
    profile: "https://unsplash.com/@heftiba",
  },
  study: {
    src: photo("1572826950513-003ec3caf259", "4:3"),
    alt: "Three adults talking and smiling around a table",
    by: "@analinerojas",
    profile: "https://unsplash.com/@analinerojas",
  },
};

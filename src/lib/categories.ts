export interface Category {
  slug: string;
  name: string;
}

export const CATEGORIES: Category[] = [
  { slug: "everyday-life", name: "Everyday life" },
  { slug: "travel-and-culture", name: "Travel and culture" },
  { slug: "work-and-education", name: "Work and education" },
  { slug: "science-and-technology", name: "Science and technology" },
  { slug: "entertainment", name: "Entertainment" },
  { slug: "nature-and-society", name: "Nature and society" },
];

export function categoryBySlug(slug: string | undefined) {
  return CATEGORIES.find((category) => category.slug === slug);
}

/** A category hub needs at least this many topics to be worth indexing. */
export const CATEGORY_HUB_MINIMUM = 3;

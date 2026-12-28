// Only categories with topics are ever shown.
export const CATEGORIES = [
  { slug: "daily-life", name: "Daily life", tint: "bg-peach" },
  { slug: "travel-and-culture", name: "Travel and culture", tint: "bg-blue" },
  { slug: "work-and-careers", name: "Work and careers", tint: "bg-yellow" },
  { slug: "technology", name: "Technology and science", tint: "bg-teal" },
  { slug: "food-and-drink", name: "Food and drink", tint: "bg-peach" },
  { slug: "relationships", name: "Relationships and friendship", tint: "bg-peach" },
  { slug: "hobbies-and-interests", name: "Hobbies and interests", tint: "bg-blue" },
  { slug: "society", name: "Society", tint: "bg-yellow" },
  { slug: "education", name: "Education", tint: "bg-yellow" },
  { slug: "environment", name: "The environment", tint: "bg-teal" },
  { slug: "opinions-and-debates", name: "Opinions and debates", tint: "bg-blue" },
];

export const categoryBySlug = (slug: string | undefined) => CATEGORIES.find((category) => category.slug === slug);

/** A category with one topic links straight to it instead of having a page of its own. */
export const CATEGORY_PAGE_MINIMUM = 2;

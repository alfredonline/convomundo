// Every internal link is built here, so that links and canonical URLs cannot drift apart.

export const hubPath = (code: string) => `/${code}`;

export const directoryPath = (code: string) => `/${code}/conversation-topics`;

export const topicPath = (code: string, slug: string) => `/${code}/conversation-topics/${slug}`;

export const categoryPath = (code: string, category: string) => `/${code}/categories/${category}`;

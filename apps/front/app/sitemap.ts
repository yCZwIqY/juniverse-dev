import { getPostsForSitemap } from 'apis/server';

export default async function sitemap() {
  const posts = await getPostsForSitemap();

  return (posts ?? []).map((item) => ({
    url: `${process.env.FRONT_URL}/posts/${item.id}`,
    lastModified: item.updatedAt,
  }));
}

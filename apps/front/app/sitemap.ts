import { getPosts } from 'apis/server';

export default async function sitemap() {
  const posts = await getPosts({ limit: 1000 });

  return (posts?.items ?? []).map((item) => ({
    url: `${process.env.FRONT_URL}/posts/${item.id}`,
    lastModified: item.updatedAt,
  }));
}
// Usage: This file is used to generate the sitemap.xml file for the website

import { MetadataRoute } from "next";
import { sanityClient } from "../../studio/client";

const baseUrl = "https://de.superteam.fun";

async function getBlogPosts() {
  const posts = await sanityClient.fetch(`
    *[_type == "blogPost" && defined(slug.current)] {
      "slug": slug.current,
      _updatedAt
    }
  `);

  return posts.map((post: any) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post._updatedAt),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Only CMS entries have reliable edit timestamps. A build does not mean
  // the content of every static page has changed.
  const pages = [
    {
      url: `${baseUrl}`,
      changeFrequency: "monthly" as const,
      priority: 1,
    },
    {
      url: `${baseUrl}/blog`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/insights`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/buildstation`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/breakpoint`,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/solana-summit-germany`,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/solana-summit-germany/agenda`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/solana-summit-germany/side-events`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/policy`,
      changeFrequency: "yearly" as const,
      priority: 0.2,
    },
  ];

  // Get blog posts from Sanity
  const blogPosts = await getBlogPosts();

  return [...pages, ...blogPosts];
}

import { Button } from "@/components/button";
import { Subheading } from "@/components/text";
import { image } from "./../../../../studio/image";
import { getPost } from "./../../../../studio/queries";
import { ChevronLeftIcon } from "@heroicons/react/16/solid";
import type { Metadata } from "next";
import { PortableText } from "next-sanity";
import { notFound } from "next/navigation";
import * as Headless from "@headlessui/react";
import NextLink, { type LinkProps } from "next/link";
import { forwardRef } from "react";
import Newsletter from "@/sections/home/newsletter-section";
import { Container } from "@/components/container";
import {
  SITE_SOCIAL_IMAGE,
  SITE_SOCIAL_IMAGE_ALT,
  SITE_SOCIAL_IMAGE_HEIGHT,
  SITE_SOCIAL_IMAGE_WIDTH,
} from "@/lib/social-metadata";

type BlogPostParams = Promise<{ slug: string }>;

export async function generateMetadata({
  params,
}: {
  params: BlogPostParams;
}): Promise<Metadata> {
  const { slug } = await params;
  let post = await getPost(slug);
  const baseUrl = "https://de.superteam.fun";

  const description = post
    ? (post.blurb ||
        post.excerpt ||
        `Read ${post.title} from Superteam Germany.`)
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 200)
    : undefined;

  return post
    ? {
        title: post.title,
        description,
        alternates: { canonical: `/blog/${slug}` },
        openGraph: {
          title: post.title,
          description,
          type: "article",
          publishedTime: post.publishedAt || undefined,
          modifiedTime: post._updatedAt,
          authors: [post.author?.name],
          url: `${baseUrl}/blog/${slug}`,
          siteName: "Superteam Germany",
          locale: "en_DE",
          images: [
            {
              url: SITE_SOCIAL_IMAGE,
              secureUrl: SITE_SOCIAL_IMAGE,
              alt: SITE_SOCIAL_IMAGE_ALT,
              width: SITE_SOCIAL_IMAGE_WIDTH,
              height: SITE_SOCIAL_IMAGE_HEIGHT,
              type: "image/jpeg",
            },
          ],
        },
        twitter: {
          card: "summary_large_image",
          title: post.title,
          description,
          images: [{ url: SITE_SOCIAL_IMAGE, alt: SITE_SOCIAL_IMAGE_ALT }],
          site: "@SuperteamDE",
          creator: "@SuperteamDE",
        },
      }
    : {};
}

export default async function BlogPost({
  params,
}: {
  params: BlogPostParams;
}) {
  const { slug } = await params;
  let post = (await getPost(slug)) || notFound();

  return (
    <main className="overflow-hidden">
      <Container className="border-b border-gray-200">
        {post._updatedAt && (
          <Subheading as="div" className="mt-16">
            Updated{" "}
            <time dateTime={post._updatedAt}>
              {new Date(post._updatedAt).toLocaleDateString("en-GB", {
                dateStyle: "long",
                timeZone: "Europe/Berlin",
              })}
            </time>
          </Subheading>
        )}
        <h1 className="mt-12 lg:mt-24 text-4xl lg:text-6xl">{post.title}</h1>
        <div className="mt-4 lg:mt-16 grid grid-cols-1 gap-8 pb-24 lg:grid-cols-[15rem_1fr] xl:grid-cols-[15rem_1fr_15rem]">
          <div className="flex flex-wrap mb-8 items-center gap-8 max-lg:justify-between lg:flex-col lg:items-start">
            {post.author && (
              <div className="flex items-center gap-3">
                <p className="text-sm/5">Author:</p>
                <div className="text-sm/5">{post.author.name}</div>
              </div>
            )}
            {Array.isArray(post.categories) && (
              <div className="flex flex-wrap gap-2">
                {post.categories.map((category: any) => (
                  <Link
                    key={category.slug}
                    href={`/blog?category=${category.slug}`}
                    className="rounded-full border border-dotted border-gray-300 px-2 text-sm/6 font-medium"
                  >
                    {category.title}
                  </Link>
                ))}
              </div>
            )}
          </div>
          <div className="">
            <div className="max-w-2xl xl:mx-auto">
              {post.mainImage && (
                <img
                  alt={post.mainImage.alt || ""}
                  src={image(post.mainImage).size(2016, 1344).url()}
                  className="mb-10 aspect-[3/2] w-full rounded-2xl object-cover shadow-xl"
                />
              )}
              {post.body && (
                <PortableText
                  value={post.body}
                  components={{
                    block: {
                      normal: ({ children }) => (
                        <p className="my-10 first:mt-0 last:mb-0">{children}</p>
                      ),
                      h2: ({ children }) => (
                        <h2 className="mb-10 mt-16 text-4xl first:mt-0 last:mb-0">
                          {children}
                        </h2>
                      ),
                      h3: ({ children }) => (
                        <h3 className="mb-10 mt-12 text-2xl font-medium first:mt-0 last:mb-0">
                          {children}
                        </h3>
                      ),
                      blockquote: ({ children }) => (
                        <blockquote className="my-10 border-l-2 border-l-gray-300 pl-6 first:mt-0 last:mb-0">
                          {children}
                        </blockquote>
                      ),
                    },
                    types: {
                      image: ({ value }) => (
                        <img
                          alt={value.alt || ""}
                          src={image(value).width(2000).url()}
                          className="w-full rounded-2xl"
                        />
                      ),
                      separator: ({ value }) => {
                        switch (value.style) {
                          case "line":
                            return (
                              <hr className="my-8 border-t border-gray-200" />
                            );
                          case "space":
                            return <div className="my-8" />;
                          default:
                            return null;
                        }
                      },
                    },
                    list: {
                      bullet: ({ children }) => (
                        <ul className="list-disc pl-4 ">{children}</ul>
                      ),
                      number: ({ children }) => (
                        <ol className="list-decimal pl-4 ">{children}</ol>
                      ),
                    },
                    listItem: {
                      bullet: ({ children }) => {
                        return (
                          <li className="my-2 pl-2 has-[br]:mb-8">
                            {children}
                          </li>
                        );
                      },
                      number: ({ children }) => {
                        return (
                          <li className="my-2 pl-2 has-[br]:mb-8">
                            {children}
                          </li>
                        );
                      },
                    },
                    marks: {
                      strong: ({ children }) => (
                        <strong className="font-semibold">{children}</strong>
                      ),
                      code: ({ children }) => (
                        <>
                          <span aria-hidden>`</span>
                          <code className="text-[15px]/8 font-semibold">
                            {children}
                          </code>
                          <span aria-hidden>`</span>
                        </>
                      ),
                      link: ({ value, children }) => {
                        return (
                          <Link
                            href={value.href}
                            className="underline underline-offset-4 data-[hover]:decoration-gray-600"
                          >
                            {children}
                          </Link>
                        );
                      },
                    },
                  }}
                />
              )}
              <div className="mt-20">
                <Link href="/blog">
                  <div className="flex items-center gap-2 border border-gray-300 rounded-full w-fit px-4 py-2">
                    <ChevronLeftIcon className="w-9" />
                    <div className="text-lg font-medium pr-2 items-center">
                      Back to blog
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </Container>
      {/* <Newsletter /> */}
    </main>
  );
}

const Link = forwardRef(function Link(
  props: LinkProps & React.ComponentPropsWithoutRef<"a">,
  ref: React.ForwardedRef<HTMLAnchorElement>
) {
  return (
    <Headless.DataInteractive>
      <NextLink ref={ref} {...props} />
    </Headless.DataInteractive>
  );
});

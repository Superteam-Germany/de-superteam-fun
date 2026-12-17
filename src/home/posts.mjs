import React, { useEffect, useRef, useState } from "react";
import { EmbeddedTweet, TweetNotFound, TweetSkeleton } from "react-tweet";

const e = React.createElement;
const lovePosts = [
  "https://x.com/merdussss/status/2067189440359883087",
  "https://x.com/merdussss/status/2066459946762244535",
  "https://x.com/pattiruss_/status/2066547905998033362",
  "https://x.com/sammrvt/status/2067221240008380868",
  "https://x.com/TED3166/status/2095888663926243652",
  "https://x.com/zCase_/status/2067157158752371076",
  "https://x.com/MrTimister/status/2066089389340401851",
  "https://x.com/MrTimister/status/2067238302067933553",
  "https://x.com/lostsol/status/2070826688217321829",
  "https://x.com/TheWeb3Jessica_/status/2070978343281815886",
  "https://x.com/mangusxbt/status/2093636830516166888",
  "https://x.com/__Official__1/status/2067839732348866576",
  "https://x.com/SuperteamDE/status/2068656185301971101",
  "https://x.com/SuperteamDE/status/2075475164863803829",
  "https://x.com/SuperteamDE/status/2069676951078629416",
  "https://x.com/SuperteamDE/status/2083810037798183134",
  "https://x.com/SuperteamDE/status/2077649467969528191",
  "https://x.com/SuperteamDE/status/2065886789735186927",
];
const LOVE_BATCH_SIZE = 6;
const LOVE_COLUMN_SIZE = 2;
const LOVE_BATCH_COUNT = Math.ceil(lovePosts.length / LOVE_BATCH_SIZE);
const LOVE_BATCH_ORDER = [0, 12, 2, 6, 8, 13, 1, 14, 3, 7, 9, 15, 4, 16, 5, 10, 11, 17];
const getLoveBatch = (batchIndex) => {
  const start = (batchIndex % LOVE_BATCH_COUNT) * LOVE_BATCH_SIZE;
  return LOVE_BATCH_ORDER.slice(start, start + LOVE_BATCH_SIZE).map((index) => lovePosts[index]);
};
// Wall of Love motion storyboard:
//      0 ms  Local skeleton cards render while post data loads.
//    600 ms  After data settles, desktop starts three streams and mobile starts one.
const LOVE_TIMING = { startAfterLoadMs: 600 };
const postId = (url) => url.split("/status/")[1];
const TweetAvatar = ({ src, ...props }) => {
  const highResSrc = src.replace(/_normal(?=\.[a-z]+(?:\?|$))/i, "_200x200");
  return e("img", {
    ...props,
    src: highResSrc,
    srcSet: `${src} 1x, ${highResSrc} 2x`,
    loading: "lazy",
    decoding: "async",
  });
};
const tweetComponents = { AvatarImg: TweetAvatar };

function TweetCard({ url, tweet, error }) {
  if (error)
    return e(
      "a",
      { href: url, target: "_blank", rel: "noreferrer", "aria-label": "Open unavailable post on X" },
      e(TweetNotFound),
    );
  if (!tweet) return e(TweetSkeleton);
  return e(EmbeddedTweet, { tweet, components: tweetComponents });
}
export default function Posts() {
  const sectionRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [tweets, setTweets] = useState({});
  const [errors, setErrors] = useState({});
  const [shouldLoad, setShouldLoad] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [mobileLoveBatch, setMobileLoveBatch] = useState(0);
  const [desktopLoveBatches, setDesktopLoveBatches] = useState([0, 0, 0]);
  const mobileLovePosts = getLoveBatch(mobileLoveBatch);
  const loveColumns = desktopLoveBatches.map((batchIndex, columnIndex) => {
    const batch = getLoveBatch(batchIndex);
    const start = columnIndex * LOVE_COLUMN_SIZE;
    return batch.slice(start, start + LOVE_COLUMN_SIZE);
  });
  const activeLovePosts = isMobile ? mobileLovePosts : loveColumns.flat();
  const nextLovePosts = isMobile
    ? getLoveBatch(mobileLoveBatch + 1)
    : desktopLoveBatches.flatMap((batchIndex, columnIndex) => {
        const batch = getLoveBatch(batchIndex + 1);
        const start = columnIndex * LOVE_COLUMN_SIZE;
        return batch.slice(start, start + LOVE_COLUMN_SIZE);
      });
  const postsToLoad = [...new Set(activeLovePosts)];
  const postsToPrefetch = [...new Set(nextLovePosts)];
  const desktopLoveBatchKey = desktopLoveBatches.join(",");
  const advanceLoveColumn = (columnIndex) =>
    setDesktopLoveBatches((current) =>
      current.map((batchIndex, index) =>
        index === columnIndex ? (batchIndex + 1) % LOVE_BATCH_COUNT : batchIndex,
      ),
    );
  useEffect(() => {
    const query = window.matchMedia("(max-width:620px)");
    const update = (event) => setIsMobile(event.matches);
    update(query);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      setShouldLoad(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setShouldLoad(true);
        observer.disconnect();
      },
      { rootMargin: "500px 0px" },
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!shouldLoad) return;
    const controller = new AbortController();
    let startTimer;
    let preloadTimer;
    const loadPost = async (url) => {
      const id = postId(url);
      if (tweets[id] || errors[id]) return;
      try {
        const response = await fetch(`https://react-tweet.vercel.app/api/tweet/${id}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`Post request failed with ${response.status}`);
        const payload = await response.json();
        if (!payload.data) throw new Error("Post data missing");
        setTweets((current) => ({ ...current, [id]: payload.data }));
      } catch (error) {
        if (error.name !== "AbortError") setErrors((current) => ({ ...current, [id]: true }));
      }
    };
    Promise.all(postsToLoad.map(loadPost)).then(() => {
      startTimer = window.setTimeout(() => setReady(true), LOVE_TIMING.startAfterLoadMs);
      preloadTimer = window.setTimeout(() => {
        Promise.all(postsToPrefetch.map(loadPost));
      }, LOVE_TIMING.startAfterLoadMs * 2);
    });
    return () => {
      controller.abort();
      if (startTimer) window.clearTimeout(startTimer);
      if (preloadTimer) window.clearTimeout(preloadTimer);
    };
  }, [shouldLoad, isMobile, mobileLoveBatch, desktopLoveBatchKey]);
  const renderCycle = (posts, columnIndex, isClone) =>
    e(
      "div",
      {
        className: "love-cycle",
        key: isClone ? "clone" : "original",
        "aria-hidden": isClone ? "true" : undefined,
        inert: isClone ? "" : undefined,
      },
      ...posts.map((url) => {
        const id = postId(url);
        return e(
          "div",
          { className: "love-post", key: `${url}-${isClone ? "clone" : "original"}` },
          e(TweetCard, { url, tweet: tweets[id], error: errors[id] }),
        );
      }),
    );
  const renderColumn = (posts, columnIndex, key) =>
    e(
      "div",
      { className: `love-column${ready ? " is-ready" : ""}`, key },
      e(
        "div",
        { className: "love-viewport" },
        e(
          "div",
          {
            className: "love-column-track",
            onAnimationIteration: (event) => {
              if (event.target !== event.currentTarget) return;
              if (isMobile) setMobileLoveBatch((current) => (current + 1) % LOVE_BATCH_COUNT);
              else advanceLoveColumn(columnIndex);
            },
          },
          renderCycle(posts, columnIndex, false),
          renderCycle(posts, columnIndex, true),
        ),
      ),
    );
  return e(
    "div",
    { ref: sectionRef },
    isMobile
      ? e(
          "div",
          { className: "love-mobile", "aria-label": "Community posts from X" },
          renderColumn(mobileLovePosts, 0, "mobile"),
        )
      : e(
          "div",
          { className: "love-columns", "aria-label": "Community posts from X" },
          ...loveColumns.map((posts, columnIndex) => renderColumn(posts, columnIndex, columnIndex)),
        ),
  );
}

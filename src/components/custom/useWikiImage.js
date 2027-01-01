import { useEffect, useState } from "react";

const FALLBACK = "/road-trip-vacation.jpg";
const NOT_A_PHOTO = /\.svg|map|flag|locat|coat_of|seal|logo|emblem|collage|montage|portrait/i;
const cache = new Map();

function search(query) {
  if (!cache.has(query)) {
    const params = new URLSearchParams({
      action: "query", format: "json", origin: "*",
      generator: "search", gsrsearch: query, gsrlimit: "10",
      prop: "pageimages|coordinates", piprop: "thumbnail|name",
      pithumbsize: "960", pilimit: "10", colimit: "max",
    });
    const request = fetch(`https://en.wikipedia.org/w/api.php?${params}`)
      .then((r) => r.json())
      .then((d) =>
        Object.values(d.query?.pages || {})
          .sort((a, b) => a.index - b.index)
          .find((p) => p.coordinates && p.thumbnail && !NOT_A_PHOTO.test(p.pageimage))
          ?.thumbnail.source
      )
      .catch(() => { cache.delete(query); });
    cache.set(query, request);
  }
  return cache.get(query);
}

export default function useWikiImage(...queries) {
  const [url, setUrl] = useState(FALLBACK);
  const key = queries.filter(Boolean).join("|");

  useEffect(() => {
    let active = true;
    setUrl(FALLBACK);
    if (!key) return;
    Promise.all(key.split("|").map(search)).then((results) => {
      const src = results.find(Boolean);
      if (active && src) setUrl(src);
    });
    return () => { active = false; };
  }, [key]);

  return url;
}

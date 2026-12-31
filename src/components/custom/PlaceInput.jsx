import { useEffect, useState } from "react";

export default function PlaceInput({ onSelect }) {
  const [text, setText] = useState("");
  const [list, setList] = useState([]);
  const [picked, setPicked] = useState(false);

  useEffect(() => {
    if (picked || text.length < 3) return setList([]);
    const c = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://api.geoapify.com/v1/geocode/autocomplete?text=${encodeURIComponent(text)}&format=json&apiKey=${import.meta.env.VITE_GEOAPIFY_KEY}`,
          { signal: c.signal }
        );
        const data = await res.json();
        setList(data.results || []);
      } catch (e) {
        if (e.name !== "AbortError") console.error(e);
      }
    }, 400);
    return () => { clearTimeout(t); c.abort(); };
  }, [text, picked]);

  return (
    <div>
      <input
        className="w-full border rounded-md p-2"
        placeholder="Enter destination"
        value={text}
        onChange={(e) => { setText(e.target.value); setPicked(false); }}
      />
      <ul>
        {list.map((p) => (
          <li
            key={p.place_id}
            className="p-2 cursor-pointer hover:underline"
            onClick={() => {
              setText(p.formatted);
              setPicked(true);
              onSelect({ label: p.formatted, value: p });
            }}
          >
            {p.formatted}
          </li>
        ))}
      </ul>
      <small>Powered by Geoapify</small>
    </div>
  );
}
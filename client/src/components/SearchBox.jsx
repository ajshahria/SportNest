import { Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/**
 * Reports what was typed once the typing pauses. `isTyped` says whether the
 * current value came from this box. If not (filters were cleared, or a link was
 * followed), the box shows the new value.
 */
export function SearchBox({ value, isTyped, onSearch }) {
  const [text, setText] = useState(value);
  const [shownValue, setShownValue] = useState(value);
  const timer = useRef(null);

  if (value !== shownValue) {
    setShownValue(value);
    if (!isTyped) setText(value);
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  function handleChange(event) {
    const next = event.target.value;
    setText(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onSearch(next.trim()), 300);
  }

  return (
    <div role="search" className="relative max-w-xl">
      <Search
        size={20}
        className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
        aria-hidden="true"
      />
      <input
        type="search"
        aria-label="Search facilities by name"
        placeholder="Search by facility name"
        value={text}
        onChange={handleChange}
        className="input min-h-12 pl-11"
      />
    </div>
  );
}

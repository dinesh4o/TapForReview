import { useEffect, useRef, useState } from "react";
import { Search as SearchIcon, X } from "lucide-react";

/**
 * Clean, single-pill expandable Search toggle without mouse-lean wobble
 * or clipped container jitter when opening and unclicking.
 */
export function Seek({
  placeholder = "Search stands...",
  onQueryChange,
  onSubmitQuery,
}: {
  placeholder?: string;
  onQueryChange?: (q: string) => void;
  onSubmitQuery?: (q: string) => void;
} = {}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest(".seek-results-pop")) return;
      if (wrapRef.current && !wrapRef.current.contains(target)) {
        setValue("");
        onQueryChange?.("");
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onOutside);
    return () => document.removeEventListener("pointerdown", onOutside);
  }, [open, onQueryChange]);

  const closeSearch = () => {
    setValue("");
    onQueryChange?.("");
    setOpen(false);
    inputRef.current?.blur();
  };

  const toggleOpen = () => {
    if (open) {
      closeSearch();
    } else {
      setOpen(true);
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  };

  return (
    <div ref={wrapRef} className="sek" data-open={open ? "true" : "false"}>
      <div className="sek-skin">
        <button
          type="button"
          className="sek-lens-btn"
          aria-label={open ? "Close search" : "Open search"}
          aria-expanded={open}
          onClick={toggleOpen}
        >
          <SearchIcon size={17} strokeWidth={1.7} />
        </button>

        <input
          ref={inputRef}
          className="sek-field"
          type="text"
          value={value}
          placeholder={placeholder}
          aria-label="Search stands"
          tabIndex={open ? 0 : -1}
          onChange={(e) => {
            const v = e.target.value;
            setValue(v);
            onQueryChange?.(v);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && value.trim()) {
              onSubmitQuery?.(value.trim());
            } else if (e.key === "Escape") {
              e.preventDefault();
              closeSearch();
            }
          }}
        />

        {open && value.length > 0 && (
          <button
            type="button"
            className="sek-clear-btn"
            aria-label="Clear search"
            onClick={closeSearch}
          >
            <X size={14} strokeWidth={1.8} />
          </button>
        )}
      </div>
    </div>
  );
}

export const Search = Seek;

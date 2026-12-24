import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import { FiSearch, FiMic, FiCamera } from "react-icons/fi";

import SearchSuggestions from "../Search/SearchSuggestions";

const SearchBar = ({ query, setQuery, filteredProducts }) => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const handleSearch = () => {
    if (!query.trim()) return;

    navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  const handleVoiceSearch = () => window.dispatchEvent(new Event("easy-voice-search"));

  const handleImageSearch = () => {
    fileInputRef.current?.click();
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    console.log(file);

    // Future:
    // Upload image and perform AI image search.
  };

  return (
    <div className="flex justify-start">
      <div className="relative w-full max-w-[650px]">
        <div className="flex h-11 md:h-14 items-center overflow-hidden rounded-full border border-slate-200 bg-white px-3 shadow-sm transition-all focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-100">
          <button onClick={handleSearch} className="mr-3 text-slate-500 hover:text-blue-600">
            <FiSearch size={22} />
          </button>

          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSearch();
              }
            }}
            aria-label="Search the shop" placeholder="Search shop"
            className="min-w-0 flex-1 bg-transparent text-slate-700 outline-none placeholder:text-slate-400"
          />

          <div className="mx-3 h-6 w-px bg-slate-300" />

          <button
            onClick={handleVoiceSearch}
            className="p-2 text-slate-500 transition hover:text-blue-600"
            title="Voice Search"
          >
            <FiMic size={20} />
          </button>

          <button
            onClick={handleImageSearch}
            className="ml-1 p-2 text-slate-500 transition hover:text-blue-600"
            title="Search by Image"
          >
            <FiCamera size={20} />
          </button>

          <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handleImageUpload} />
        </div>

        <SearchSuggestions query={query} results={filteredProducts} />
      </div>
    </div>
  );
};

export default SearchBar;

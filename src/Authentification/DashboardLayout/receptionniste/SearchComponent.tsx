// src/Components/Search/Search.tsx
import { Search } from "lucide-react";

const SearchComponent = () => {
  return (
    <div className="flex items-center space-x-2 border-3 border-purple-800 bg-gray-100  rounded-lg px-4 py-2">
      <Search className="w-5 h-5 text-purple-800" />
      <input
        type="text"
        placeholder="Rechercher..."
        className="
          border-none outline-none bg-transparent text-sm 
          w-[120px] sm:w-[200px] md:w-[400px] lg:w-[800px]
        "
      />
    </div>
  );
};

export default SearchComponent;

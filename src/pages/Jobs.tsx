import { useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/utils/api";

import { useDebounce } from "@/hooks/useDebounce";
import Navbar from "@/components/Navbar";
import JobCard from "@/components/JobCard";
import FilterSidebar from "@/components/FilterSidebar";
import SearchSuggestions from "@/components/SearchSuggestions";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, SlidersHorizontal, X, Loader2, ChevronLeft, ChevronRight } from "lucide-react";

// Page component for browsing and searching jobs
const Jobs = () => {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [sortBy, setSortBy] = useState("-createdAt");
  const [showFilters, setShowFilters] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Debounce search input for server-side search
  const debouncedSearch = useDebounce(searchInput, 300);

  // Build query parameters for server-side pagination and search
  const queryParams = {
    page,
    limit: 10,
    search: debouncedSearch,
    sort: sortBy
  };

  const { data: response = { data: [], pagination: { page: 1, totalPages: 1, total: 0 } }, isLoading } = useQuery({
    queryKey: ['jobs', queryParams],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append('page', String(queryParams.page));
      params.append('limit', String(queryParams.limit));
      if (queryParams.search) params.append('search', queryParams.search);
      params.append('sort', queryParams.sort);

      const { data } = await api.get(`/jobs?${params.toString()}`);
      
      // Map _id to id for compatibility with existing UI components
      return {
        ...data,
        data: data.data.map((job: any) => ({
          ...job,
          id: job._id || job.id
        }))
      };
    },
    // Stale time helps reduce unnecessary refetches
    staleTime: 1000 * 30, // 30 seconds
  });

  const jobs = response.data || [];
  const pagination = response.pagination || { page: 1, totalPages: 1, total: 0 };

  // Handle changes to the search input
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchInput(value);
    setShowSuggestions(value.length > 0);
    setPage(1); // Reset to first page on new search
  };

  // Handle selection of a search suggestion
  const handleSuggestionClick = (suggestion: string) => {
    setSearchInput(suggestion);
    setShowSuggestions(false);
    setPage(1); // Reset to first page
  };

  // Show suggestions when search input is focused
  const handleSearchFocus = () => {
    setShowSuggestions(searchInput.length > 0);
  };

  // Hide suggestions when search input is blurred
  const handleSearchBlur = () => {
    // Delay hiding suggestions to allow click events to register
    setTimeout(() => setShowSuggestions(false), 200);
  };

  // Handle changes to the sort selection
  const handleSortChange = (value: string) => {
    setSortBy(value);
    setPage(1); // Reset to first page on sort change
  };

  // Handle clear search
  const handleClearSearch = () => {
    setSearchInput("");
    setPage(1);
  };

  // Handle pagination
  const handleNextPage = () => {
    if (page < pagination.totalPages) {
      setPage(page + 1);
    }
  };

  const handlePreviousPage = () => {
    if (page > 1) {
      setPage(page - 1);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        {/* Search and filter controls */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search input with suggestions */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input 
                placeholder="Search jobs, companies, or skills..." 
                className="pl-10"
                value={searchInput}
                onChange={handleSearchChange}
                onFocus={handleSearchFocus}
                onBlur={handleSearchBlur}
              />
              {/* Clear search button */}
              {searchInput && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground hover:text-foreground"
                  onClick={handleClearSearch}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
              {/* Search suggestions dropdown */}
              {showSuggestions && (
                <SearchSuggestions 
                  searchQuery={searchInput} 
                  onSuggestionClick={handleSuggestionClick} 
                />
              )}
            </div>
            
            {/* Sort and filter buttons */}
            <div className="flex gap-2">
              {/* Sort selection dropdown */}
              <Select value={sortBy} onValueChange={handleSortChange}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="-createdAt">Most Recent</SelectItem>
                  <SelectItem value="title">Title A-Z</SelectItem>
                  <SelectItem value="-title">Title Z-A</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Job listings area */}
        <div className="w-full">
          {/* Results header */}
          <div className="mb-6 flex justify-between items-center">
            <h1 className="text-2xl font-bold text-foreground">All Jobs</h1>
            <p className="text-muted-foreground">
              Showing {jobs.length} of {pagination.total} results
            </p>
          </div>
          
          {/* Loading state */}
          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : jobs.length > 0 ? (
            // Show job cards when results are found
            <>
              <div className="space-y-4 mb-8">
                {jobs.map((job) => (
                  <JobCard key={job.id} {...job} />
                ))}
              </div>
              
              {/* Pagination controls */}
              {pagination.totalPages > 1 && (
                <div className="flex justify-center items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePreviousPage}
                    disabled={page === 1 || isLoading}
                  >
                    <ChevronLeft className="h-4 w-4 mr-2" />
                    Previous
                  </Button>

                  {/* Page numbers */}
                  <div className="flex items-center gap-1">
                    {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
                      .filter(pageNum => {
                        // Show current page, adjacent pages, and first/last page
                        return (
                          pageNum === 1 ||
                          pageNum === pagination.totalPages ||
                          Math.abs(pageNum - page) <= 1
                        );
                      })
                      .map((pageNum, idx, arr) => (
                        <div key={pageNum}>
                          {idx > 0 && arr[idx - 1] !== pageNum - 1 && (
                            <span className="px-2 text-muted-foreground">...</span>
                          )}
                          <Button
                            variant={pageNum === page ? "default" : "outline"}
                            size="sm"
                            onClick={() => setPage(pageNum)}
                            disabled={isLoading}
                          >
                            {pageNum}
                          </Button>
                        </div>
                      ))}
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleNextPage}
                    disabled={page === pagination.totalPages || isLoading}
                  >
                    Next
                    <ChevronRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              )}
            </>
          ) : (
            // Show no results message when no jobs match the search
            <div className="text-center py-12">
              <div className="mx-auto h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <Search className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">No jobs found</h3>
              <p className="text-muted-foreground mb-4">
                Try adjusting your search criteria
              </p>
              <Button onClick={handleClearSearch} variant="outline">
                Clear search
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Jobs;
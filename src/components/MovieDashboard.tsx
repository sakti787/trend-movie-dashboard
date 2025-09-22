'use client';

import { useState, useMemo } from 'react';
import Filters from '@/components/Filters';
import ScatterPlotBudgetRevenue from '@/components/charts/ScatterPlotBudgetRevenue';
import BarChartTopGenres from '@/components/charts/BarChartTopGenres';

// Define the Movie interface
interface Movie {
  id: number;
  title_x: string;
  genres: string[];
  release_date: string;
  budget: number;
  revenue: number;
  vote_average: number;
  popularity: number;
  cast: string[];
}

interface MovieDashboardProps {
  movies: Movie[];
}

export default function MovieDashboard({ movies }: MovieDashboardProps) {
  // State for filters
  const [yearRange, setYearRange] = useState<[number, number]>([1970, 2025]);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);

  // Memoized filtered movies
  const filteredMovies = useMemo(() => {
    return movies.filter(movie => {
      // Filter by year range
      const movieYear = new Date(movie.release_date).getFullYear();
      const isWithinYearRange = movieYear >= yearRange[0] && movieYear <= yearRange[1];
      
      // Filter by selected genres
      const isGenreMatch = selectedGenres.length === 0 || 
        selectedGenres.some(genre => movie.genres.includes(genre));
      
      return isWithinYearRange && isGenreMatch;
    });
  }, [movies, yearRange, selectedGenres]);

  return (
    <div className="space-y-8">
      <Filters 
        movies={movies} 
        yearRange={yearRange} 
        setYearRange={setYearRange}
        selectedGenres={selectedGenres}
        setSelectedGenres={setSelectedGenres}
      />
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-slate-800 p-6 rounded-xl shadow-lg">
          <ScatterPlotBudgetRevenue movies={filteredMovies} />
        </div>
        
        <div className="bg-slate-800 p-6 rounded-xl shadow-lg">
          <BarChartTopGenres movies={filteredMovies} />
        </div>
      </div>
    </div>
  );
}
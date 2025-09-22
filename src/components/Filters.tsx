'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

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

interface FiltersProps {
  movies: Movie[];
  yearRange: [number, number];
  setYearRange: (range: [number, number]) => void;
  selectedGenres: string[];
  setSelectedGenres: (genres: string[]) => void;
}

export default function Filters({ 
  movies, 
  yearRange, 
  setYearRange,
  selectedGenres,
  setSelectedGenres
}: FiltersProps) {
  // Extract unique years from movies
  const allYears = movies.map(movie => new Date(movie.release_date).getFullYear());
  const minYear = Math.min(...allYears);
  const maxYear = Math.max(...allYears);
  
  // Refs for slider elements
  const sliderRef = useRef<HTMLDivElement>(null);
  const minThumbRef = useRef<HTMLDivElement>(null);
  const maxThumbRef = useRef<HTMLDivElement>(null);
  
  // State for dragging
  const [dragState, setDragState] = useState<{
    isDragging: boolean;
    dragType: 'min' | 'max' | null;
  }>({ isDragging: false, dragType: null });
  
  // Extract unique genres from movies
  const allGenres = Array.from(
    new Set(movies.flatMap(movie => movie.genres))
  ).sort();

  // Handle genre selection
  const toggleGenre = (genre: string) => {
    if (selectedGenres.includes(genre)) {
      setSelectedGenres(selectedGenres.filter(g => g !== genre));
    } else {
      setSelectedGenres([...selectedGenres, genre]);
    }
  };

  // Handle select all/deselect all genres
  const toggleAllGenres = () => {
    if (selectedGenres.length === allGenres.length) {
      setSelectedGenres([]);
    } else {
      setSelectedGenres([...allGenres]);
    }
  };
  
  // Handle mouse down on thumbs
  const handleMinThumbMouseDown = () => {
    setDragState({ isDragging: true, dragType: 'min' });
  };
  
  const handleMaxThumbMouseDown = () => {
    setDragState({ isDragging: true, dragType: 'max' });
  };
  
  // Handle mouse move for dragging
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!dragState.isDragging || !dragState.dragType || !sliderRef.current) return;
    
    const sliderRect = sliderRef.current.getBoundingClientRect();
    const position = (e.clientX - sliderRect.left) / sliderRect.width;
    const clampedPosition = Math.min(Math.max(position, 0), 1);
    
    const range = maxYear - minYear;
    const value = Math.round(minYear + clampedPosition * range);
    
    if (dragState.dragType === 'min') {
      // Ensure min doesn't exceed max
      const newMin = Math.min(value, yearRange[1]);
      setYearRange([newMin, yearRange[1]]);
    } else {
      // Ensure max doesn't go below min
      const newMax = Math.max(value, yearRange[0]);
      setYearRange([yearRange[0], newMax]);
    }
  }, [dragState, maxYear, minYear, setYearRange, yearRange]);
  
  // Handle mouse up
  const handleMouseUp = useCallback(() => {
    setDragState({ isDragging: false, dragType: null });
  }, []);
  
  // Add event listeners for dragging
  useEffect(() => {
    if (dragState.isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragState, handleMouseMove, handleMouseUp]);
  
  // Calculate thumb positions
  const minThumbPosition = ((yearRange[0] - minYear) / (maxYear - minYear)) * 100;
  const maxThumbPosition = ((yearRange[1] - minYear) / (maxYear - minYear)) * 100;

  return (
    <div className="bg-slate-800 p-6 rounded-xl shadow-lg">
      <h2 className="text-2xl font-bold text-white mb-6">Filters</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Year Range Filter */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-slate-200">Release Year Range</h3>
          <div className="px-2">
            <div className="flex justify-between mb-2">
              <span className="text-sm text-slate-400">{minYear}</span>
              <span className="text-sm font-medium text-sky-400">
                {yearRange[0]} - {yearRange[1]}
              </span>
              <span className="text-sm text-slate-400">{maxYear}</span>
            </div>
            <div 
              ref={sliderRef}
              className="relative h-2 bg-slate-700 rounded-lg cursor-pointer"
            >
              {/* Selected range highlight */}
              <div 
                className="absolute h-full bg-sky-500 rounded-lg"
                style={{
                  left: `${minThumbPosition}%`,
                  width: `${maxThumbPosition - minThumbPosition}%`
                }}
              ></div>
              
              {/* Min thumb */}
              <div
                ref={minThumbRef}
                className="absolute w-4 h-4 bg-sky-500 rounded-full top-1/2 transform -translate-x-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing"
                style={{ left: `${minThumbPosition}%` }}
                onMouseDown={handleMinThumbMouseDown}
              ></div>
              
              {/* Max thumb */}
              <div
                ref={maxThumbRef}
                className="absolute w-4 h-4 bg-sky-500 rounded-full top-1/2 transform -translate-x-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing"
                style={{ left: `${maxThumbPosition}%` }}
                onMouseDown={handleMaxThumbMouseDown}
              ></div>
            </div>
          </div>
        </div>
        
        {/* Genre Filter */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-slate-200">Genres</h3>
            <button 
              onClick={toggleAllGenres}
              className="text-sm text-sky-400 hover:text-sky-300 transition-colors"
            >
              {selectedGenres.length === allGenres.length ? 'Deselect All' : 'Select All'}
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-60 overflow-y-auto p-2 pr-4">
            {allGenres.map(genre => (
              <div key={genre} className="flex items-center">
                <input
                  type="checkbox"
                  id={`genre-${genre}`}
                  checked={selectedGenres.includes(genre)}
                  onChange={() => toggleGenre(genre)}
                  className="h-4 w-4 rounded bg-slate-700 border-slate-600 text-sky-500 focus:ring-sky-500 focus:ring-offset-slate-800"
                />
                <label htmlFor={`genre-${genre}`} className="ml-2 text-sm text-slate-300">
                  {genre}
                </label>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
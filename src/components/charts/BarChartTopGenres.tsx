'use client';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions,
  ChartData
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

// Register the required components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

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

interface BarChartTopGenresProps {
  movies: Movie[];
}

export default function BarChartTopGenres({ movies }: BarChartTopGenresProps) {
  // Calculate profit for each genre
  const genreProfits: { [key: string]: { profit: number; count: number } } = {};
  
  movies.forEach(movie => {
    const profit = movie.revenue - movie.budget;
    movie.genres.forEach(genre => {
      if (!genreProfits[genre]) {
        genreProfits[genre] = { profit: 0, count: 0 };
      }
      genreProfits[genre].profit += profit;
      genreProfits[genre].count += 1;
    });
  });
  
  // Convert to array and sort by profit
  const sortedGenres = Object.entries(genreProfits)
    .sort(([,a], [,b]) => b.profit - a.profit)
    .slice(0, 10);
  
  // Calculate KPIs
  const mostProfitableGenre = sortedGenres.length > 0 ? sortedGenres[0][0] : 'N/A';
  const totalProfit = sortedGenres.reduce((sum, [, { profit }]) => sum + profit, 0);
  const totalMoviesInTopGenres = sortedGenres.reduce((sum, [, { count }]) => sum + count, 0);
  const avgProfitPerMovie = totalMoviesInTopGenres > 0 ? totalProfit / totalMoviesInTopGenres : 0;
  
  // Format currency
  const formatCurrency = (value: number): string => {
    if (value >= 1000000000) {
      return `${(value / 1000000000).toFixed(1)}B`;
    } else if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1)}M`;
    } else if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}K`;
    }
    return `${value.toFixed(0)}`;
  };

  // Prepare data for the bar chart
  const data: ChartData<'bar'> = {
    labels: sortedGenres.map(([genre]) => genre),
    datasets: [
      {
        label: 'Profit ($)',
        data: sortedGenres.map(([, { profit }]) => profit),
        backgroundColor: 'rgba(14, 165, 233, 0.7)', // sky-500 with opacity
        borderColor: 'rgba(14, 165, 233, 1)',
        borderWidth: 1,
        borderRadius: 4,
      },
    ],
  };

  // Configure options
  const options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: '#cbd5e1', // slate-300
        }
      },
      title: {
        display: true,
        text: 'Top Genres by Profit',
        color: '#f1f5f9', // slate-100
        font: {
          size: 16,
          family: 'var(--font-geist-sans)'
        }
      },
      tooltip: {
        backgroundColor: 'rgba(30, 41, 59, 0.9)', // slate-900 with opacity
        titleColor: '#f1f5f9', // slate-100
        bodyColor: '#e2e8f0', // slate-200
        borderColor: 'rgba(14, 165, 233, 0.5)', // sky-500 with opacity
        borderWidth: 1,
        callbacks: {
          label: function(context) {
            const value = context.raw as number;
            if (value >= 1000000000) {
              return `${context.dataset.label}: ${(value / 1000000000).toFixed(2)}B`;
            } else if (value >= 1000000) {
              return `${context.dataset.label}: ${(value / 1000000).toFixed(2)}M`;
            } else if (value >= 1000) {
              return `${context.dataset.label}: ${(value / 1000).toFixed(2)}K`;
            }
            return `${context.dataset.label}: ${value.toLocaleString()}`;
          }
        }
      },
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(203, 213, 225, 0.1)', // slate-300 with opacity
        },
        ticks: {
          color: '#94a3b8', // slate-400
        }
      },
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Profit ($)',
          color: '#cbd5e1', // slate-300
        },
        grid: {
          color: 'rgba(203, 213, 225, 0.1)', // slate-300 with opacity
        },
        ticks: {
          color: '#94a3b8', // slate-400
          callback: function(value) {
            const numValue = typeof value === 'string' ? parseFloat(value) : value;
            if (numValue >= 1000000000) {
              return `${numValue / 1000000000}B`;
            } else if (numValue >= 1000000) {
              return `${numValue / 1000000}M`;
            } else if (numValue >= 1000) {
              return `${numValue / 1000}K`;
            }
            return `${numValue}`;
          }
        }
      },
    },
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white mb-2">Top Genres by Profit</h2>
        <p className="text-slate-400 text-sm mb-4">
          Discover which movie genres generate the highest profits
        </p>
        
        {/* KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-slate-700 p-4 rounded-lg">
            <p className="text-slate-400 text-sm">Top Genre</p>
            <p className="text-white text-xl font-bold">{mostProfitableGenre}</p>
          </div>
          <div className="bg-slate-700 p-4 rounded-lg">
            <p className="text-slate-400 text-sm">Total Profit</p>
            <p className="text-white text-xl font-bold">{formatCurrency(totalProfit)}</p>
          </div>
          <div className="bg-slate-700 p-4 rounded-lg">
            <p className="text-slate-400 text-sm">Movies Analyzed</p>
            <p className="text-white text-xl font-bold">{totalMoviesInTopGenres.toLocaleString()}</p>
          </div>
          <div className="bg-slate-700 p-4 rounded-lg">
            <p className="text-slate-400 text-sm">Avg. Profit/Movie</p>
            <p className="text-white text-xl font-bold">{formatCurrency(avgProfitPerMovie)}</p>
          </div>
        </div>
      </div>
      
      <div className="h-80">
        <Bar data={data} options={options} />
      </div>
    </div>
  );
}
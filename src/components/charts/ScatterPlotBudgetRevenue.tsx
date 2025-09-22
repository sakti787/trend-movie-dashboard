'use client';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions,
  ChartData
} from 'chart.js';
import { Scatter } from 'react-chartjs-2';

// Register the required components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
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

interface ScatterPlotBudgetRevenueProps {
  movies: Movie[];
}

export default function ScatterPlotBudgetRevenue({ movies }: ScatterPlotBudgetRevenueProps) {
  // Calculate KPIs
  const totalMovies = movies.length;
  const averageBudget = totalMovies > 0 
    ? movies.reduce((sum, movie) => sum + movie.budget, 0) / totalMovies 
    : 0;
  const averageRevenue = totalMovies > 0 
    ? movies.reduce((sum, movie) => sum + movie.revenue, 0) / totalMovies 
    : 0;
  const profitMargin = averageBudget > 0 
    ? ((averageRevenue - averageBudget) / averageRevenue) * 100 
    : 0;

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

  // Prepare data for the scatter plot
  const data: ChartData<'scatter'> = {
    datasets: [
      {
        label: 'Movies',
        data: movies.map(movie => ({
          x: movie.budget,
          y: movie.revenue,
          title: movie.title_x
        })),
        backgroundColor: 'rgba(14, 165, 233, 0.6)', // sky-500 with opacity
        borderColor: 'rgba(14, 165, 233, 1)',
        borderWidth: 1,
        pointRadius: 5,
        pointHoverRadius: 8,
      },
    ],
  };

  // Configure options
  const options: ChartOptions<'scatter'> = {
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
        text: 'Budget vs. Revenue: Is a Bigger Budget Better?',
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
            return (context.raw as { title: string }).title;
          },
          afterLabel: function(context) {
            const title = (context.raw as { title: string }).title;
            const movie = movies.find(m => m.title_x === title);
            if (movie) {
              return [
                `Budget: ${formatCurrency(movie.budget)}`,
                `Revenue: ${formatCurrency(movie.revenue)}`
              ];
            }
            return '';
          }
        }
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Budget ($)',
          color: '#cbd5e1', // slate-300
        },
        type: 'linear' as const,
        position: 'bottom' as const,
        grid: {
          color: 'rgba(203, 213, 225, 0.1)', // slate-300 with opacity
        },
        ticks: {
          color: '#94a3b8', // slate-400
          callback: function(value) {
            const numValue = typeof value === 'string' ? parseFloat(value) : value;
            if (numValue >= 1000000) {
              return `${numValue / 1000000}M`;
            } else if (numValue >= 1000) {
              return `${numValue / 1000}K`;
            }
            return `${numValue}`;
          }
        }
      },
      y: {
        title: {
          display: true,
          text: 'Revenue ($)',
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
        <h2 className="text-xl font-bold text-white mb-2">Budget vs Revenue</h2>
        <p className="text-slate-400 text-sm mb-4">
          Explore the relationship between movie budgets and their revenue performance
        </p>
        
        {/* KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-slate-700 p-4 rounded-lg">
            <p className="text-slate-400 text-sm">Total Movies</p>
            <p className="text-white text-xl font-bold">{totalMovies.toLocaleString()}</p>
          </div>
          <div className="bg-slate-700 p-4 rounded-lg">
            <p className="text-slate-400 text-sm">Avg. Budget</p>
            <p className="text-white text-xl font-bold">{formatCurrency(averageBudget)}</p>
          </div>
          <div className="bg-slate-700 p-4 rounded-lg">
            <p className="text-slate-400 text-sm">Avg. Revenue</p>
            <p className="text-white text-xl font-bold">{formatCurrency(averageRevenue)}</p>
          </div>
          <div className="bg-slate-700 p-4 rounded-lg">
            <p className="text-slate-400 text-sm">Profit Margin</p>
            <p className="text-white text-xl font-bold">{profitMargin.toFixed(1)}%</p>
          </div>
        </div>
      </div>
      
      <div className="h-80">
        <Scatter data={data} options={options} />
      </div>
    </div>
  );
}
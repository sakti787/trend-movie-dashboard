import MovieDashboard from '@/components/MovieDashboard';
import { promises as fs } from 'fs';
import path from 'path';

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

export default async function HomePage() {
  // Read the movies data from the public folder
  const filePath = path.join(process.cwd(), 'public', 'movies_data.json');
  const jsonData = await fs.readFile(filePath, 'utf8');
  const movies: Movie[] = JSON.parse(jsonData);

  return (
    <div className="min-h-screen bg-slate-900 py-8">
      <div className="container mx-auto px-4">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-white mb-4">
            Movie Industry Trends Dashboard
          </h1>
          <p className="text-slate-400 max-w-3xl mx-auto">
              Dasbor interaktif untuk menjelajahi tren dari lebih dari 5000 film, menganalisis hubungan
              antara anggaran, pendapatan, dan profitabilitas genre berdasarkan kumpulan data dari TMDB.
          </p>
        </div>
        <MovieDashboard movies={movies} />
      </div>
    </div>
  );
}
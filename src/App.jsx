import { useState, useEffect } from "react";
import Layout from "./layouts/Layout";
import MovieList from "./components/MovieList";
import AddMovieForm from "./components/AddMovieForm";
import SearchBar from "./components/SearchBar";
import SearchResults from "./components/SearchResults";
import { searchMovies, toWatchlistMovie } from "./api/tmdb";
import initialMovies from "./data/movies";

export default function App() {
  const [movies, setMovies] = useState(() => {
    const saved = localStorage.getItem("movies");
    return saved ? JSON.parse(saved) : initialMovies;
  });

  const [filter, setFilter] = useState(() => {
    return localStorage.getItem("filter") || "all";
  });

  // TMDB search state
  const [results, setResults] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    localStorage.setItem("movies", JSON.stringify(movies));
  }, [movies]);

  useEffect(() => {
    localStorage.setItem("filter", filter);
  }, [filter]);

  useEffect(() => {
    document.title = `Movie Watchlist (${movies.length})`;
  }, [movies.length]);

  // TMDB search effect
  useEffect(() => {
    if (!searchTerm) return;

    let isCancelled = false;

    const fetchResults = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const movies = await searchMovies(searchTerm);

        if (!isCancelled) {
          setResults(movies);
        }
      } catch (err) {
        if (!isCancelled) {
          setError("Failed to fetch movies. Try again.");
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchResults();

    return () => {
      isCancelled = true;
    };
  }, [searchTerm]);

  const handleAddMovie = (newMovie) => {
    setMovies([...movies, newMovie]);
  };

  const handleToggleWatched = (id) => {
    setMovies(
      movies.map((movie) =>
        movie.id === id
          ? { ...movie, watched: !movie.watched }
          : movie
      )
    );
  };

  const handleDeleteMovie = (id) => {
    setMovies(movies.filter((movie) => movie.id !== id));
  };

  const handleClearAll = () => {
    if (window.confirm("Clear your entire watchlist? This cannot be undone.")) {
      setMovies([]);
    }
  };

  // Add a TMDB movie to the watchlist
  const handleAddFromSearch = (tmdbMovie) => {
    if (movies.some((m) => m.id === tmdbMovie.id)) return;

    const watchlistMovie = toWatchlistMovie(tmdbMovie);
    setMovies([...movies, watchlistMovie]);
  };

  return (
    <Layout>
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">My Watchlist</h1>
          <p className="opacity-70">
            A collection of movies I've watched and want to watch.
          </p>
        </div>

        <button className="btn btn-error btn-sm" onClick={handleClearAll}>
          Clear All
        </button>
      </div>

      <SearchBar onSearch={setSearchTerm} />

      <SearchResults
        results={results}
        onAdd={handleAddFromSearch}
        isLoading={isLoading}
        error={error}
      />

      <hr className="my-6" />

      <AddMovieForm onAddMovie={handleAddMovie} />

      <MovieList
        movies={movies}
        onToggleWatched={handleToggleWatched}
        onDelete={handleDeleteMovie}
      />
      
    </Layout>
  );
}
import { useState, useEffect } from "react";
import Layout from "./layouts/Layout";
import MovieList from "./components/MovieList";
import AddMovieForm from "./components/AddMovieForm";
import initialMovies from "./data/movies";

export default function App() {
 const [movies, setMovies] = useState(() => {
  const saved = localStorage.getItem("movies");
  return saved ? JSON.parse(saved) : initialMovies;
});

useEffect(() => {
  localStorage.setItem("movies", JSON.stringify(movies));
}, [movies]);

useEffect(() => {
  document.title = `Movie Watchlist (${movies.length})`;
}, [movies.length]);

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

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-3xl font-bold">My Watchlist</h1>
        <p className="opacity-70">
          A collection of movies I've watched and want to watch.
        </p>
      </div>

      <AddMovieForm onAddMovie={handleAddMovie} />

      <MovieList
        movies={movies}
        onToggleWatched={handleToggleWatched}
        onDelete={handleDeleteMovie}
      />
    </Layout>
  );
}
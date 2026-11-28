import { describe, expect, it } from 'vitest';
import { shouldDelete } from './should-delete';
import { UserMovieEntry } from '../../../models/user-movie-entry';

describe('shouldDelete', () => {
  const baseEntry: UserMovieEntry = {
    movieId: 1,
    title: 'Película prueba',
    poster_path: null,
    release_date: '2025-01-01',
    genre_ids: [],
    vote_average: null,
    isFavorite: false,
    rating: null,
    addedAt: 1700000000000,
  };

  it('debe devolver true si no es favorita y no tiene puntuación', () => {
    expect(shouldDelete({ ...baseEntry, isFavorite: false, rating: null })).toBe(true);
  });

  it('debe devolver false si es favorita o tiene puntuación', () => {
    expect(shouldDelete({ ...baseEntry, isFavorite: true, rating: null })).toBe(false);
    expect(shouldDelete({ ...baseEntry, isFavorite: false, rating: 8 })).toBe(false);
  });
});
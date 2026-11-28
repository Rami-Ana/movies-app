import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UserMoviesService } from './user-movies-service';
import { AuthService } from './auth-service';
import { MovieStatsService } from './movie-stats-service';
import { UserMovieEntry } from '../../models/user-movie-entry';

vi.mock('firebase/app', () => ({
  initializeApp: vi.fn(() => ({})),
}));

vi.mock('firebase/firestore', () => ({
  getFirestore: vi.fn(() => ({})),
  doc: vi.fn(() => ({})),
  collection: vi.fn(() => ({})),
  onSnapshot: vi.fn(() => vi.fn()),
  runTransaction: vi.fn(),
  setDoc: vi.fn(),
}));

describe('UserMoviesService (unitario)', () => {
  let service: UserMoviesService;
  const mockUser = signal<{ uid: string } | null>({ uid: 'user-123' });

  const mockEntries: UserMovieEntry[] = [
    {
      movieId: 10,
      title: 'Película Favorita',
      poster_path: '/poster10.jpg',
      release_date: '2025-05-01',
      genre_ids: [28],
      vote_average: 8.2,
      isFavorite: true,
      rating: 9,
      addedAt: 1700000000000,
    },
    {
      movieId: 20,
      title: 'Película No Favorita',
      poster_path: '/poster20.jpg',
      release_date: '2024-01-10',
      genre_ids: [18],
      vote_average: 7.0,
      isFavorite: false,
      rating: null,
      addedAt: 1700000005000,
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();

    TestBed.configureTestingModule({
      providers: [
        UserMoviesService,
        {
          provide: AuthService,
          useValue: { user: mockUser },
        },
        {
          provide: MovieStatsService,
          useValue: { updateRatingInTransaction: vi.fn() },
        },
      ],
    });

    service = TestBed.inject(UserMoviesService);
    // Inyectamos entradas de prueba en la señal privada _entries para probar la lógica pura
    (service as unknown as { _entries: { set: (val: UserMovieEntry[]) => void } })._entries.set(
      mockEntries,
    );
  });

  it('debe indicar true si la película está marcada como favorita y false si no lo está', () => {
    expect(service.isFavorite(10)).toBe(true);
    expect(service.isFavorite(20)).toBe(false);
    expect(service.isFavorite(999)).toBe(false);
  });

  it('debe devolver la entrada completa con getEntry y la nota con getRating', () => {
    expect(service.getEntry(10)?.title).toBe('Película Favorita');
    expect(service.getRating(10)).toBe(9);
    expect(service.getRating(20)).toBeNull();
  });
});
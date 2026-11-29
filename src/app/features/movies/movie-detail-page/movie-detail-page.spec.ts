import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { of } from 'rxjs';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MovieDetailPage } from './movie-detail-page';
import { UserMoviesService } from '../../../core/services/user-movies-service';
import { MovieService } from '../../../core/services/movie-service';
import { AuthService } from '../../../core/services/auth-service';
import { MovieStatsService } from '../../../core/services/movie-stats-service';

vi.mock('firebase/app', () => ({
    initializeApp: vi.fn(() => ({})),
    getApp: vi.fn(() => ({})),
}));

vi.mock('firebase/firestore', () => ({
    getFirestore: vi.fn(() => ({})),
    doc: vi.fn(() => ({})),
    collection: vi.fn(() => ({})),
    onSnapshot: vi.fn(() => vi.fn()),
    runTransaction: vi.fn(),
    setDoc: vi.fn(),
    getDoc: vi.fn(),
    query: vi.fn(() => ({})),
    orderBy: vi.fn(() => ({})),
    limit: vi.fn(() => ({})),
    getDocs: vi.fn(async () => ({ docs: [] })),
}));

describe('MovieDetailPage + UserMoviesService (integración favoritos)', () => {
    let component: MovieDetailPage;
    const mockUser = signal<{ uid: string } | null>({ uid: 'user-123' });

    const saveSpy = vi.fn().mockResolvedValue(undefined);
    const isFavoriteSpy = vi.fn().mockReturnValue(false);
    const getRatingSpy = vi.fn().mockReturnValue(null);

    const mockMovieDetails = {
        id: 550,
        title: 'El club de la lucha',
        tagline: 'Mischief. Mayhem. Soap.',
        overview: 'Un empleado de oficina insomne...',
        release_date: '1999-10-15',
        runtime: 139,
        vote_average: 8.4,
        poster_path: '/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg',
        genres: [{ id: 18, name: 'Drama' }],
    };

    beforeEach(async () => {
        vi.clearAllMocks();
        mockUser.set({ uid: 'user-123' });
        isFavoriteSpy.mockReturnValue(false);
        getRatingSpy.mockReturnValue(null);

        await TestBed.configureTestingModule({
            imports: [MovieDetailPage],
            providers: [
                provideRouter([]),
                {
                    provide: ActivatedRoute,
                    useValue: {
                        paramMap: of(convertToParamMap({ id: '550' })),
                    },
                },
                {
                    provide: AuthService,
                    useValue: { user: mockUser },
                },
                {
                    provide: UserMoviesService,
                    useValue: {
                        save: saveSpy,
                        isFavorite: isFavoriteSpy,
                        getRating: getRatingSpy,
                        entries: signal([]).asReadonly(),
                        loaded: signal(true).asReadonly(),
                        error: signal(null).asReadonly(),
                    },
                },
                {
                    provide: MovieStatsService,
                    useValue: {
                        getStats: vi.fn().mockResolvedValue({ exists: () => false }),
                        getTopMovies: vi.fn().mockResolvedValue([]),
                        updateRatingInTransaction: vi.fn(),
                    },
                },
                {
                    provide: MovieService,
                    useValue: {
                        getMovieDetails: vi.fn(() => of(mockMovieDetails)),
                        getMovieCredits: vi.fn(() => of({ cast: [], crew: [] })),
                        getMovieVideos: vi.fn(() => of({ results: [] })),
                        getMoviePlatforms: vi.fn(() => of({ results: {} })),
                    },
                },
            ],
        }).compileComponents();

        const fixture = TestBed.createComponent(MovieDetailPage);
        component = fixture.componentInstance;
        fixture.detectChanges();
        await fixture.whenStable();
    });

    it('debe agregar la película a favoritos y luego quitarla al volver a pulsar', async () => {
        expect(component.isFavorite()).toBe(false);

        await component.onToggleFavorite();
        expect(saveSpy).toHaveBeenCalledTimes(1);
        expect(saveSpy).toHaveBeenLastCalledWith(
            expect.objectContaining({ id: 550, title: 'El club de la lucha' }),
            { isFavorite: true },
        );
        expect(component.isFavorite()).toBe(true);

        await component.onToggleFavorite();
        expect(saveSpy).toHaveBeenCalledTimes(2);
        expect(saveSpy).toHaveBeenLastCalledWith(
            expect.objectContaining({ id: 550, title: 'El club de la lucha' }),
            { isFavorite: false },
        );
        expect(component.isFavorite()).toBe(false);
    });

    it('debe pedir iniciar sesión si no hay usuario autenticado', async () => {
        mockUser.set(null);

        await component.onToggleFavorite();

        expect(saveSpy).not.toHaveBeenCalled();
        expect(component.favoriteMessage()).toBe('Inicia sesión para guardar películas en favoritos.');
    });
});
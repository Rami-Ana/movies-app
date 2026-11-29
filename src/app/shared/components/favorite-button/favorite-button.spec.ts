import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { Router } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { FavoriteButton } from './favorite-button';
import { UserMoviesService } from '../../../core/services/user-movies-service';
import { AuthService } from '../../../core/services/auth-service';
import { ModelMovie } from '../../../models/movie-model';

describe('FavoriteButton', () => {
  let component: FavoriteButton;
  let fixture: ComponentFixture<FavoriteButton>;

  const mockUser = signal<{ uid: string } | null>({
    uid: 'user-123',
  });

  const favoriteState = signal(false);

  const saveSpy = vi.fn().mockResolvedValue(undefined);
  const navigateSpy = vi.fn().mockResolvedValue(true);

  const mockMovie: ModelMovie = {
    id: 550,
    title: 'El club de la lucha',
    poster_path: '/poster.jpg',
    release_date: '1999-10-15',
    vote_average: 8.4,
    popularity: 100,
    overview: 'Película de prueba',
    genre_ids: [18],
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    mockUser.set({ uid: 'user-123' });
    favoriteState.set(false);
    saveSpy.mockResolvedValue(undefined);

    await TestBed.configureTestingModule({
      imports: [FavoriteButton],
      providers: [
        {
          provide: UserMoviesService,
          useValue: {
            isFavorite: () => favoriteState(),
            save: saveSpy,
          },
        },
        {
          provide: AuthService,
          useValue: {
            user: mockUser,
          },
        },
        {
          provide: Router,
          useValue: {
            navigate: navigateSpy,
            url: '/movies',
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FavoriteButton);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('movie', mockMovie);

    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('debe crear el componente', () => {
    expect(component).toBeTruthy();
  });

  it('debe añadir una película a favoritos al pulsar el botón', async () => {
    const button: HTMLButtonElement =
      fixture.nativeElement.querySelector('button');

    button.click();
    await fixture.whenStable();

    expect(saveSpy).toHaveBeenCalledWith(
      mockMovie,
      { isFavorite: true },
    );
  });

  it('debe quitar una película de favoritos al pulsar el botón', async () => {
    favoriteState.set(true);
    fixture.detectChanges();

    const button: HTMLButtonElement =
      fixture.nativeElement.querySelector('button');

    button.click();
    await fixture.whenStable();

    expect(saveSpy).toHaveBeenCalledWith(
      mockMovie,
      { isFavorite: false },
    );
  });

  it('debe redirigir al login si el usuario no está autenticado', async () => {
    mockUser.set(null);

    await component.toggleFavorite();

    expect(navigateSpy).toHaveBeenCalledWith(
      ['/login'],
      { queryParams: { returnUrl: '/movies' } },
    );

    expect(saveSpy).not.toHaveBeenCalled();
  });

  it('debe mostrar un mensaje si ocurre un error al guardar', async () => {
    saveSpy.mockRejectedValueOnce(new Error('Error al guardar'));

    await component.toggleFavorite();

    expect(component.errorMessage()).toBe(
      'No se pudo actualizar el favorito.',
    );

    expect(component.saving()).toBe(false);
  });
});
// app.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Router, ActivatedRoute } from '@angular/router';
import { interval, Subscription } from 'rxjs';

interface Song {
  id: string;
  name: string;
  artist: string;
  album: string;
  image?: string;
}

@Component({
  selector: 'app-root',
  templateUrl: './visual.html',
  styleUrls: ['./desing.css']
})
export class AppComponent implements OnInit, OnDestroy {
  // Datos de canciones
  currentSong: Song = {
    id: '1',
    name: 'Blinding Lights',
    artist: 'The Weeknd',
    album: 'After Hours'
  };

  playlist: Song[] = [
    { id: '2', name: 'Shape of You', artist: 'Ed Sheeran', album: '÷ (Divide)' },
    { id: '3', name: 'Dance Monkey', artist: 'Tones and I', album: 'The Kids Are Coming' },
    { id: '4', name: 'Starboy', artist: 'The Weeknd', album: 'Starboy' }
  ];

  mockSongs: Song[] = [
    { id: '1', name: 'Blinding Lights', artist: 'The Weeknd', album: 'After Hours' },
    { id: '2', name: 'Shape of You', artist: 'Ed Sheeran', album: '÷ (Divide)' },
    { id: '3', name: 'Dance Monkey', artist: 'Tones and I', album: 'The Kids Are Coming' },
    { id: '4', name: 'Starboy', artist: 'The Weeknd', album: 'Starboy' },
    { id: '5', name: 'Perfect', artist: 'Ed Sheeran', album: '÷ (Divide)' },
    { id: '6', name: 'Sunflower', artist: 'Post Malone', album: 'Spider-Man: Into the Spider-Verse' },
    { id: '7', name: 'Bad Guy', artist: 'Billie Eilish', album: 'WHEN WE ALL FALL ASLEEP' },
    { id: '8', name: 'Rockstar', artist: 'Post Malone', album: 'beerbongs & bentleys' }
  ];

  // Estado de la aplicación
  isPlaying: boolean = false;
  searchQuery: string = '';
  searchResults: Song[] = [];
  isSearching: boolean = false;

  // Progreso de la canción
  progress: number = 0;
  currentTime: number = 0;
  duration: number = 180; // 3 minutos por defecto
  private progressSubscription?: Subscription;

  constructor(
    private http: HttpClient,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // Leer query params de la URL
    this.route.queryParams.subscribe(params => {
      if (params['search']) {
        this.searchQuery = params['search'];
        this.handleSearch(this.searchQuery);
      }
    });

    // Iniciar el progreso de la canción
    this.startProgress();
  }

  ngOnDestroy(): void {
    this.stopProgress();
  }

  // Iniciar progreso automático
  startProgress(): void {
    this.stopProgress();
    this.progressSubscription = interval(1000).subscribe(() => {
      if (this.isPlaying) {
        this.currentTime++;
        this.progress = (this.currentTime / this.duration) * 100;

        // Si termina la canción, pasar a la siguiente
        if (this.currentTime >= this.duration) {
          this.playNext();
        }
      }
    });
  }

  // Detener progreso
  stopProgress(): void {
    if (this.progressSubscription) {
      this.progressSubscription.unsubscribe();
    }
  }

  // Formatear tiempo (mm:ss)
  formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  // Buscar canciones usando HTTP params
  handleSearch(query: string): void {
    this.searchQuery = query;

    if (query.trim()) {
      // Actualizar URL con query params
      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { search: query },
        queryParamsHandling: 'merge'
      });

      this.isSearching = true;

      // Simular búsqueda con HttpParams (en producción usarías la API de Spotify)
      const params = new HttpParams()
        .set('q', query)
        .set('type', 'track')
        .set('limit', '20');

      // Simulación de búsqueda local
      this.searchResults = this.mockSongs.filter(song =>
        song.name.toLowerCase().includes(query.toLowerCase()) ||
        song.artist.toLowerCase().includes(query.toLowerCase()) ||
        song.album.toLowerCase().includes(query.toLowerCase())
      );

      /* En producción con Spotify API:
      this.http.get<any>('https://api.spotify.com/v1/search', { params })
        .subscribe(response => {
          this.searchResults = response.tracks.items;
        });
      */
    } else {
      this.isSearching = false;
      this.searchResults = [];
      // Limpiar query params
      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: {}
      });
    }
  }

  // Seleccionar canción
  handleSongClick(song: Song): void {
    this.currentSong = song;
    this.isPlaying = true;
    this.isSearching = false;
    this.searchQuery = '';
    this.searchResults = [];
    this.currentTime = 0;
    this.progress = 0;
    this.duration = Math.floor(Math.random() * 120) + 120; // 2-5 min

    // Navegar con route params
    this.router.navigate(['/player', song.id], {
      queryParams: {}
    });
  }

  // Agregar a playlist
  addToPlaylist(song: Song): void {
    if (!this.playlist.find(s => s.id === song.id)) {
      this.playlist.push(song);
    }
  }

  // Remover de playlist
  removeFromPlaylist(songId: string): void {
    this.playlist = this.playlist.filter(s => s.id !== songId);
  }

  // Reproducir siguiente
  playNext(): void {
    if (this.playlist.length > 0) {
      this.currentSong = this.playlist[0];
      this.playlist = this.playlist.slice(1);
      this.currentTime = 0;
      this.progress = 0;
      this.duration = Math.floor(Math.random() * 120) + 120;
      this.isPlaying = true;

      this.router.navigate(['/player', this.currentSong.id]);
    }
  }

  // Reproducir anterior
  playPrevious(): void {
    const currentIndex = this.mockSongs.findIndex(s => s.id === this.currentSong.id);
    if (currentIndex > 0) {
      this.currentSong = this.mockSongs[currentIndex - 1];
      this.currentTime = 0;
      this.progress = 0;
      this.duration = Math.floor(Math.random() * 120) + 120;

      this.router.navigate(['/player', this.currentSong.id]);
    }
  }

  // Toggle play/pause
  togglePlay(): void {
    this.isPlaying = !this.isPlaying;
  }

  // Click en barra de progreso
  onProgressClick(event: MouseEvent): void {
    const target = event.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const percentage = (x / rect.width) * 100;
    const newTime = (percentage / 100) * this.duration;
    
    this.currentTime = newTime;
    this.progress = percentage;
  }

  // Limpiar búsqueda
  clearSearch(): void {
    this.searchQuery = '';
    this.isSearching = false;
    this.searchResults = [];
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {}
    });
  }
}
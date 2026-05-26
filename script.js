
    //** javascript logic  *///
        /**
         * MUSIC DATABASE
         */
        const songs = [
            {
                id: 's1',
                title: "12 Mah",
                artist: "Dulla",
                album: "lofi night vibes",
                cover: "12mah.webp",
                src: "12 Mah-320kbps.mp3",
                duration: "6:03",
                genre: "Synthwave"
            },
            {
                id: 's2',
                title: "Kavita",
                artist: "Arjan Dhillon",
                album: "lofi night vibes",
                cover: "kavita.webp",
                src: "kavita-320kbps.mp3",
                duration: "3:49",
                genre: "Lofi"
            },
            {
                id: 's3',
                title: "Woah",
                artist: "Arjan Dhillon",
                album: "Morning Vibes",
                cover: "woah.webp",
                src: "woah-320kbps.mp3",
                duration: "2:54",
                genre: "Synthwave"
            },
            {
                id: 's4',
                title: "Winning speech",
                artist: "Karan Aujla",
                album: "morning vibes",
                cover: "winningspeech.webp",
                src: "winning speech-320kbps.mp3",
                duration: "3:47",
                genre: "Lofi"
            },
            {
                id: 's5',
                title: "Never Ever",
                artist: "Arjan Dhillon",
                album: "morning vibes",
                cover: "neverever.jpg",
                src: "Never Ever-320kbps.mp3",
                duration: "2:26",
                genre: "Synthwave"
            },
            {
                id: 's6',
                title: "mulaqat",
                artist: "Arjan Dhillon",
                album: "LOFI NIGHT VIBES",
                cover: "mulaqat.webp",
                src: "Mulaqat-320kbps.mp3",
                duration: "6:41",
                genre: "Lofi"
            }
        ];

        // State Variables
        let currentSongIndex = 0;
        let isPlaying = false;
        let isShuffle = false;
        let repeatMode = 0; // 0: None, 1: All, 2: One
        let currentView = 'home';
        
        // LocalStorage Data
        let favorites = JSON.parse(localStorage.getItem('noctra_favorites')) || [];
        let recentlyPlayed = JSON.parse(localStorage.getItem('noctra_recent')) || [];
        let customPlaylists = JSON.parse(localStorage.getItem('noctra_playlists')) || [];
        
        let displayedSongs = [...songs];

        // DOM Elements
        const audio = document.getElementById('audio-player');
        const songListContainer = document.getElementById('song-list-container');
        const searchInput = document.getElementById('searchInput');
        
        // Player Controls
        const btnPlay = document.getElementById('btn-play');
        const playIcon = document.getElementById('play-icon');
        const btnPrev = document.getElementById('btn-prev');
        const btnNext = document.getElementById('btn-next');
        const btnShuffle = document.getElementById('btn-shuffle');
        const btnRepeat = document.getElementById('btn-repeat');
        
        // Player UI Updates
        const playerCover = document.getElementById('player-cover');
        const playerTitle = document.getElementById('player-title');
        const playerArtist = document.getElementById('player-artist');
        const playerFavorite = document.getElementById('player-favorite');
        const timeCurrent = document.getElementById('time-current');
        const timeTotal = document.getElementById('time-total');
        const timeCurrentMobile = document.getElementById('time-current-mobile');
        const timeTotalMobile = document.getElementById('time-total-mobile');
        const progressBar = document.getElementById('progress-bar');
        const progressContainer = document.getElementById('progress-container');
        
        // Volume
        const volumeSlider = document.getElementById('volume-slider');
        const btnMute = document.getElementById('btn-mute');
        const volumeIcon = document.getElementById('volume-icon');

        // Visualizer & Theme & Modals
        const sidebarVisualizer = document.getElementById('sidebar-visualizer');
        const sidebarStatus = document.getElementById('sidebar-status');
        const themeToggle = document.getElementById('themeToggle');
        const toast = document.getElementById('toast');
        const toastMsg = document.getElementById('toast-msg');
        
        const modalBackdrop = document.getElementById('modal-backdrop');
        const playlistModal = document.getElementById('playlist-modal');

        // --- INITIALIZATION ---
        function init() {
            // Apply saved theme
            if(localStorage.getItem('noctra_theme') === 'light') {
                document.documentElement.classList.remove('dark');
                themeToggle.innerHTML = '<i class="fa-solid fa-sun text-yellow-500"></i>';
            }
            
            // Set initial volume from localStorage or default
            audio.volume = localStorage.getItem('noctra_volume') || 0.8;
            volumeSlider.value = audio.volume;
            updateVolumeUI();

            renderSongList(displayedSongs);
            loadSong(currentSongIndex, false); 
            updateSliderBackground(volumeSlider);
            renderCustomPlaylists();
        }

        // --- SPA NAVIGATION LOGIC ---
        function closeMobileMenu() {
            const menu = document.getElementById('mobile-menu');
            const backdrop = document.getElementById('mobile-menu-backdrop');
            if (menu && !menu.classList.contains('-translate-x-full')) {
                backdrop.classList.add('opacity-0');
                menu.classList.add('-translate-x-full');
                setTimeout(() => backdrop.classList.add('hidden'), 300);
            }
        }

        function toggleMobileMenu() {
            const menu = document.getElementById('mobile-menu');
            const backdrop = document.getElementById('mobile-menu-backdrop');
            
            if (menu.classList.contains('-translate-x-full')) {
                // Open
                backdrop.classList.remove('hidden');
                setTimeout(() => backdrop.classList.remove('opacity-0'), 10);
                menu.classList.remove('-translate-x-full');
            } else {
                closeMobileMenu();
            }
        }

        function hideAllSections() {
            document.getElementById('section-hero').classList.add('hidden');
            document.getElementById('section-discover').classList.add('hidden');
            document.getElementById('section-artists').classList.add('hidden');
            document.getElementById('section-playlists-grid').classList.add('hidden');
            document.getElementById('section-home-playlists').classList.add('hidden');
            // Remove active states from nav
            document.querySelectorAll('.nav-link').forEach(el => el.classList.remove('active'));
            searchInput.value = ''; // clear search on navigation
        }

        function navigate(view) {
            closeMobileMenu();
            hideAllSections();
            currentView = view;
            displayedSongs = [...songs];
            document.getElementById('main-scroll-area').scrollTop = 0;

            switch(view) {
                case 'home':
                    document.getElementById('section-hero').classList.remove('hidden');
                    document.getElementById('section-home-playlists').classList.remove('hidden');
                    document.getElementById('nav-home').classList.add('active');
                    document.getElementById('list-title').innerText = "Popular Tracks";
                    break;
                case 'discover':
                    document.getElementById('section-discover').classList.remove('hidden');
                    document.getElementById('nav-discover').classList.add('active');
                    document.getElementById('list-title').innerText = "All Tracks";
                    break;
                case 'artists':
                    document.getElementById('section-artists').classList.remove('hidden');
                    document.getElementById('nav-artists').classList.add('active');
                    document.getElementById('list-title').innerText = "All Tracks";
                    break;
                case 'playlists':
                    document.getElementById('section-playlists-grid').classList.remove('hidden');
                    document.getElementById('nav-playlists').classList.add('active');
                    document.getElementById('list-title').innerText = "Tracks in Playlists";
                    break;
                case 'search':
                    document.getElementById('list-title').innerText = "Search Results";
                    break;
            }
            renderSongList(displayedSongs);
        }

        // --- RENDERING & FILTERING ---
        function renderSongList(songArray) {
            songListContainer.innerHTML = '';
            
            if(songArray.length === 0) {
                songListContainer.innerHTML = `<div class="p-8 text-center text-gray-500">No tracks found.</div>`;
                return;
            }

            songArray.forEach((song, index) => {
                const globalIndex = songs.findIndex(s => s.id === song.id);
                const isFav = favorites.includes(song.id);
                const isActive = (globalIndex === currentSongIndex);

                const row = document.createElement('div');
                row.className = `song-row grid grid-cols-[1fr_auto] sm:grid-cols-[auto_1fr_1fr_auto_auto] gap-3 sm:gap-4 px-4 sm:px-6 py-3 items-center border-b border-gray-100 dark:border-white/5 hover:bg-gray-100 dark:hover:bg-white/5 transition-colors group cursor-pointer ${isActive ? 'bg-primary/5 dark:bg-primary/20' : ''}`;
                
                row.innerHTML = `
                    <div class="hidden sm:block w-8 text-center text-sm text-gray-400 group-hover:text-primary transition-colors font-medium">
                        ${isActive && isPlaying ? '<i class="fa-solid fa-chart-bar animate-pulse text-primary"></i>' : index + 1}
                    </div>
                    <div class="flex items-center gap-3 overflow-hidden" onclick="playSpecificSong(${globalIndex})">
                        <div class="relative w-10 h-10 rounded overflow-hidden flex-shrink-0 bg-gray-300 shadow-sm">
                            <img src="${song.cover}" alt="cover" class="w-full h-full object-cover">
                            <div class="play-overlay text-white">
                                <i class="fa-solid ${isActive && isPlaying ? 'fa-pause' : 'fa-play'} text-xs"></i>
                            </div>
                        </div>
                        <div class="truncate">
                            <h4 class="text-sm font-semibold text-gray-900 dark:text-white truncate ${isActive ? 'text-primary dark:text-primary' : ''}">${song.title}</h4>
                            <p class="text-[11px] sm:text-xs text-gray-500 truncate">${song.artist}</p>
                        </div>
                    </div>
                    <div class="hidden sm:block text-sm text-gray-500 truncate" onclick="playSpecificSong(${globalIndex})">${song.album}</div>
                    <div class="hidden sm:block text-sm text-gray-500 pr-4">${song.duration}</div>
                    <div class="flex items-center gap-4 text-gray-400">
                        <span class="sm:hidden text-xs text-gray-500">${song.duration}</span>
                        <button onclick="toggleFavorite(event, '${song.id}')" class="hover:text-red-500 transition-colors focus:outline-none p-2">
                            <i class="${isFav ? 'fa-solid text-red-500' : 'fa-regular'} fa-heart text-base"></i>
                        </button>
                    </div>
                `;
                songListContainer.appendChild(row);
            });
        }

        function filterByGenre(genre) {
            closeMobileMenu();
            document.getElementById('list-title').innerText = `${genre} Tracks`;
            displayedSongs = songs.filter(s => s.genre === genre);
            renderSongList(displayedSongs);
            document.getElementById('main-scroll-area').scrollTo({top: document.getElementById('section-lists').offsetTop - 100, behavior: 'smooth'});
        }

        function filterByArtist(artist) {
            closeMobileMenu();
            document.getElementById('list-title').innerText = `Tracks by ${artist}`;
            displayedSongs = songs.filter(s => s.artist === artist);
            renderSongList(displayedSongs);
            document.getElementById('main-scroll-area').scrollTo({top: document.getElementById('section-lists').offsetTop - 100, behavior: 'smooth'});
        }

        function filterFavorites() {
            closeMobileMenu();
            navigate('search'); // Reset view state roughly
            document.querySelectorAll('.nav-link').forEach(el => el.classList.remove('active'));
            document.getElementById('nav-favorites').classList.add('active');
            document.getElementById('list-title').innerText = "Your Favorite Tracks";
            displayedSongs = songs.filter(s => favorites.includes(s.id));
            renderSongList(displayedSongs);
        }

        function filterRecent() {
            closeMobileMenu();
            navigate('search'); 
            document.querySelectorAll('.nav-link').forEach(el => el.classList.remove('active'));
            document.getElementById('nav-recent').classList.add('active');
            document.getElementById('list-title').innerText = "Recently Played";
            // Map recent IDs back to song objects
            displayedSongs = recentlyPlayed.map(id => songs.find(s => s.id === id)).filter(s => s !== undefined);
            renderSongList(displayedSongs);
        }

        // --- AUDIO CONTROLS ---
        function loadSong(index, autoPlay = true) {
            currentSongIndex = index;
            const song = songs[currentSongIndex];
            
            // Update Player UI
            audio.src = song.src;
            playerTitle.innerText = song.title;
            playerArtist.innerText = song.artist;
            playerCover.src = song.cover;
            
            updatePlayerFavoriteIcon();
            renderSongList(displayedSongs); // Update active row

            if (autoPlay) playSong();
            
            audio.onloadedmetadata = () => {
                const total = formatTime(audio.duration);
                timeTotal.innerText = total;
                timeTotalMobile.innerText = total;
            };

            // Add to Recently Played
            if (autoPlay) addToRecent(song.id);
        }

        function addToRecent(songId) {
            recentlyPlayed = recentlyPlayed.filter(id => id !== songId); // Remove if exists
            recentlyPlayed.unshift(songId); // Add to front
            if (recentlyPlayed.length > 20) recentlyPlayed.pop(); // Keep limit 20
            localStorage.setItem('noctra_recent', JSON.stringify(recentlyPlayed));
        }

        function playSong() {
            isPlaying = true;
            btnPlay.classList.add('animate-pulse-glow');
            playIcon.classList.replace('fa-play', 'fa-pause');
            audio.play();
            
            sidebarVisualizer.classList.remove('visualizer-paused');
            sidebarStatus.innerText = "Now Playing";
            playerCover.classList.add('animate-spin-slow');
            document.getElementById('record-hole').style.opacity = '1';
            
            renderSongList(displayedSongs);
        }

        function pauseSong() {
            isPlaying = false;
            btnPlay.classList.remove('animate-pulse-glow');
            playIcon.classList.replace('fa-pause', 'fa-play');
            audio.pause();
            
            sidebarVisualizer.classList.add('visualizer-paused');
            sidebarStatus.innerText = "Paused";
            playerCover.classList.remove('animate-spin-slow');
            document.getElementById('record-hole').style.opacity = '0';
            
            renderSongList(displayedSongs);
        }

        function playSpecificSong(index) {
            if (currentSongIndex === index) {
                isPlaying ? pauseSong() : playSong();
            } else {
                loadSong(index);
            }
        }

        function playFeatured() {
            // Find a Synthwave track for the featured button
            const idx = songs.findIndex(s => s.genre === 'Synthwave');
            playSpecificSong(idx > -1 ? idx : 0);
            showToast('Playing Midnight Synthwave Collection');
        }
        
        function playPlaylist(name) {
            showToast(`Playing ${name}...`);
            // Simulate playlist by shuffling and playing first track
            isShuffle = true;
            btnShuffle.classList.remove('text-gray-400');
            btnShuffle.classList.add('text-primary');
            nextSong();
        }

        function nextSong() {
            if (isShuffle) {
                let randomIndex = currentSongIndex;
                while(randomIndex === currentSongIndex && songs.length > 1) {
                    randomIndex = Math.floor(Math.random() * songs.length);
                }
                loadSong(randomIndex);
            } else {
                currentSongIndex = (currentSongIndex + 1) % songs.length;
                loadSong(currentSongIndex);
            }
        }

        function prevSong() {
            if (audio.currentTime > 3) {
                audio.currentTime = 0;
            } else {
                currentSongIndex = (currentSongIndex - 1 + songs.length) % songs.length;
                loadSong(currentSongIndex);
            }
        }

        // --- EVENT LISTENERS FOR CONTROLS ---
        btnPlay.addEventListener('click', () => {
            if (!audio.src) return;
            isPlaying ? pauseSong() : playSong();
        });

        btnNext.addEventListener('click', nextSong);
        btnPrev.addEventListener('click', prevSong);

        function toggleShuffle() {
            isShuffle = !isShuffle;
            btnShuffle.classList.toggle('text-primary');
            btnShuffle.classList.toggle('text-gray-400');
            showToast(isShuffle ? 'Shuffle enabled' : 'Shuffle disabled');
        }
        btnShuffle.addEventListener('click', toggleShuffle);

        function toggleRepeat() {
            repeatMode = (repeatMode + 1) % 3;
            if (repeatMode === 0) {
                btnRepeat.className = 'text-gray-400 hover:text-white transition-colors hidden sm:block focus:outline-none';
                btnRepeat.innerHTML = '<i class="fa-solid fa-repeat"></i>';
                showToast('Repeat off');
            } else if (repeatMode === 1) {
                btnRepeat.className = 'text-primary transition-colors hidden sm:block focus:outline-none';
                btnRepeat.innerHTML = '<i class="fa-solid fa-repeat"></i>';
                showToast('Repeat all');
            } else {
                btnRepeat.className = 'text-primary transition-colors hidden sm:block focus:outline-none relative';
                btnRepeat.innerHTML = '<i class="fa-solid fa-repeat"></i><span class="absolute -top-1 -right-1 text-[8px] font-bold bg-white text-dark rounded-full w-3 h-3 flex items-center justify-center">1</span>';
                showToast('Repeat one track');
            }
        }
        btnRepeat.addEventListener('click', toggleRepeat);

        audio.addEventListener('timeupdate', updateProgress);
        audio.addEventListener('ended', () => {
            if (repeatMode === 2) {
                audio.currentTime = 0;
                playSong();
            } else {
                nextSong();
            }
        });

        function updateProgress(e) {
            const { duration, currentTime } = e.srcElement;
            if (isNaN(duration)) return;
            
            const progressPercent = (currentTime / duration) * 100;
            progressBar.style.width = `${progressPercent}%`;
            
            const timeFormatted = formatTime(currentTime);
            timeCurrent.innerText = timeFormatted;
            timeCurrentMobile.innerText = timeFormatted;
        }

        progressContainer.addEventListener('click', function(e) {
            const width = this.clientWidth;
            const clickX = e.offsetX;
            const duration = audio.duration;
            if(!isNaN(duration)) {
                audio.currentTime = (clickX / width) * duration;
            }
        });

        // --- VOLUME LOGIC ---
        function setVolume(val) {
            val = Math.max(0, Math.min(1, val)); // Clamp between 0 and 1
            audio.volume = val;
            audio.muted = (val === 0);
            volumeSlider.value = val;
            updateVolumeUI();
            updateSliderBackground(volumeSlider);
            localStorage.setItem('noctra_volume', val);
        }

        volumeSlider.addEventListener('input', (e) => setVolume(e.target.value));

        function toggleMute() {
            audio.muted = !audio.muted;
            if(!audio.muted && audio.volume === 0) setVolume(0.5); // restore some volume if unmuting from 0
            updateVolumeUI();
            showToast(audio.muted ? 'Muted' : 'Unmuted');
        }
        btnMute.addEventListener('click', toggleMute);

        function updateVolumeUI() {
            if (audio.muted || audio.volume === 0) {
                volumeIcon.className = 'fa-solid fa-volume-xmark text-gray-500';
            } else if (audio.volume < 0.5) {
                volumeIcon.className = 'fa-solid fa-volume-low text-white';
            } else {
                volumeIcon.className = 'fa-solid fa-volume-high text-white';
            }
        }

        function updateSliderBackground(slider) {
            const percentage = slider.value * 100;
            slider.style.setProperty('--track-color', `linear-gradient(to right, #a855f7 ${percentage}%, rgba(168, 85, 247, 0.2) ${percentage}%)`);
        }

        // --- FAVORITES LOGIC ---
        function toggleFavorite(e, songId) {
            if(e) e.stopPropagation(); 
            const index = favorites.indexOf(songId);
            if (index > -1) {
                favorites.splice(index, 1);
                showToast('Removed from favorites');
            } else {
                favorites.push(songId);
                showToast('Added to favorites');
            }
            localStorage.setItem('noctra_favorites', JSON.stringify(favorites));
            
            if(currentView === 'favorites') {
                filterFavorites(); // re-filter immediately if in favorites view
            } else {
                renderSongList(displayedSongs);
            }
            if (songs[currentSongIndex].id === songId) {
                updatePlayerFavoriteIcon();
            }
        }

        playerFavorite.addEventListener('click', () => {
            if(songs[currentSongIndex]) {
                toggleFavorite(null, songs[currentSongIndex].id);
            }
        });

        function updatePlayerFavoriteIcon() {
            if(!songs[currentSongIndex]) return;
            const isFav = favorites.includes(songs[currentSongIndex].id);
            playerFavorite.innerHTML = `<i class="${isFav ? 'fa-solid text-red-500' : 'fa-regular'} fa-heart text-base md:text-lg"></i>`;
        }

        // --- SEARCH LOGIC ---
        searchInput.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            if(term === '') {
                navigate(currentView === 'search' ? 'home' : currentView);
            } else {
                if(currentView !== 'search') navigate('search');
                document.getElementById('list-title').innerText = `Search Results for "${term}"`;
                displayedSongs = songs.filter(song => 
                    song.title.toLowerCase().includes(term) || 
                    song.artist.toLowerCase().includes(term) ||
                    song.album.toLowerCase().includes(term)
                );
                renderSongList(displayedSongs);
            }
        });

        // --- PLAYLIST MODAL LOGIC ---
        function openPlaylistModal() {
            modalBackdrop.classList.remove('hidden');
            setTimeout(() => {
                modalBackdrop.classList.remove('opacity-0');
                playlistModal.classList.remove('scale-95');
                document.getElementById('new-playlist-name').focus();
            }, 10);
        }

        function closePlaylistModal() {
            modalBackdrop.classList.add('opacity-0');
            playlistModal.classList.add('scale-95');
            setTimeout(() => {
                modalBackdrop.classList.add('hidden');
                document.getElementById('new-playlist-name').value = '';
            }, 300);
        }

        function createPlaylist() {
            const nameInput = document.getElementById('new-playlist-name').value.trim();
            if(!nameInput) {
                showToast("Please enter a name");
                return;
            }
            customPlaylists.push({ name: nameInput, id: 'pl_'+Date.now() });
            localStorage.setItem('noctra_playlists', JSON.stringify(customPlaylists));
            renderCustomPlaylists();
            closePlaylistModal();
            showToast(`Created playlist: ${nameInput}`);
        }

        function renderCustomPlaylists() {
            const container = document.getElementById('playlists-container');
            if(!container) return;
            
            // Remove dynamically added custom ones (keep default ones & Create New)
            document.querySelectorAll('.custom-pl').forEach(el => el.remove());

            customPlaylists.forEach(pl => {
                const el = document.createElement('div');
                el.className = 'custom-pl glass-panel p-3 md:p-4 rounded-2xl hover:bg-gray-200 dark:hover:bg-white/5 transition-all cursor-pointer group flex flex-col justify-center items-center text-center aspect-[4/5]';
                el.onclick = () => showToast(`Playing ${pl.name} (Empty)`);
                el.innerHTML = `
                    <div class="w-16 h-16 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center mb-3 shadow-lg group-hover:scale-110 transition-transform">
                        <i class="fa-solid fa-music text-white text-xl"></i>
                    </div>
                    <h4 class="font-bold text-sm md:text-base text-gray-900 dark:text-white w-full truncate px-2">${pl.name}</h4>
                    <p class="text-xs text-gray-500 mt-1">0 Tracks</p>
                `;
                // Insert after "Create New" (which is index 0)
                container.insertBefore(el, container.children[1]);
            });
        }

        // --- THEME TOGGLE ---
        themeToggle.addEventListener('click', () => {
            const html = document.documentElement;
            html.classList.toggle('dark');
            const isDark = html.classList.contains('dark');
            
            themeToggle.innerHTML = isDark ? 
                '<i class="fa-solid fa-moon text-yellow-400"></i>' : 
                '<i class="fa-solid fa-sun text-yellow-500"></i>';
                
            localStorage.setItem('noctra_theme', isDark ? 'dark' : 'light');
        });

        // --- UTILS ---
        function formatTime(seconds) {
            if (isNaN(seconds)) return "0:00";
            const mins = Math.floor(seconds / 60);
            const secs = Math.floor(seconds % 60);
            return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
        }

        let toastTimeout;
        function showToast(msg) {
            toastMsg.innerText = msg;
            toast.classList.add('show');
            clearTimeout(toastTimeout);
            toastTimeout = setTimeout(() => {
                toast.classList.remove('show');
            }, 3000);
        }

        // --- KEYBOARD SHORTCUTS ---
        window.addEventListener('keydown', (e) => {
            // Ignore if typing in search or modal inputs
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return; 
            
            switch(e.code) {
                case 'Space':
                    e.preventDefault();
                    if(audio.src) isPlaying ? pauseSong() : playSong();
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    nextSong();
                    break;
                case 'ArrowLeft':
                    e.preventDefault();
                    prevSong();
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    setVolume(audio.volume + 0.1);
                    showToast(`Volume: ${Math.round(audio.volume * 100)}%`);
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    setVolume(audio.volume - 0.1);
                    showToast(`Volume: ${Math.round(audio.volume * 100)}%`);
                    break;
                case 'KeyM':
                    e.preventDefault();
                    toggleMute();
                    break;
                case 'KeyS':
                    e.preventDefault();
                    toggleShuffle();
                    break;
                case 'KeyR':
                    e.preventDefault();
                    toggleRepeat();
                    break;
                case 'KeyF':
                    e.preventDefault();
                    if(songs[currentSongIndex]) {
                        toggleFavorite(null, songs[currentSongIndex].id);
                    }
                    break;
            }
        });

        // Boot the app
        window.addEventListener('DOMContentLoaded', init);
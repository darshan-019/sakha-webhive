
        (function() {
            const tags = document.querySelectorAll('.mood-tag[data-filter]');
            const games = document.querySelectorAll('.game-card');
            const moodIcons = document.querySelectorAll('.mood-icon');

            function filterGames(mood) {
                games.forEach(game => {
                    game.style.display = (mood === 'all' || game.dataset.mood === mood) ? 'flex' : 'none';
                });
                tags.forEach(t => {
                    t.classList.toggle('active', t.dataset.filter === mood);
                });
            }

            tags.forEach(tag => {
                tag.addEventListener('click', () => filterGames(tag.dataset.filter));
            });

            moodIcons.forEach(icon => {
                icon.addEventListener('click', () => {
                    const mood = icon.dataset.mood;
                    if (mood) filterGames(mood);
                });
            });

            filterGames('all'); // start with all visible
        })();
  
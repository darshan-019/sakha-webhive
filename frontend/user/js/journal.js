(function() {
    // ----- DATA & CONFIG -----
    const MOODS = [
        { name: 'memory', icon: 'bi-emoji-laughing-fill', label: 'memory' },
        { name: 'focus', icon: 'bi-bullseye', label: 'focus' },
        { name: 'anxious', icon: 'bi-shield-shaded', label: 'anxious' },
        { name: 'creative', icon: 'bi-palette', label: 'creative' },
        { name: 'energetic', icon: 'bi-lightning-charge-fill', label: 'energetic' },
        { name: 'tired', icon: 'bi-moon-stars-fill', label: 'tired' }
    ];

    // Default sample entries (with timestamps for streak)
    const SAMPLE_ENTRIES = [
        { id: 's1', mood: 'memory', text: 'Remembered playing in the rain as a kid. wrote about the sounds, smells...', date: '28 feb 2026', timestamp: new Date('2026-02-28').getTime(), likes: 4, comments: 2 },
        { id: 's2', mood: 'focus', text: 'Used Chroma Levels for 10min, then 3 hours of focused coding. Flow state achieved.', date: '27 feb 2026', timestamp: new Date('2026-02-27').getTime(), likes: 3, comments: 1 },
        { id: 's3', mood: 'anxious', text: 'Played Worry Bubbles for 15min. Popped 50+ worries. Felt lighter afterwards.', date: '26 feb 2026', timestamp: new Date('2026-02-26').getTime(), likes: 6, comments: 3 },
        { id: 's4', mood: 'creative', text: 'Finished a new mandala pattern with warm colors. Very meditative.', date: '25 feb 2026', timestamp: new Date('2026-02-25').getTime(), likes: 8, comments: 4 },
        { id: 's5', mood: 'energetic', text: 'Made a beat on Mood Beats – high energy! Went for a run after.', date: '24 feb 2026', timestamp: new Date('2026-02-24').getTime(), likes: 5, comments: 2 },
        { id: 's6', mood: 'tired', text: 'Played Star Catcher before bed. Slept deeply, dreamt of constellations.', date: '23 feb 2026', timestamp: new Date('2026-02-23').getTime(), likes: 7, comments: 2 }
    ];

    // State
    let entries = [];
    let selectedMood = 'memory';   // default selected mood for new entry
    let activeFilter = 'all';       // filter rail active

    // DOM elements
    const entryTextarea = document.getElementById('entry-text');
    const saveBtn = document.getElementById('save-entry-btn');
    const addImageBtn = document.getElementById('add-image-btn');
    const entriesGrid = document.getElementById('entries-grid-container');
    const moodSelectorIcons = document.getElementById('mood-selector-icons');
    const moodFilterRail = document.getElementById('mood-filter-rail');
    const trackerMiniMoods = document.getElementById('tracker-mini-moods');
    const entryCountSpan = document.getElementById('entry-count');
    const streakCountSpan = document.getElementById('streak-count');
    const entriesCountDisplay = document.getElementById('entries-count-display');
    const progressDays = document.getElementById('progress-days');
    const daysLeft = document.getElementById('days-left');
    const questBtn = document.getElementById('quest-action-btn');
    const currentDateSpan = document.getElementById('current-date');

    // Helper: format date as "1 mar 2026"
    function getFormattedToday() {
        const d = new Date();
        const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
        return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
    }

    // Set today's date
    currentDateSpan.innerHTML = `<i class="bi bi-calendar3"></i> ${getFormattedToday()}`;

    // Load entries from localStorage or use samples
    function loadEntries() {
        const stored = localStorage.getItem('journal_entries');
        if (stored) {
            try { entries = JSON.parse(stored); } catch { entries = [...SAMPLE_ENTRIES]; }
        } else {
            entries = [...SAMPLE_ENTRIES];
        }
        // ensure each entry has timestamp (if missing, attempt to parse date)
        entries = entries.map(e => {
            if (!e.timestamp && e.date) {
                const parts = e.date.split(' ');
                if (parts.length === 3) {
                    const day = parseInt(parts[0]);
                    const monthStr = parts[1].toLowerCase();
                    const year = parseInt(parts[2]);
                    const monthsMap = {jan:0, feb:1, mar:2, apr:3, may:4, jun:5, jul:6, aug:7, sep:8, oct:9, nov:10, dec:11};
                    const month = monthsMap[monthStr] || 0;
                    e.timestamp = new Date(year, month, day).getTime();
                }
            }
            return e;
        });
        renderAll();
    }

    // Save entries to localStorage
    function persistEntries() {
        localStorage.setItem('journal_entries', JSON.stringify(entries));
    }

    // Calculate consecutive streak (days in a row ending with most recent entry)
    function calculateStreak() {
        if (entries.length === 0) return 0;
        const today = new Date(); today.setHours(0,0,0,0);
        // collect unique dates from entries (normalized to midnight)
        const dateSet = new Set();
        entries.forEach(e => {
            const d = new Date(e.timestamp || new Date(e.date).getTime());
            d.setHours(0,0,0,0);
            dateSet.add(d.getTime());
        });
        const uniqueDates = Array.from(dateSet).map(ts => new Date(ts)).sort((a,b) => b - a); // descending
        if (uniqueDates.length === 0) return 0;

        let streak = 1;
        let expectedDate = new Date(uniqueDates[0]);
        expectedDate.setDate(expectedDate.getDate() - 1);

        for (let i = 1; i < uniqueDates.length; i++) {
            const d = uniqueDates[i];
            if (d.getTime() === expectedDate.getTime()) {
                streak++;
                expectedDate.setDate(expectedDate.getDate() - 1);
            } else {
                break; // gap found
            }
        }
        return streak;
    }

    // Update stats and weekly quest UI
    function updateStats() {
        const count = entries.length;
        entryCountSpan.innerHTML = `<i class="bi bi-book"></i> ${count} entries`;
        entriesCountDisplay.innerText = `${count} entries`;
        const streak = calculateStreak();
        streakCountSpan.innerHTML = `<i class="bi bi-fire"></i> ${streak} day streak`;

        // ---- Weekly quest logic (6 days in a row) ----
        const questProgress = Math.min(streak, 6);
        progressDays.innerHTML = `<i class="bi bi-pie-chart-fill"></i> ${questProgress}/6 days`;

        if (streak >= 6) {
            daysLeft.innerHTML = `<i class="bi bi-check-circle-fill"></i> Completed!`;
            questBtn.innerHTML = `<i class="bi bi-gift-fill"></i> claim summary`;
            // Attach reward action
            questBtn.onclick = (e) => {
                e.preventDefault();
                alert('✨ Your reflective summary: You’ve written for 6 days in a row! Your consistency shows dedication to mindfulness. Keep the momentum going!');
            };
        } else {
            const needed = 6 - streak;
            daysLeft.innerHTML = `<i class="bi bi-calendar-check-fill"></i> ${needed} more day${needed !== 1 ? 's' : ''} needed`;
            questBtn.innerHTML = `<i class="bi bi-bar-chart-fill"></i> view progress`;
            questBtn.onclick = (e) => {
                e.preventDefault();
                if (needed === 0) {
                    alert('You have already completed the quest! Click "claim summary" to get your reward.');
                } else {
                    alert(`You need to write for ${needed} more consecutive day${needed !== 1 ? 's' : ''} to complete the weekly quest.`);
                }
            };
        }
    }

    // Render entries grid (with optional filter)
    function renderEntries(filterMood = activeFilter) {
        let filtered = entries;
        if (filterMood !== 'all') {
            filtered = entries.filter(e => e.mood === filterMood);
        }
        // sort by date descending (most recent first)
        filtered.sort((a,b) => (b.timestamp || 0) - (a.timestamp || 0));

        if (filtered.length === 0) {
            entriesGrid.innerHTML = `<div class="empty-entries"><i class="bi bi-journal-x"></i> No entries yet. Write your first thought above!</div>`;
            return;
        }

        let html = '';
        filtered.forEach(entry => {
            const moodObj = MOODS.find(m => m.name === entry.mood) || MOODS[0];
            const preview = entry.text.length > 80 ? entry.text.substring(0,80) + '…' : entry.text;
            const title = entry.text.split(' ').slice(0,4).join(' ') || 'my entry';
            html += `
                <div class="journal-item" data-mood="${entry.mood}">
                    <span class="item-mood"><i class="${moodObj.icon}"></i> ${entry.mood}</span>
                    <h4>${title}</h4>
                    <div class="item-date"><i class="bi bi-calendar3"></i> ${entry.date || ''}</div>
                    <div class="item-preview">${preview}</div>
                    <div class="item-footer">
                        <span><i class="bi bi-heart"></i> ${entry.likes || 0}</span>
                        <span><i class="bi bi-chat"></i> ${entry.comments || 0} comments</span>
                    </div>
                </div>
            `;
        });
        entriesGrid.innerHTML = html;
    }

    // Render mood selector, filter rail, mini tracker
    function renderMoodUI() {
        // Mood selector icons (today's entry)
        let selectorHtml = '';
        MOODS.forEach(mood => {
            const selectedClass = (selectedMood === mood.name) ? 'selected' : '';
            selectorHtml += `<span class="mood-icon ${selectedClass}" data-mood="${mood.name}"><i class="${mood.icon}"></i></span>`;
        });
        moodSelectorIcons.innerHTML = selectorHtml;

        // Filter rail (including "all")
        let filterHtml = `
            <span class="mood-filter ${activeFilter === 'all' ? 'active' : ''}" data-filter="all">
                <i class="bi bi-grid-3x3-gap-fill"></i> all
            </span>
        `;
        MOODS.forEach(mood => {
            filterHtml += `
                <span class="mood-filter ${activeFilter === mood.name ? 'active' : ''}" data-filter="${mood.name}">
                    <i class="${mood.icon}"></i> ${mood.label}
                </span>
            `;
        });
        moodFilterRail.innerHTML = filterHtml;

        // Mini tracker moods (click to filter)
        let trackerHtml = '';
        MOODS.forEach(mood => {
            trackerHtml += `<span class="tracker-mood" data-filter="${mood.name}"><i class="${mood.icon}"></i></span>`;
        });
        trackerMiniMoods.innerHTML = trackerHtml;
    }

    // Attach event listeners
    function attachEvents() {
        // Mood selector click
        moodSelectorIcons.addEventListener('click', (e) => {
            const target = e.target.closest('.mood-icon');
            if (!target) return;
            const mood = target.dataset.mood;
            if (!mood) return;
            selectedMood = mood;
            // update UI
            document.querySelectorAll('.mood-icon').forEach(el => el.classList.remove('selected'));
            target.classList.add('selected');
        });

        // Filter rail click (delegation)
        moodFilterRail.addEventListener('click', (e) => {
            const filter = e.target.closest('.mood-filter');
            if (!filter) return;
            const filterVal = filter.dataset.filter;
            if (!filterVal) return;
            activeFilter = filterVal;
            // update active class
            document.querySelectorAll('.mood-filter').forEach(el => el.classList.remove('active'));
            filter.classList.add('active');
            renderEntries(activeFilter);
        });

        // Mini tracker clicks (filter)
        trackerMiniMoods.addEventListener('click', (e) => {
            const moodSpan = e.target.closest('.tracker-mood');
            if (!moodSpan) return;
            const filter = moodSpan.dataset.filter;
            if (!filter) return;
            activeFilter = filter;
            // update filter rail active
            renderMoodUI(); // re-render to sync active classes
            renderEntries(activeFilter);
        });

        // Save entry
        saveBtn.addEventListener('click', () => {
            const text = entryTextarea.value.trim();
            if (!text) {
                alert('Please write something before saving.');
                return;
            }
            const today = new Date();
            const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
            const dateStr = `${today.getDate()} ${months[today.getMonth()]} ${today.getFullYear()}`;
            const timestamp = today.getTime();
            const newEntry = {
                id: 'e' + Date.now() + Math.random().toString(36).substr(2, 4),
                mood: selectedMood,
                text: text,
                date: dateStr,
                timestamp: timestamp,
                likes: 0,
                comments: 0
            };
            entries.push(newEntry);
            persistEntries();
            // clear textarea
            entryTextarea.value = '';
            // re-render with current filter
            renderEntries(activeFilter);
            updateStats(); // updates quest and streak
        });

        // Add image button (placeholder)
        addImageBtn.addEventListener('click', () => {
            alert('Image upload coming soon! For now, just enjoy writing.');
        });
    }

    // Initial render
    function renderAll() {
        renderMoodUI();
        renderEntries(activeFilter);
        updateStats();
    }

    // Bootstrap
    loadEntries();
    attachEvents();

    // Expose for debugging (optional)
    window.journalEntries = entries;
})();
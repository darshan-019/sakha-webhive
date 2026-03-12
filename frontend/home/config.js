const SAKHA_CONFIG = {
    appName: 'Sakha',
    appVersion: '4.0',
    appTagline: 'Mental Health Support for Indian Youth',
    apiBase: (window.location.search.includes('api=') && new URLSearchParams(window.location.search).get('api')) || 'http://localhost:5000/api',

    crisisHelplines: [
        { name: 'AASRA',               phone: '91529 87821',  availability: '24/7' },
        { name: 'Vandrevala Foundation', phone: '1860 266 2345', availability: '24/7' },
        { name: 'iCall',               phone: '91529 87821',  availability: '24/7' }
    ],

    storage: {
        userId:          'sakha_user_id',
        userSession:     'sakha_user_session',
        currentPage:     'sakha_current_page',
        userPreferences: 'sakha_user_preferences',
        moodHistory:     'sakha_mood_history',
        gameProgress:    'sakha_game_progress'
    }
};

window.SAKHA_CONFIG = SAKHA_CONFIG;

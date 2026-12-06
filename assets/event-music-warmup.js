(function () {
    const apiUrl = 'https://open.spotify.com/embed/iframe-api/v1';
    for (const origin of ['https://open.spotify.com', 'https://embed-cdn.spotifycdn.com', 'https://p.scdn.co']) {
        const link = document.createElement('link');
        link.rel = 'preconnect';
        link.href = origin;
        link.crossOrigin = 'anonymous';
        document.head.appendChild(link);
    }
    const previous = window.onSpotifyIframeApiReady;
    window.onSpotifyIframeApiReady = api => {
        window.eventSpotifyApi = api;
        if (typeof previous === 'function') previous(api);
    };
    if (!document.querySelector('script[src="' + apiUrl + '"]')) {
        const script = document.createElement('script');
        script.src = apiUrl;
        script.async = true;
        script.addEventListener('error', () => script.remove(), {once:true});
        document.head.appendChild(script);
    }
})();

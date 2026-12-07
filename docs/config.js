// Sur GitHub Pages, la page appelle le serveur ci-dessous. Ailleurs (serveur Node), même origine.
window.API_BASE = location.hostname.endsWith('github.io') ? 'https://restomatic-restomatic.preview.moncompanion.cloud' : '';

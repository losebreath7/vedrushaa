(() => {
  const note = document.getElementById('cookie-note');
  try {
    if (document.cookie.split(';').some(c => c.trim() === 'vedrushaa_notice=seen')) return;
  } catch { /* Browser storage disabled. */ }
  note.hidden = false;
  note.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    note.hidden = true;
    if (button.value === 'remember') {
      try {
        document.cookie = 'vedrushaa_notice=seen; Path=/; Max-Age=15552000; SameSite=Lax' +
          (location.protocol === 'https:' ? '; Secure' : '');
      } catch { /* The notice stays closed for this page view. */ }
    }
  });
})();

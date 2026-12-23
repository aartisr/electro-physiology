try {
  if (localStorage.getItem('electro-physiology-research-theme') === 'night') {
    document.documentElement.setAttribute('data-research-theme', 'night')
  }
} catch {
  // Storage may be unavailable; the default Paper palette remains readable.
}

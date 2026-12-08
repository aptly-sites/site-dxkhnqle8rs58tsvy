import {mountCityGuideNav} from './boardui-filters.js?v=city-section-menu-1';

const root = document.getElementById('stockbridge-guide-nav');
if (root) {
  const sections = [...root.querySelectorAll('.city-guide-links a')].map(link => ({
    id: link.hash.slice(1),
    label: link.textContent
  }));
  const currentRoute = root.querySelector('.guide-current-city').getAttribute('href');
  const alabama = document.documentElement.dataset.market === 'alabama';
  const shortcutIds = ['local-rentals', 'living', 'attractions', 'rental-analysis', 'owners'];

  try {
    const cities = alabama ? [
      {name: 'Montgomery', route: '/montgomery-property-management/'},
      {name: 'Prattville', route: '/prattville-property-management/'}
    ] : await fetch('/data/georgia-cities.json').then(response => response.ok ? response.json() : null);

    if (Array.isArray(cities)) mountCityGuideNav(root, {sections, cities, currentRoute, shortcutIds});
  } catch {
    // Keep the static section links available if the city directory cannot load.
  }
}

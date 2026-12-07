'use strict';
(() => {
  const regions = {
    najd: {
      arabic: 'نجد',
      image: 'diriyah.webp',
      alt: 'Najdi earthen architecture in Diriyah',
      caption: 'Diriyah · Najd',
      kicker: 'THE CENTRAL HEARTLAND',
      title: 'Earth, geometry, and an open door.',
      description: 'Start with Diriyah’s earthen buildings and the geometric details of Najdi architecture. At-Turaif tells one chapter of the Saudi story through walls, palaces, and the landscape around them.',
      details: ['Najdi earthen architecture', 'The historic district of At-Turaif', 'Geometric decoration'],
      source: 'https://whc.unesco.org/en/list/1329/'
    },
    hijaz: {
      arabic: 'الحجاز',
      image: 'jeddah.webp',
      alt: 'A busy lane and traditional buildings in Historic Jeddah',
      caption: 'Historic Jeddah · Hijaz',
      kicker: 'STORIES FROM THE RED SEA',
      title: 'A meeting place of people and ideas.',
      description: 'In Historic Jeddah, coral-stone buildings and wooden roshan windows tell of a city shaped by Red Sea trade and pilgrimage. Its lanes hold a different architectural language from the earthen towns of Najd.',
      details: ['Historic Jeddah, Al-Balad', 'Wooden roshan windows', 'Red Sea trade and pilgrimage'],
      source: 'https://whc.unesco.org/en/list/1361/'
    },
    ahsa: {
      arabic: 'الأحساء',
      image: 'ahsa.webp',
      alt: 'Date palms and greenery in Hofuf, Al-Ahsa',
      caption: 'Hofuf · Al-Ahsa',
      kicker: 'THE OASIS OF THE EAST',
      title: 'Life, grown around the oasis.',
      description: 'Al-Ahsa’s story runs through palm gardens, springs, canals, and generations of settlement. Its oasis landscape offers another way to understand Saudi heritage: through the relationship between water, cultivation, and everyday life.',
      details: ['Date-palm gardens', 'Springs and irrigation channels', 'An evolving cultural landscape'],
      source: 'https://whc.unesco.org/en/list/1563/'
    },
    asir: {
      arabic: 'عسير',
      image: 'asir.webp',
      alt: 'Colorful geometric interior decoration in a heritage building in Rijal Almaa, Asir',
      caption: 'Rijal Almaa · Asir',
      kicker: 'COLOR, CRAFT & A WELCOME',
      title: 'A welcome written in color.',
      description: 'Al-Qatt Al-Asiri is an interior wall-painting tradition associated with the women of Asir. Its geometric compositions turn rooms for receiving guests into expressions of skill, identity, and a family’s pride in welcoming visitors.',
      details: ['Al-Qatt Al-Asiri', 'Women’s artistic knowledge', 'The guest room as a place of welcome'],
      source: 'https://ich.unesco.org/en/decisions/12.COM/11.B.27'
    }
  };

  const tabs = [...document.querySelectorAll('[data-region][role="tab"]')];
  const panel = document.getElementById('region-panel');
  if (!panel || !tabs.length) return;

  function selectRegion(key, moveFocus = false) {
    const region = regions[key];
    if (!region) return;
    for (const tab of tabs) {
      const selected = tab.dataset.region === key;
      tab.classList.toggle('active', selected);
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected && moveFocus) tab.focus();
    }
    panel.setAttribute('aria-labelledby', `region-tab-${key}`);
    panel.dataset.region = key;
    const image = document.getElementById('region-image');
    image.src = `./assets/${region.image}`;
    image.alt = region.alt;
    document.getElementById('region-image-caption').textContent = region.caption;
    document.getElementById('region-image-arabic').textContent = region.arabic;
    document.getElementById('region-kicker').textContent = region.kicker;
    document.getElementById('region-title').textContent = region.title;
    document.getElementById('region-description').textContent = region.description;
    document.getElementById('region-source').href = region.source;
    const list = document.getElementById('region-details');
    list.replaceChildren(...region.details.map(text => {
      const item = document.createElement('li');
      item.textContent = text;
      return item;
    }));
  }

  for (const tab of tabs) tab.addEventListener('click', () => selectRegion(tab.dataset.region));
  document.querySelector('.region-tabs').addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const current = tabs.indexOf(document.activeElement);
    if (current < 0) return;
    event.preventDefault();
    let next = current;
    if (event.key === 'ArrowLeft') next = (current - 1 + tabs.length) % tabs.length;
    if (event.key === 'ArrowRight') next = (current + 1) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    selectRegion(tabs[next].dataset.region, true);
  });

  document.addEventListener('keydown', event => {
    const header = document.getElementById('header');
    if (event.key !== 'Escape' || !header.classList.contains('menu-open')) return;
    header.classList.remove('menu-open');
    const button = document.getElementById('menu-trigger');
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-label', 'Open menu');
    button.focus();
  });
})();

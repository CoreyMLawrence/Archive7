document.addEventListener('DOMContentLoaded', function () {
  initLogoCarousel();
});

function initLogoCarousel() {
  const logoRows = document.querySelectorAll('.logo-scroll-wrapper');
  if (!logoRows.length) return;

  // Load logos with progressive rendering
  loadAndRenderLogos();

  async function loadAndRenderLogos() {
    try {
      const logos = await fetchLogos();
      if (!logos.length) return;

      renderLogoRows(logos);
      setupInfiniteScroll();
      setupViewportObserver();
    } catch (error) {
      console.error('Logo loading failed:', error);
    }
  }

  async function fetchLogos() {
    /*
    try {
      // Try direct directory listing (server must allow this)
      const response = await fetch('../customer-logos/');
      if (!response.ok) throw new Error('Directory listing not allowed');

      const text = await response.text();
      const parser = new DOMParser();
      const doc = parser.parseFromString(text, 'text/html');
      return Array.from(
        doc.querySelectorAll(
          'a[href$=".svg"], a[href$=".png"], a[href$=".webp"]'
        )
      )
        .map((a) => a.href.split('/').pop())
        .filter((name) => name !== '');
    } catch (error) {
      console.error('Falling back to hardcoded list:', error);
      // Comprehensive hardcoded list of filenames as fallback
      return [
        '7 eleven.svg',
        'ace hardware.svg',
        'AG_SiteLogo.svg',
        'ALDI .svg',
        'Amazon_Logo.svg',
        'anytime fitness.svg',
        'arvest bank.svg',
        'at&t.svg',
        'AutoZone.svg',
        'bank of america.svg',
        "BJ's .svg",
        'Buffalo Wild Wings.svg',
        'burger king.svg',
        'capital one bank.svg',
        'caseys.svg',
        'chase bank.svg',
        'Chase.svg',
        'chick-fil-a.svg',
        'Chipotle.svg',
        'Circle K.svg',
        'compass icon - Copy.svg',
        'Costco.svg',
        "Culver's.svg",
        'Dairy Queen.svg',
        "Denny's.svg",
        'Dollar Tree.svg',
        "Domino's .svg",
        'Dutch Bros svg.svg',
        'einstein bros bagels.svg',
        'extra space storage.svg',
        'ExxonMobil.svg',
        'Family Dollar.svg',
        'FedEx (megancallicoat@ashtongray.com).svg',
        'firestone-4.svg',
        "Freddy's .svg",
        'fresh by brookshire.svg',
        'Frost_Bank_logo.svg',
        'great clips.svg',
        'Gucci.svg',
        'H-E-B.svg',
        'HBO_logo.svg',
        'Holiday Inn.svg',
        'ihop.svg',
        'IKEA.svg',
        'Jack In The Box.svg',
        'Jersey Mikes.svg',
        'La Quinta.svg',
        'Louis Vuitton.svg',
        "Lowe's_Logo.svg",
        'Lululemon svg.svg',
        "McDonald's.svg",
        'midas.svg',
        "Moe's.svg",
        'NorthCompass.svg',
        "O'Reilly Auto Parts.svg",
        'oncue.svg',
        'Panera Bread.svg',
        'papa murphys.svg',
        'petco.svg',
        'Pizza Hut.svg',
        'popeyes.svg',
        'public storage.svg',
        'Publix.svg',
        'Publixsvg.svg',
        'salad and go.webp',
        'sams club.svg',
        "Schlotzsky's.svg",
        'Shell.svg',
        'sonic.svg',
        'sports clips.svg',
        'Starbucks.svg',
        'Subway.svg',
        'summer moon.png',
        'Taco Bell.svg',
        'Target.svg',
        'The Cheesecake Factory.svg',
        'The Home Depot.svg',
        'Tim Horton.svg',
        'Tropical Smoothie .svg',
        'valero-energy-logo-2.svg',
        'Walgreens copy.svg',
        'Walgreens.svg',
        'walmart-logo.svg',
        "Wendy's.svg",
        'whataburger.svg',
        'which which.svg',
        'whole foods.svg',
        'wingstop.svg',
        'YMCAsvg.svg',
        'zaxbys.svg',
      ];
    }
    */

    // Use fallback list
    return [
      '7 eleven.svg',
      'ace hardware.svg',
      'AG_SiteLogo.svg',
      'ALDI .svg',
      'Amazon_Logo.svg',
      'anytime fitness.svg',
      'arvest bank.svg',
      'at&t.svg',
      'AutoZone.svg',
      'bank of america.svg',
      "BJ's .svg",
      'Buffalo Wild Wings.svg',
      'burger king.svg',
      'capital one bank.svg',
      'caseys.svg',
      'chase bank.svg',
      'Chase.svg',
      'chick-fil-a.svg',
      'Chipotle.svg',
      'Circle K.svg',
      'compass icon - Copy.svg',
      'Costco.svg',
      "Culver's.svg",
      'Dairy Queen.svg',
      "Denny's.svg",
      'Dollar Tree.svg',
      "Domino's .svg",
      'Dutch Bros svg.svg',
      'einstein bros bagels.svg',
      'extra space storage.svg',
      'ExxonMobil.svg',
      'Family Dollar.svg',
      'FedEx (megancallicoat@ashtongray.com).svg',
      'firestone-4.svg',
      "Freddy's .svg",
      'fresh by brookshire.svg',
      'Frost_Bank_logo.svg',
      'great clips.svg',
      'Gucci.svg',
      'H-E-B.svg',
      'HBO_logo.svg',
      'Holiday Inn.svg',
      'ihop.svg',
      'IKEA.svg',
      'Jack In The Box.svg',
      'Jersey Mikes.svg',
      'La Quinta.svg',
      'Louis Vuitton.svg',
      "Lowe's_Logo.svg",
      'Lululemon svg.svg',
      "McDonald's.svg",
      'midas.svg',
      "Moe's.svg",
      'NorthCompass.svg',
      "O'Reilly Auto Parts.svg",
      'oncue.svg',
      'Panera Bread.svg',
      'papa murphys.svg',
      'petco.svg',
      'Pizza Hut.svg',
      'popeyes.svg',
      'public storage.svg',
      'Publix.svg',
      'Publixsvg.svg',
      'salad and go.webp',
      'sams club.svg',
      "Schlotzsky's.svg",
      'Shell.svg',
      'sonic.svg',
      'sports clips.svg',
      'Starbucks.svg',
      'Subway.svg',
      'summer moon.png',
      'Taco Bell.svg',
      'Target.svg',
      'The Cheesecake Factory.svg',
      'The Home Depot.svg',
      'Tim Horton.svg',
      'Tropical Smoothie .svg',
      'valero-energy-logo-2.svg',
      'Walgreens copy.svg',
      'Walgreens.svg',
      'walmart-logo.svg',
      "Wendy's.svg",
      'whataburger.svg',
      'which which.svg',
      'whole foods.svg',
      'wingstop.svg',
      'YMCAsvg.svg',
      'zaxbys.svg',
    ];
  }

  function renderLogoRows(logos) {
    // Evenly split logos
    const half = Math.ceil(logos.length / 2);
    const topLogos = logos.slice(0, half);
    const bottomLogos = logos.slice(half);

    // Clear both rows
    document.querySelector(
      '.logo-row.scroll-right .logo-scroll-wrapper'
    ).innerHTML = '';
    document.querySelector(
      '.logo-row.scroll-left .logo-scroll-wrapper'
    ).innerHTML = '';

    // Populate top row
    topLogos.forEach((file) => {
      createLogoCard(
        document.querySelector('.logo-row.scroll-right .logo-scroll-wrapper'),
        file
      );
    });

    // Populate bottom row
    bottomLogos.forEach((file) => {
      createLogoCard(
        document.querySelector('.logo-row.scroll-left .logo-scroll-wrapper'),
        file
      );
    });
  }

  function createLogoCard(row, filename) {
    const img = new Image();

    // Decode first (in case the filename already contains encoded characters)
    // then encode properly to handle spaces and special characters
    const decodedFilename = decodeURIComponent(filename);
    img.src = '/customer-logos/' + encodeURIComponent(decodedFilename);

    // Also clean up the alt text
    img.alt =
      (decodedFilename.replace('.svg', '').replace(/%20/g, ' ') || 'Client') +
      ' logo';

    Object.assign(img.style, {
      maxWidth: '100%',
      height: 'auto',
      opacity: 0,
      transition: 'opacity 0.3s',
    });

    img.onload = () => {
      // Only create the card when the image is ready
      const card = document.createElement('div');
      card.className = 'logo-card';
      card.appendChild(img);
      row.appendChild(card);
      img.style.opacity = '1'; // Ensure the logo is fully visible
    };
    img.onerror = () => {
      console.error(`Failed to load logo: ${filename}`);
    };
  }

  function splitLogos(array, chunks) {
    const chunkSize = Math.ceil(array.length / chunks);
    return Array(chunks)
      .fill()
      .map((_, i) => array.slice(i * chunkSize, (i + 1) * chunkSize));
  }

  function setupInfiniteScroll() {
    logoRows.forEach((row) => {
      const clones = Array.from(row.children).map((child) =>
        child.cloneNode(true)
      );
      clones.forEach((clone) => row.appendChild(clone));
    });
  }

  function setupViewportObserver() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.style.animationPlayState = entry.isIntersecting
            ? 'running'
            : 'paused';
        });
      },
      { threshold: 0.1 }
    );

    logoRows.forEach((row) => observer.observe(row.parentElement));
  }
}

/*
  ВСЁ СОДЕРЖИМОЕ САЙТА — ЗДЕСЬ.
  Поменять картинку: замени путь в `src` (путь внутри репозитория wndrboii/portfolio
  или полный https://-адрес, или локальный файл вида 'assets/moya-rabota.jpg').
  Убрать работу: удали её строку { ... }. Переставить: перенеси строку.
  title — название, meta — инструменты/формат, text — описание (пока пусто, напишем позже).
*/
const BASE = 'https://raw.githubusercontent.com/wndrboii/portfolio/HEAD/';

window.GRAPHICS = [
  {
    id: '3d', kicker: '01', title: '3D & Motion', layout: 'masonry',
    feature: { type: 'video', src: 'graphics/motion/blessed-loop.mp4', poster: 'graphics/motion/blessed-loop-preview.jpg', title: 'Blessed — 3D type loop', meta: 'Blender · animation', text: { en: 'A looping animation of the BLESSED scene: dark metal letters, braided chains and ropes, lilac crystals on a lavender backdrop.', pl: 'Zapętlona animacja sceny BLESSED: ciemne metalowe litery, pleciony łańcuch i liny oraz liliowe kryształy na lawendowym tle.' } },
    items: [
      { src: 'graphics/3d-render/eye.jpg', title: 'Eye', meta: 'Blender · render', text: { en: 'An eyeball with red veins on black, tangled in thin white cables as if plugged into a machine. Dark bio-tech mood.', pl: 'Gałka oczna z czerwonymi żyłkami na czarnym tle, oplątana cienkimi białymi kablami, jakby podłączona do maszyny. Mroczny klimat bio-tech.' } },
      { src: 'graphics/3d-render/any-for-flue.jpg', title: 'Any for flue', meta: 'Blender · render', text: { en: 'Inflated yellow letters spelling ANY FOR FLUE on a bed of lilac flowers. Soft plastic, balloon-like and playful.', pl: 'Nadmuchane żółte litery ANY FOR FLUE na dywanie z liliowych kwiatów. Miękki plastik, trochę jak balon, i sporo zabawy.' } },
      { src: 'graphics/3d-render/merci-type.jpg', title: 'Merci', meta: '3D typography', text: { en: 'A melted chrome-blue MERCI floats above green grass under a cloudy sky. Surreal, with a Y2K feel.', pl: 'Roztopiony, chromowo-niebieski napis MERCI unosi się nad zieloną trawą pod zachmurzonym niebem. Surrealizm w klimacie Y2K.' } },
      { type: 'video', src: 'graphics/motion/particles-loop.mp4', poster: 'graphics/motion/particles-loop-preview.jpg', title: 'Particles', meta: 'Blender · simulation loop', text: { en: 'Pink cubes scatter around a figure lit by a blue glow on black. A particle simulation, rendered as a loop.', pl: 'Różowe sześciany rozsypują się wokół postaci w niebieskiej poświacie, na czarnym tle. Symulacja cząsteczek zapętlona w animację.' } },
      { src: 'graphics/3d-render/chrome-light.jpg', title: 'Chrome light', meta: 'Material study', text: { en: 'A monochrome study of reflections, curved chrome shapes and snowflakes on black. Cold, wintry, a bit like jewellery.', pl: 'Monochromatyczne studium odbić: wygięte chromowane formy i płatki śniegu na czerni. Zimno, zimowo, trochę jak biżuteria.' } },
      { src: 'graphics/3d-render/jellyfish.jpg', title: 'Jellyfish', meta: 'Blender · render', text: { en: 'Translucent jellyfish and glass 3D letters underwater, all in blue. The subject is the material: glass and jelly.', pl: 'Półprzezroczyste meduzy i szklane litery 3D pod wodą, całość w błękitach. Główny temat to materiał: szkło i galaretka.' } },
      { src: 'graphics/3d-render/blessed.jpg', title: 'Blessed', meta: '3D typography', text: { en: 'Dark metal BLESSED lettering on lavender, ringed by braided chains, ropes and lilac crystals. The still version of the looped scene.', pl: 'Ciemny, metalowy napis BLESSED na lawendowym tle, otoczony splecionymi łańcuchami, linami i liliowymi kryształami. Kadr z zapętlonej sceny.' } },
    ],
  },
  {
    id: 'cleversan', kicker: '02 · Internship, 2025', title: 'Cleversan Games — Steam', layout: 'sticky', glass: true,
    lead: { en: 'Steam sale campaigns for Cleversan Games, made without AI.', pl: 'Kampanie wyprzedażowe na Steam dla Cleversan Games, bez użycia AI.' },
    intro: { en: 'A full set per sale in one visual style: header, capsule, Steam front-page banner, mobile. No AI, only Figma, Photoshop and Illustrator. Full creative freedom, every design approved.', pl: 'Komplet na każdą wyprzedaż w jednym stylu: nagłówek, kapsuła, baner na stronie głównej Steam i wersje mobilne. Bez AI, tylko Figma, Photoshop i Illustrator. Pełna swoboda twórcza, każda praca zaakceptowana.' },
    items: [
      { src: 'graphics/game-marketing-cleversan/summer-sale-clouds.jpg', title: 'Summer Sale — Clouds', meta: 'Steam banner', text: { en: 'Summer Sale banner in the cloud theme. Each sale got its own set in a single style, and this is one piece of it.', pl: 'Baner Summer Sale w motywie chmur. Każda wyprzedaż dostawała własny komplet w jednym stylu, a to jedna z jego części.' } },
      { src: 'graphics/game-marketing-cleversan/summer-sale-neo.jpg', title: 'Summer Sale — Neo', meta: 'Steam banner', text: { en: 'Summer Sale in the Neo variant. Made for simulator players; the audience analysis held up, so it went through without revisions.', pl: 'Summer Sale w wariancie Neo. Projekt dla graczy symulatorów: analiza odbiorców się sprawdziła i baner przeszedł bez poprawek.' } },
      { src: 'graphics/game-marketing-cleversan/fmw-soundtrack-sale-wide.jpg', title: 'FMW + Soundtrack Sale', meta: 'Wide header', text: { en: 'Wide header for the FMW and soundtrack sale. The header is the top piece of a campaign set; capsule and mobile versions follow.', pl: 'Szeroki nagłówek na wyprzedaż FMW z soundtrackiem. Nagłówek otwiera komplet kampanii, do którego dochodzą kapsuła i wersje mobilne.' } },
      { src: 'graphics/game-marketing-cleversan/fm18-brewing-big-sale.jpg', title: 'FM 2018 Brewing — Big Sale', meta: 'Steam banner', text: { en: 'Big Sale banner for FM 2018 Brewing. Banners like this announced a discount for a set period, for example the 5th to the 10th.', pl: 'Baner Big Sale dla FM 2018 Brewing. Takie banery ogłaszały zniżkę na określony czas, na przykład od 5. do 10. dnia miesiąca.' } },
    ],
  },
  {
    id: 'branding', kicker: '03', title: 'Branding', layout: 'masonry',
    items: [
      { src: 'graphics/branding/hookah-house/tshirt-mascot.jpg', title: 'Hookah House', meta: 'Mascot · merch', text: { en: 'Merch idea for Hookah House: a T-shirt with a skull mascot. The client did not pick this concept proposal.', pl: 'Pomysł na merch dla Hookah House: koszulka z czaszką jako maskotką. Klient nie wybrał tej propozycji.' } },
      { src: 'graphics/branding/tip-top/poster-main.jpg', title: 'TIP TOP', meta: 'Poster', text: { en: 'Poster for TIP TOP, a barbershop. Fully prepared for print in Photoshop.', pl: 'Plakat dla TIP TOP, barbershopu. Całość przygotowana do druku w Photoshopie.' } },
      { src: 'graphics/branding/chuvachki/chrome-logo.jpg', title: 'Chuvachki', meta: 'Chrome wordmark', text: { en: 'A chrome 3D wordmark for Chuvachki, with a polished metal finish.', pl: 'Chromowy wordmark Chuvachki w 3D, z polerowanym, metalicznym wykończeniem.' } },
      { src: 'graphics/branding/hookah-house/stationery-mockup.jpg', title: 'Hookah House', meta: 'Stationery', text: { en: 'Stationery mockup for Hookah House. A real venue, now closed; the project stays in the portfolio.', pl: 'Makieta papeterii dla Hookah House. To był prawdziwy lokal, dziś już zamknięty, a projekt został w portfolio.' } },
      { src: 'graphics/branding/tip-top/poster-dark.jpg', title: 'TIP TOP', meta: 'Poster, dark', text: { en: 'Dark version of the TIP TOP poster. Same barbershop, a moodier look.', pl: 'Ciemna wersja plakatu TIP TOP. Ten sam barbershop, bardziej nastrojowy wygląd.' } },
      { src: 'graphics/branding/hookah-house/logo-variants.jpg', title: 'Hookah House', meta: 'Logo variants', text: { en: 'Logo variants for Hookah House, a real client. The work also covered typography.', pl: 'Warianty logo Hookah House, prawdziwego klienta. W projekcie była też praca z typografią.' } },
      { src: 'graphics/branding/komfa/catalog.jpg', title: 'Komfa', meta: 'Catalogue layout', text: { en: 'Furniture catalogue layout for Komfa, a self-initiated project.', pl: 'Skład katalogu mebli dla Komfa. Projekt własny, z inicjatywy autora.' } },
      { src: 'graphics/branding/tip-top/poster-stylish.jpg', title: 'TIP TOP', meta: 'Poster', text: { en: 'A third poster option for the barbershop TIP TOP, in its own style. The set was built to print.', pl: 'Trzecia wersja plakatu dla barbershopu TIP TOP, w innym stylu. Cały zestaw jest gotowy do druku.' } },
    ],
  },
];

const REPO = 'https://github.com/wndrboii/portfolio/tree/HEAD/';
window.IT = [
  { wide: true, tag: 'QA · Playwright · GitHub Issues', title: 'Testing this website', text: 'Test plan, automated end-to-end tests and bug reports for the site you are looking at. Coming with the build.', link: '' },
  { tag: 'C++ · data structures', title: 'BST vs Splay tree', text: 'Word counting in large texts; comparing a plain binary search tree with a self-balancing splay tree.', link: 'it/cpp-data-structures/bst-vs-splay-tree' },
  { tag: 'C++ · ~1200 lines', title: '2-3-4 tree', text: 'Full implementation of a 2-3-4 tree with insertion and node splitting.', link: 'it/cpp-data-structures/tree-234' },
  { tag: 'C++ · OOP', title: 'Sznur — big numbers', text: 'Adding and subtracting arbitrarily large numbers on a doubly linked list with operator overloading.', link: 'it/cpp-data-structures/sznur-doubly-linked-list' },
  { tag: 'C++ · algorithms', title: 'Sorting lab', text: 'Quicksort (classic, random pivot, median-of-3, median-of-medians), mergesort, counting sort.', link: 'it/cpp-data-structures/sorting' },
  { tag: 'Python · graphs', title: 'Graph & string algorithms', text: 'Kruskal, Prim, Floyd–Warshall with path reconstruction, hash tables, Sunday search, LCS.', link: 'it/python-algorithms' },
  { tag: 'HTML · CSS · jQuery', title: 'Interactive map', text: 'Clickable map of the districts of the Łódź Voivodeship.', link: 'it/web/z4-interactive-map' },
  { tag: 'Bash · Linux', title: 'Shell scripts', text: 'Small system utilities: processes, logins, disk usage of own files.', link: 'it/linux-bash' },
];

window.resolveSrc = (p) => (/^(https?:|assets\/|\.\/|\/)/.test(p) ? p : BASE + p);
window.repoLink = (p) => (p ? REPO + p : '');

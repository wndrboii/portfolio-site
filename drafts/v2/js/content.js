/*
  ВСЁ СОДЕРЖИМОЕ САЙТА — ЗДЕСЬ.
  IT: code — фрагмент настоящего файла из репозитория (link — папка проекта в wndrboii/portfolio).
  Поменять картинку: положи файл в assets/ и замени путь в `src`; `size` — ширина и высота файла в пикселях
  (браузер заранее оставляет место, страница не прыгает). Рядом с .jpg/.png должен лежать .avif с тем же именем:
  sips -s format avif -s formatOptions 60 rabota.jpg --out rabota.avif
  Ширина и высота — чётные числа: AVIF с нечётной стороной Chrome показывает пустым. Проверка: python3 tools/qa/run.py
  У видео нужен `poster` — первый кадр, он виден, пока файл грузится.
  Убрать работу: удали её строку { ... }. Переставить: перенеси строку.
  title — название, meta — инструменты/формат, text — описание.
  accent (только 3D) — цвет света, который светит снизу страницы, пока работа на экране. Без accent фон чёрный.
*/
window.GRAPHICS = [
  {
    id: 'cleversan', kicker: '01', title: 'Cleversan Games — Steam', short: 'Steam', layout: 'deck', cloud: 'assets/steam/cloud-summer-sale.png',
    task: { meta: { en: '2025 · Internship, graphic designer · Figma, Photoshop, Illustrator', pl: '2025 · Staż, grafik · Figma, Photoshop, Illustrator' }, text: { en: 'Make every Steam sale of the Farm Manager games easy to spot in the store, with a complete set of banners in one style.', pl: 'Sprawić, żeby każdą wyprzedaż gier Farm Manager było widać w sklepie Steam: komplet banerów w jednym stylu.' } },
    lead: { en: 'Steam sale campaigns for Cleversan Games, made without AI.', pl: 'Kampanie wyprzedażowe na Steam dla Cleversan Games, bez użycia AI.' },
    intro: { en: 'A full set per sale in one visual style: header, capsule, Steam front-page banner, mobile. No AI, only Figma, Photoshop and Illustrator. Full creative freedom, every design approved.', pl: 'Komplet na każdą wyprzedaż w jednym stylu: nagłówek, kapsuła, baner na stronie głównej Steam i wersje mobilne. Bez AI, tylko Figma, Photoshop i Illustrator. Pełna swoboda twórcza, każda praca zaakceptowana.' },
    items: [
      { src: 'assets/steam/fmw-soundtrack-dont-miss.jpg', size: [1600, 900], title: 'FMW + Soundtrack — Don’t miss out', meta: { en: 'Steam banner · 16:9', pl: 'Baner Steam · 16:9' }, text: { en: 'Farm Manager World and its soundtrack on sale together. Two discounts, the dates and a cow singing along, all readable at a glance.', pl: 'Farm Manager World i soundtrack w jednej promocji. Dwie zniżki, daty i krowa, która śpiewa razem z muzyką — wszystko czytelne od razu.' } },
      { src: 'assets/steam/fmw-soundtrack-hot.jpg', size: [800, 450], title: 'FMW + Soundtrack — Hot discounts', meta: { en: 'Steam banner · 16:9', pl: 'Baner Steam · 16:9' }, text: { en: 'A second version of the same sale with a hot-discount theme. Dates and prices stay in the same places, so both read as one campaign.', pl: 'Druga wersja tej samej wyprzedaży, w motywie gorących zniżek. Daty i ceny są w tych samych miejscach, więc obie wersje tworzą jedną kampanię.' } },
      { src: 'assets/steam/fmw-soundtrack-sale-wide.jpg', size: [1920, 622], title: 'FMW + Soundtrack Sale', meta: { en: 'Wide header', pl: 'Szeroki nagłówek' }, text: { en: 'Wide header for the FMW and soundtrack sale. The header is the top piece of a campaign set; capsule and mobile versions follow.', pl: 'Szeroki nagłówek na wyprzedaż FMW z soundtrackiem. Nagłówek otwiera komplet kampanii, do którego dochodzą kapsuła i wersje mobilne.' } },
      { src: 'assets/steam/summer-sale-calendar.jpg', size: [1600, 900], title: 'Summer Sale — Calendar', meta: { en: 'Steam banner · 16:9', pl: 'Baner Steam · 16:9' }, text: { en: 'Summer Sale with a calendar that marks the sale dates, over a wall of Farm Manager games.', pl: 'Summer Sale z kalendarzem, który zaznacza daty wyprzedaży, na tle ściany gier Farm Manager.' } },
      { src: 'assets/steam/summer-sale-calendar-wide.jpg', size: [1920, 622], title: 'Summer Sale — Calendar, wide', meta: { en: 'Wide header', pl: 'Szeroki nagłówek' }, text: { en: 'The same campaign as a wide header for the top of the store page.', pl: 'Ta sama kampania jako szeroki nagłówek na górę strony sklepu.' } },
      { src: 'assets/steam/summer-sale-clouds-wide.jpg', size: [1920, 622], title: 'Summer Sale — Clouds', meta: { en: 'Wide header', pl: 'Szeroki nagłówek' }, text: { en: 'Summer Sale banner in the cloud theme. Each sale got its own set in a single style, and this is one piece of it.', pl: 'Baner Summer Sale w motywie chmur. Każda wyprzedaż dostawała własny komplet w jednym stylu, a to jedna z jego części.' } },
      { src: 'assets/steam/summer-sale-neo.jpg', size: [1600, 518], title: 'Summer Sale — Neo', meta: { en: 'Steam banner', pl: 'Baner Steam' }, text: { en: 'Summer Sale in the Neo variant. Made for simulator players; the audience analysis held up, so it went through without revisions.', pl: 'Summer Sale w wariancie Neo. Projekt dla graczy symulatorów: analiza odbiorców się sprawdziła i baner przeszedł bez poprawek.' } },
      { src: 'assets/steam/fm18-brewing-big-sale.jpg', size: [800, 450], title: 'FM 2018 Brewing — Big Sale', meta: { en: 'Steam banner', pl: 'Baner Steam' }, text: { en: 'Big Sale banner for FM 2018 Brewing. Banners like this announced a discount for a set period, for example the 5th to the 10th.', pl: 'Baner Big Sale dla FM 2018 Brewing. Takie banery ogłaszały zniżkę na określony czas, na przykład od 5. do 10. dnia miesiąca.' } },
    ],
  },
  {
    id: '3d', kicker: '02', title: '3D & Motion', short: '3D & Motion', layout: 'spreads',
    task: { meta: { en: 'Personal work · Blender', pl: 'Projekty własne · Blender' }, text: { en: 'My own briefs: one material, one word, one mood. This is where I practise light, materials and simulation, and loop the scenes into animations.', pl: 'Własne zadania: jeden materiał, jedno słowo, jeden nastrój. Tu ćwiczę światło, materiały i symulacje, a sceny zapętlam w animacje.' } },
    feature: { type: 'video', src: 'assets/3d/blessed-loop.mp4', size: [1080, 1080], poster: 'assets/3d/blessed-loop-poster.avif', title: { en: 'Blessed — 3D type loop', pl: 'Blessed — pętla typografii 3D' }, accent: '#8b3dff', meta: { en: 'Blender · animation', pl: 'Blender · animacja' }, text: { en: 'A looping animation of the BLESSED scene: dark metal letters, braided chains and ropes, lilac crystals on a lavender backdrop.', pl: 'Zapętlona animacja sceny BLESSED: ciemne metalowe litery, pleciony łańcuch i liny oraz liliowe kryształy na lawendowym tle.' } },
    items: [
      { type: 'video', src: 'assets/3d/wndr-boii-loop.mp4', size: [1080, 1080], poster: 'assets/3d/wndr-boii-loop-poster.avif', title: 'wndr boii', accent: '#1f6bff', meta: { en: 'Blender · logo animation', pl: 'Blender · animacja logo' }, text: { en: 'My own logo, wndr boii, in liquid chrome, drifting over the sea. Modelled, lit and animated in Blender.', pl: 'Mój własny logotyp wndr boii z płynnego chromu, dryfujący nad morzem. Model, światło i animacja w Blenderze.' } },
      { type: 'video', src: 'assets/3d/eye-loop.mp4', size: [1080, 1080], poster: 'assets/3d/eye-loop-poster.avif', title: 'Eye', accent: '#ff1a2b', meta: { en: 'Blender · animation', pl: 'Blender · animacja' }, text: { en: 'A looping eyeball wrapped in thin chrome cables, as if plugged into a machine. Modelled and animated in Blender.', pl: 'Zapętlona gałka oczna oplątana cienkimi chromowymi kablami, jakby podłączona do maszyny. Model i animacja w Blenderze.' } },
      { src: 'assets/3d/merci.jpg', size: [1000, 1000], title: 'Merci', accent: '#14a84c', meta: { en: '3D typography', pl: 'Typografia 3D' }, text: { en: 'A melted chrome-blue MERCI floats above green grass under a cloudy sky. Surreal, with a Y2K feel.', pl: 'Roztopiony, chromowo-niebieski napis MERCI unosi się nad zieloną trawą pod zachmurzonym niebem. Surrealizm w klimacie Y2K.' } },
      { type: 'video', src: 'assets/3d/particles-loop.mp4', size: [1080, 1080], poster: 'assets/3d/particles-loop-poster.avif', title: 'Particles', accent: '#ff1f8f', meta: { en: 'Blender · simulation loop', pl: 'Blender · pętla symulacji' }, text: { en: 'Pink cubes scatter around a figure lit by a blue glow on black. A particle simulation, rendered as a loop.', pl: 'Różowe sześciany rozsypują się wokół postaci w niebieskiej poświacie, na czarnym tle. Symulacja cząsteczek zapętlona w animację.' } },
      { src: 'assets/3d/chrome-light.jpg', size: [1600, 1600], title: 'Chrome light', accent: '#7f8998', meta: { en: 'Blender · render', pl: 'Blender · render' }, text: { en: 'Car headlights and glowing snowflakes, all in monochrome chrome. A winter study of light and reflection.', pl: 'Reflektory samochodu i świecące płatki śniegu, wszystko w monochromatycznym chromie. Zimowe studium światła i odbić.' } },
      { src: 'assets/3d/jellyfish.jpg', size: [1600, 1600], title: 'Jellyfish', accent: '#00a6bd', meta: { en: 'Blender · render', pl: 'Blender · render' }, text: { en: 'Translucent jellyfish and glass 3D letters underwater, all in blue. The subject is the material: glass and jelly.', pl: 'Półprzezroczyste meduzy i szklane litery 3D pod wodą, całość w błękitach. Główny temat to materiał: szkło i galaretka.' } },
      { type: 'video', src: 'assets/3d/endless-runner-intro.mp4', size: [1080, 1080], poster: 'assets/3d/endless-runner-intro-poster.avif', title: 'Endless Runner — intro', meta: { en: 'Blender · Unity · team project', pl: 'Blender · Unity · projekt zespołowy' }, text: { en: 'Opening animation for Endless Runner, our team’s Unity game: a night alley with graffiti and the main character. I made the animation and modelled the character in Blender.', pl: 'Animacja otwierająca do Endless Runner, gry naszego zespołu na Unity: nocny zaułek z graffiti i główna postać. Animację i model postaci zrobiłem w Blenderze.' } },
    ],
  },
  {
    id: 'branding', kicker: '03', title: 'Branding', short: 'Branding', layout: 'editorial',
    task: { meta: { en: 'Freelance and own projects · Photoshop, Illustrator, Blender', pl: 'Zlecenia i projekty własne · Photoshop, Illustrator, Blender' }, text: { en: 'Give small local businesses a look they can print: logo, posters, merch, stationery. Komfa is my own layout study.', pl: 'Dać małym lokalnym firmom wygląd gotowy do druku: logo, plakaty, merch, papeteria. Komfa to moje własne ćwiczenie ze składu.' } },
    items: [
      { src: 'assets/branding/tip-top.jpg', size: [1131, 1600], title: 'TIP TOP', meta: { en: 'Barbershop · poster', pl: 'Barbershop · plakat' }, text: { en: 'Poster for TIP TOP, a barbershop. Fully prepared for print in Photoshop.', pl: 'Plakat dla TIP TOP, barbershopu. Całość przygotowana do druku w Photoshopie.' } },
      { src: 'assets/branding/chuvachki.jpg', size: [1600, 1067], title: 'Chuvachki', meta: { en: 'Chrome 3D wordmark', pl: 'Chromowy wordmark 3D' }, text: { en: 'A chrome 3D wordmark for Chuvachki, with a polished metal finish.', pl: 'Chromowy wordmark Chuvachki w 3D, z polerowanym, metalicznym wykończeniem.' } },
      { src: 'assets/branding/hookah-house.jpg', size: [1600, 1286], title: 'Hookah House', meta: { en: 'Hookah bar · stationery', pl: 'Lokal z sziszą · papeteria' }, text: { en: 'Stationery mockup for Hookah House. A real venue, now closed; the project stays in the portfolio.', pl: 'Makieta papeterii dla Hookah House. To był prawdziwy lokal, dziś już zamknięty, a projekt został w portfolio.' } },
      { src: 'assets/branding/komfa.jpg', size: [1600, 1568], title: 'Komfa', meta: { en: 'Furniture · catalogue layout', pl: 'Meble · skład katalogu' }, text: { en: 'Furniture catalogue layout for Komfa, a self-initiated project.', pl: 'Skład katalogu mebli dla Komfa. Projekt własny, z inicjatywy autora.' } },
    ],
  },
];

const REPO = 'https://github.com/wndrboii/portfolio/tree/HEAD/';
// Страница IT. Работы с `demo` — большие блоки «Лаборатории»: код рядом с ними выполняется прямо на странице (js/lab.js),
// строки в `code` подсвечиваются по номеру, поэтому меняешь код — проверь подсветку. Остальные — строки списка «Ещё код».
window.IT = [
  { demo: 'checks', id: 'qa', short: { en: 'Testing', pl: 'Testy' }, title: { en: 'Testing this website', pl: 'Testy tej strony' }, text: { en: 'These checks run in your browser, on this page, right now. Press one to read its code.', pl: 'Te testy działają teraz, w Twojej przeglądarce, na tej stronie. Naciśnij test, aby zobaczyć jego kod.' },
    href: 'https://github.com/wndrboii/portfolio-site/tree/main/tools/qa', linkText: { en: 'Full test suite on GitHub ↗', pl: 'Pełny zestaw testów na GitHubie ↗' }, button: { en: 'Run again', pl: 'Uruchom ponownie' },
    file: 'tools/qa/run.js', lang: 'js', code: // фон главной и заголовка; в самом блоке виден код идущего теста
`// Sound: starts with the press, one short sound at a time
async function checkSound() {
  const W = await open('index.html', 1440), Q = W.__Q;
  const btn = W.document.querySelectorAll('.lang button');
  for (let i = 0; i < 14; i++) {
    press(btn[i % 2]);
    await wait(40);
  }
  const last = W.performance.now();
  await wait(700);
  const ui = Q.audio.filter((v) => !v.loop);
  if (ui.some((v) => v.at > last)) {
    bad('a sound started after the last press');
  }
}` },
  { demo: 'sort', id: 'sorting', short: { en: 'Sorting', pl: 'Sortowanie' }, title: 'Quicksort', text: { en: 'Blue is the pivot. Everything smaller moves to its left, then each side repeats the same.', pl: 'Niebieski to pivot. Mniejsze elementy trafiają na lewo, potem każda strona powtarza to samo.' }, link: 'it/cpp-data-structures/sorting', button: { en: 'Shuffle and sort', pl: 'Wymieszaj i sortuj' },
    file: 'quicksort_variants.cpp', lang: 'cpp', code:
`int REZ(int tab[], int left, int right)
{
    int pivot = tab[right];
    int i = (left - 1);
    for (int j = left; j <= right - 1; j++)
    {
        if (tab[j] <= pivot)
        {
            i++;
            swap(tab[i], tab[j]);
        }
    }
    swap(tab[i + 1], tab[right]);
    return (i + 1);
}` },
  { demo: 'tree', id: 'tree', short: { en: 'Search tree', pl: 'Drzewo' }, title: 'Splay tree', text: { en: 'A search tree that moves every word you look up to the top, so frequent words are found faster. Press a word.', pl: 'Drzewo, które każde szukane słowo przenosi na górę, więc częste słowa znajduje szybciej. Naciśnij słowo.' }, link: 'it/cpp-data-structures/bst-vs-splay-tree',
    file: 'Splay.cpp', lang: 'cpp', code:
`splay* RR_Rotate(splay* k2)
{
    splay* k1 = k2->l;
    k2->l = k1->r;
    k1->r = k2;
    return k1;
}

// ... Splay()
if (klucz < Root->l->klucz)
{
    Root = RR_Rotate(Root);
    if (!Root->l)
        break;
}
RightTreeMin->l = Root;
RightTreeMin = RightTreeMin->l;
Root = Root->l;
RightTreeMin->l = NULL;` },
  { demo: 'paths', id: 'paths', short: { en: 'Shortest path', pl: 'Najkrótsza droga' }, title: { en: 'Shortest path', pl: 'Najkrótsza droga' }, text: { en: 'Floyd–Warshall finds the cheapest way between all points at once. Press a start, then an end.', pl: 'Floyd–Warshall liczy najtańsze drogi między wszystkimi punktami naraz. Naciśnij początek, potem koniec.' }, link: 'it/python-algorithms',
    file: 'floyd_warshall_paths.py', lang: 'py', code:
`for k in range(N):
    for i in range(N):
        for j in range(N):
            d = V[i][k] + V[k][j]
            if V[i][j] > d:
                V[i][j] = d` },
  { tag: 'C++ · OOP', title: 'Sznur — big numbers', text: { en: 'Adding and subtracting arbitrarily large numbers on a doubly linked list with operator overloading.', pl: 'Dodawanie i odejmowanie dowolnie dużych liczb na liście dwukierunkowej, z przeciążaniem operatorów.' }, link: 'it/cpp-data-structures/sznur-doubly-linked-list',
    file: 'sznur.cpp', lang: 'cpp', code:
`void Sznur::wstaw(char r, int ers)
{
    Lanc*new1;
    try
    {
        new1=new Lanc;
    }
    catch(exception&e)
    {
        throw runtime_error("Brak pamienci!");
    }

    if(ers == 0)
    {
        if(Ile==0)
        {
            if(r!='+'&&r!='-') throw invalid_argument ("BLAD ZNAKU!");
            new1->sym=r;` },
  { tag: 'HTML · CSS · jQuery', title: { en: 'Interactive map', pl: 'Interaktywna mapa' }, text: { en: 'Clickable map of the districts of the Łódź Voivodeship.', pl: 'Klikalna mapa powiatów województwa łódzkiego.' }, link: 'it/web/z4-interactive-map',
    file: 'z4.html', lang: 'html', code:
`$(document).ready(function () {
    $("area").hover(function () {
        var href = $(this).attr("href");
        $(href).stop();
        $(href).fadeIn("fast");
    }, function () {
        var href = $(this).attr("href");
        $(href).stop();
        $(href).fadeOut("fast");
    });
});` },
  { tag: 'Bash · Linux', title: { en: 'Shell scripts', pl: 'Skrypty powłoki' }, text: { en: 'Small system utilities: processes, logins, disk usage of own files.', pl: 'Małe narzędzia systemowe: procesy, logowania, rozmiar własnych plików.' }, link: 'it/linux-bash',
    file: 'rozmiarwlasnych.sh', lang: 'sh', code:
`for Katalog in $@
do
    if [ -d "$Katalog" ]
    then
        Pliki=\`ls $Katalog\` 2> /dev/null
        cd $Katalog
        for nazwa in $Pliki
        do
            owner=\`ls -la $nazwa|cut -d " " -f3\`
            if [ -f "$nazwa" ] && [ $me == $owner ]
            then
                bytes=\`wc -c $nazwa|cut -d " " -f1\`
                sum=$(( sum+$bytes ))
            fi
        done
    else
        echo "$Katalog nie jest katalogiem"
    fi
    cd
done` },
];

/* Страница «Графика»: блоки «Обо мне», инструменты, опыт («барабан»), разделитель и контакты. */
window.PROFILE = {
  name: 'Bahdan Sakalouski',
  role: { en: 'Junior graphic & motion designer', pl: 'Junior grafik i motion designer' },
  about: {
    en: 'I design graphics and motion, mostly in Blender, Photoshop and Figma. At Cleversan Games I made Steam sale banners; outside work I build 3D type, animated loops and identities for small local businesses. I studied computer science, so I built this site myself too.',
    pl: 'Projektuję grafikę i motion, głównie w Blenderze, Photoshopie i Figmie. W Cleversan Games robiłem banery na wyprzedaże na Steamie, a poza tym tworzę typografię 3D, animowane pętle i identyfikację dla małych lokalnych firm. Skończyłem informatykę, więc tę stronę też zbudowałem sam.',
  },
  facts: [
    { label: { en: 'Based in', pl: 'Mieszkam' }, value: { en: 'Poznań · open to moving to Warsaw', pl: 'Poznań · gotowy do przeprowadzki do Warszawy' } },
    { label: { en: 'Languages', pl: 'Języki' }, value: { en: 'Polish B2 · English B2 · Russian native', pl: 'polski B2 · angielski B2 · rosyjski ojczysty' } },
    { label: { en: 'Availability', pl: 'Dostępność' }, value: { en: 'Full-time, from now · on-site, hybrid or remote', pl: 'Pełny etat, od zaraz · stacjonarnie, hybrydowo lub zdalnie' } },
  ],
  email: 'sbasban1@gmail.com',
  github: 'https://github.com/wndrboii',
  // Логотипы — js/icons.js (по названию)
  tools: ['Photoshop', 'Illustrator', 'Figma', 'Blender', 'DaVinci Resolve', 'Unity'],
  // «Барабан» опыта: сверху вниз = по порядку прокрутки
  timeline: [
    { year: '2023–24', title: 'Endless Runner', role: { en: 'Unity · team project', pl: 'Unity · projekt zespołowy' }, text: { en: '3D models and characters in Blender for our team’s game.', pl: 'Modele 3D i postacie w Blenderze do gry naszego zespołu.' } },
    { year: { en: 'Freelance', pl: 'Zlecenie' }, title: 'Hookah House', role: { en: 'Hookah bar · branding', pl: 'Lokal z sziszą · branding' }, text: { en: 'Logo, merch and stationery for a real venue.', pl: 'Logo, merch i papeteria dla prawdziwego lokalu.' } },
    { year: { en: 'Freelance', pl: 'Zlecenie' }, title: 'TIP TOP', role: { en: 'Barbershop · print', pl: 'Barbershop · druk' }, text: { en: 'Posters, fully prepared for print in Photoshop.', pl: 'Plakaty w pełni przygotowane do druku w Photoshopie.' } },
    { year: '2025', title: 'Cleversan Games', role: { en: 'Internship · graphic designer', pl: 'Staż · grafik' }, text: { en: 'Steam sale banners and post templates for the Farm Manager series.', pl: 'Banery na wyprzedaże i szablony postów na Steam dla serii Farm Manager.' } },
    { year: '2026', title: 'Uniwersytet Łódzki', role: { en: 'BSc, Computer Science', pl: 'Licencjat, informatyka' }, text: { en: 'Computer graphics and programming.', pl: 'Grafika komputerowa i programowanie.' } },
  ],
  marquee: { en: 'Selected work', pl: 'Wybrane prace' },
};

window.repoLink = (p) => (p ? REPO + p : '');

/*
  ВСЁ СОДЕРЖИМОЕ САЙТА — ЗДЕСЬ.
  IT: src: { path, from, to } — какие строки настоящего файла из репо показать (грузятся с GitHub);
  code — короткий запасной фрагмент, если GitHub не ответил.
  Поменять картинку: замени путь в `src` (путь внутри репозитория wndrboii/portfolio
  или полный https://-адрес, или локальный файл вида 'assets/moya-rabota.jpg').
  Убрать работу: удали её строку { ... }. Переставить: перенеси строку.
  title — название, meta — инструменты/формат, text — описание.
  accent (только 3D) — тёмный тон, в который перекрашивается фон страницы, когда работа на экране.
*/
const BASE = 'https://raw.githubusercontent.com/wndrboii/portfolio/HEAD/';

window.GRAPHICS = [
  {
    id: '3d', kicker: '01', title: '3D & Motion', layout: 'spreads',
    task: { meta: { en: 'Personal work · Blender', pl: 'Projekty własne · Blender' }, text: { en: 'My own briefs: one material, one word, one mood. This is where I practise light, materials and simulation, and loop the scenes into animations.', pl: 'Własne zadania: jeden materiał, jedno słowo, jeden nastrój. Tu ćwiczę światło, materiały i symulacje, a sceny zapętlam w animacje.' } },
    feature: { type: 'video', src: 'graphics/motion/blessed-loop.mp4', poster: 'graphics/motion/blessed-loop-preview.jpg', title: { en: 'Blessed — 3D type loop', pl: 'Blessed — pętla typografii 3D' }, accent: '#1c1428', meta: { en: 'Blender · animation', pl: 'Blender · animacja' }, text: { en: 'A looping animation of the BLESSED scene: dark metal letters, braided chains and ropes, lilac crystals on a lavender backdrop.', pl: 'Zapętlona animacja sceny BLESSED: ciemne metalowe litery, pleciony łańcuch i liny oraz liliowe kryształy na lawendowym tle.' } },
    items: [
      { type: 'video', src: 'assets/3d/wndr-boii-loop.mp4', title: 'wndr boii', accent: '#07121b', meta: { en: 'Blender · logo animation', pl: 'Blender · animacja logo' }, text: { en: 'My own logo, wndr boii, in liquid chrome, drifting over the sea. Modelled, lit and animated in Blender.', pl: 'Mój własny logotyp wndr boii z płynnego chromu, dryfujący nad morzem. Model, światło i animacja w Blenderze.' } },
      { type: 'video', src: 'assets/3d/eye-loop.mp4', title: 'Eye', accent: '#2a0606', meta: { en: 'Blender · animation', pl: 'Blender · animacja' }, text: { en: 'A looping eyeball wrapped in thin chrome cables, as if plugged into a machine. Modelled and animated in Blender.', pl: 'Zapętlona gałka oczna oplątana cienkimi chromowymi kablami, jakby podłączona do maszyny. Model i animacja w Blenderze.' } },
      { src: 'assets/3d/merci.jpg', title: 'Merci', accent: '#0d1d14', meta: { en: '3D typography', pl: 'Typografia 3D' }, text: { en: 'A melted chrome-blue MERCI floats above green grass under a cloudy sky. Surreal, with a Y2K feel.', pl: 'Roztopiony, chromowo-niebieski napis MERCI unosi się nad zieloną trawą pod zachmurzonym niebem. Surrealizm w klimacie Y2K.' } },
      { type: 'video', src: 'graphics/motion/particles-loop.mp4', poster: 'graphics/motion/particles-loop-preview.jpg', title: 'Particles', accent: '#220a18', meta: { en: 'Blender · simulation loop', pl: 'Blender · pętla symulacji' }, text: { en: 'Pink cubes scatter around a figure lit by a blue glow on black. A particle simulation, rendered as a loop.', pl: 'Różowe sześciany rozsypują się wokół postaci w niebieskiej poświacie, na czarnym tle. Symulacja cząsteczek zapętlona w animację.' } },
      { src: 'assets/3d/chrome-light.jpg', title: 'Chrome light', accent: '#111316', meta: { en: 'Blender · render', pl: 'Blender · render' }, text: { en: 'Car headlights and glowing snowflakes, all in monochrome chrome. A winter study of light and reflection.', pl: 'Reflektory samochodu i świecące płatki śniegu, wszystko w monochromatycznym chromie. Zimowe studium światła i odbić.' } },
      { src: 'assets/3d/jellyfish.jpg', title: 'Jellyfish', accent: '#0b1433', meta: { en: 'Blender · render', pl: 'Blender · render' }, text: { en: 'Translucent jellyfish and glass 3D letters underwater, all in blue. The subject is the material: glass and jelly.', pl: 'Półprzezroczyste meduzy i szklane litery 3D pod wodą, całość w błękitach. Główny temat to materiał: szkło i galaretka.' } },
      { type: 'video', src: 'assets/3d/endless-runner-intro.mp4', title: 'Endless Runner — intro', accent: '#050505', meta: { en: 'Blender · Unity · team project', pl: 'Blender · Unity · projekt zespołowy' }, text: { en: 'Opening animation for Endless Runner, our team’s Unity game: a night alley with graffiti and the main character. I made the animation and modelled the character in Blender.', pl: 'Animacja otwierająca do Endless Runner, gry naszego zespołu na Unity: nocny zaułek z graffiti i główna postać. Animację i model postaci zrobiłem w Blenderze.' } },
    ],
  },
  {
    id: 'cleversan', kicker: '02', title: 'Cleversan Games — Steam', layout: 'deck', cloud: 'assets/steam/cloud-summer-sale.png',
    task: { meta: { en: '2025 · Internship, graphic designer · Figma, Photoshop, Illustrator', pl: '2025 · Staż, grafik · Figma, Photoshop, Illustrator' }, text: { en: 'Make every Steam sale of the Farm Manager games easy to spot in the store, with a complete set of banners in one style.', pl: 'Sprawić, żeby każdą wyprzedaż gier Farm Manager było widać w sklepie Steam: komplet banerów w jednym stylu.' } },
    lead: { en: 'Steam sale campaigns for Cleversan Games, made without AI.', pl: 'Kampanie wyprzedażowe na Steam dla Cleversan Games, bez użycia AI.' },
    intro: { en: 'A full set per sale in one visual style: header, capsule, Steam front-page banner, mobile. No AI, only Figma, Photoshop and Illustrator. Full creative freedom, every design approved.', pl: 'Komplet na każdą wyprzedaż w jednym stylu: nagłówek, kapsuła, baner na stronie głównej Steam i wersje mobilne. Bez AI, tylko Figma, Photoshop i Illustrator. Pełna swoboda twórcza, każda praca zaakceptowana.' },
    items: [
      { src: 'assets/steam/fmw-soundtrack-dont-miss.jpg', title: 'FMW + Soundtrack — Don’t miss out', meta: { en: 'Steam banner · 16:9', pl: 'Baner Steam · 16:9' }, text: { en: 'Farm Manager World and its soundtrack on sale together. Two discounts, the dates and a cow singing along, all readable at a glance.', pl: 'Farm Manager World i soundtrack w jednej promocji. Dwie zniżki, daty i krowa, która śpiewa razem z muzyką — wszystko czytelne od razu.' } },
      { src: 'assets/steam/fmw-soundtrack-hot.jpg', title: 'FMW + Soundtrack — Hot discounts', meta: { en: 'Steam banner · 16:9', pl: 'Baner Steam · 16:9' }, text: { en: 'A second version of the same sale with a hot-discount theme. Dates and prices stay in the same places, so both read as one campaign.', pl: 'Druga wersja tej samej wyprzedaży, w motywie gorących zniżek. Daty i ceny są w tych samych miejscach, więc obie wersje tworzą jedną kampanię.' } },
      { src: 'graphics/game-marketing-cleversan/fmw-soundtrack-sale-wide.jpg', title: 'FMW + Soundtrack Sale', meta: { en: 'Wide header', pl: 'Szeroki nagłówek' }, text: { en: 'Wide header for the FMW and soundtrack sale. The header is the top piece of a campaign set; capsule and mobile versions follow.', pl: 'Szeroki nagłówek na wyprzedaż FMW z soundtrackiem. Nagłówek otwiera komplet kampanii, do którego dochodzą kapsuła i wersje mobilne.' } },
      { src: 'assets/steam/summer-sale-calendar.jpg', title: 'Summer Sale — Calendar', meta: { en: 'Steam banner · 16:9', pl: 'Baner Steam · 16:9' }, text: { en: 'Summer Sale with a calendar that marks the sale dates, over a wall of Farm Manager games.', pl: 'Summer Sale z kalendarzem, który zaznacza daty wyprzedaży, na tle ściany gier Farm Manager.' } },
      { src: 'assets/steam/summer-sale-calendar-wide.jpg', title: 'Summer Sale — Calendar, wide', meta: { en: 'Wide header', pl: 'Szeroki nagłówek' }, text: { en: 'The same campaign as a wide header for the top of the store page.', pl: 'Ta sama kampania jako szeroki nagłówek na górę strony sklepu.' } },
      { src: 'assets/steam/summer-sale-clouds-wide.jpg', title: 'Summer Sale — Clouds', meta: { en: 'Wide header', pl: 'Szeroki nagłówek' }, text: { en: 'Summer Sale banner in the cloud theme. Each sale got its own set in a single style, and this is one piece of it.', pl: 'Baner Summer Sale w motywie chmur. Każda wyprzedaż dostawała własny komplet w jednym stylu, a to jedna z jego części.' } },
      { src: 'graphics/game-marketing-cleversan/summer-sale-neo.jpg', title: 'Summer Sale — Neo', meta: { en: 'Steam banner', pl: 'Baner Steam' }, text: { en: 'Summer Sale in the Neo variant. Made for simulator players; the audience analysis held up, so it went through without revisions.', pl: 'Summer Sale w wariancie Neo. Projekt dla graczy symulatorów: analiza odbiorców się sprawdziła i baner przeszedł bez poprawek.' } },
      { src: 'graphics/game-marketing-cleversan/fm18-brewing-big-sale.jpg', title: 'FM 2018 Brewing — Big Sale', meta: { en: 'Steam banner', pl: 'Baner Steam' }, text: { en: 'Big Sale banner for FM 2018 Brewing. Banners like this announced a discount for a set period, for example the 5th to the 10th.', pl: 'Baner Big Sale dla FM 2018 Brewing. Takie banery ogłaszały zniżkę na określony czas, na przykład od 5. do 10. dnia miesiąca.' } },
    ],
  },
  {
    id: 'branding', kicker: '03', title: 'Branding', layout: 'editorial',
    task: { meta: { en: 'Freelance and own projects · Photoshop, Illustrator, Blender', pl: 'Zlecenia i projekty własne · Photoshop, Illustrator, Blender' }, text: { en: 'Give small local businesses a look they can print: logo, posters, merch, stationery. Komfa is my own layout study.', pl: 'Dać małym lokalnym firmom wygląd gotowy do druku: logo, plakaty, merch, papeteria. Komfa to moje własne ćwiczenie ze składu.' } },
    items: [
      { src: 'graphics/branding/tip-top/poster-main.jpg', title: 'TIP TOP', meta: { en: 'Barbershop · poster', pl: 'Barbershop · plakat' }, text: { en: 'Poster for TIP TOP, a barbershop. Fully prepared for print in Photoshop.', pl: 'Plakat dla TIP TOP, barbershopu. Całość przygotowana do druku w Photoshopie.' } },
      { src: 'graphics/branding/chuvachki/chrome-logo.jpg', title: 'Chuvachki', meta: { en: 'Chrome 3D wordmark', pl: 'Chromowy wordmark 3D' }, text: { en: 'A chrome 3D wordmark for Chuvachki, with a polished metal finish.', pl: 'Chromowy wordmark Chuvachki w 3D, z polerowanym, metalicznym wykończeniem.' } },
      { src: 'graphics/branding/hookah-house/stationery-mockup.jpg', title: 'Hookah House', meta: { en: 'Hookah bar · stationery', pl: 'Lokal z sziszą · papeteria' }, text: { en: 'Stationery mockup for Hookah House. A real venue, now closed; the project stays in the portfolio.', pl: 'Makieta papeterii dla Hookah House. To był prawdziwy lokal, dziś już zamknięty, a projekt został w portfolio.' } },
      { src: 'graphics/branding/komfa/catalog.jpg', title: 'Komfa', meta: { en: 'Furniture · catalogue layout', pl: 'Meble · skład katalogu' }, text: { en: 'Furniture catalogue layout for Komfa, a self-initiated project.', pl: 'Skład katalogu mebli dla Komfa. Projekt własny, z inicjatywy autora.' } },
    ],
  },
];

const REPO = 'https://github.com/wndrboii/portfolio/tree/HEAD/';
window.IT = [
  { tag: 'QA · Playwright · GitHub Issues', title: { en: 'Testing this website', pl: 'Testy tej strony' }, text: { en: 'Test plan, automated end-to-end tests and bug reports for the site you are looking at.', pl: 'Plan testów, automatyczne testy end-to-end i zgłoszenia błędów dla strony, którą oglądasz.' }, soon: true,
    file: 'tests/home.spec.ts', lang: 'ts', code:
`import { test, expect } from '@playwright/test';

test('home opens the graphics page', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /Graphics/ }).click();
  await expect(page).toHaveURL(/graphics/);
});

test('language switch remembers the choice', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'PL' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
});` },
  { tag: 'C++ · data structures', title: 'BST vs Splay tree', text: { en: 'Word counting in large texts; comparing a plain binary search tree with a self-balancing splay tree.', pl: 'Liczenie słów w dużych tekstach: zwykłe drzewo BST kontra samoorganizujące się drzewo splay.' }, link: 'it/cpp-data-structures/bst-vs-splay-tree',
    file: 'Splay.cpp', src: { path: 'it/cpp-data-structures/bst-vs-splay-tree/Splay.cpp', from: 29, to: 100 }, lang: 'cpp', code:
`struct splay
{
    string klucz;
    int licznik=1;
    splay* l;
    splay* r;
};

splay* RR_Rotate(splay* k2)
{
    splay* k1 = k2->l;
    k2->l = k1->r;
    k1->r = k2;
    return k1;
}` },
  { tag: 'C++ · recursion', title: { en: 'Tower of Hanoi', pl: 'Wieże Hanoi' }, text: { en: 'Recursive Tower of Hanoi for any number of towers and disks, printing every move.', pl: 'Rekurencyjne wieże Hanoi dla dowolnej liczby wież i krążków, z wypisaniem każdego ruchu.' }, link: 'it/cpp-data-structures/hanoi',
    file: 'hanoi.cpp', src: { path: 'it/cpp-data-structures/hanoi/hanoi.cpp', from: 8, to: 64 }, lang: 'cpp', code:
`void HANOI(int n, vector<int> &v1)
{
    if (n == 1)
    {
        cout << v1[0] << "-->" << v1[1] <<endl;
        return;
    }
    vector<int> v2(v1);
    vector<int> v3(v1);

    swap(v2[1], v2[2]);
    HANOI(n - 1, v2);

    cout << v1[0] << "-->" << v1[1] << endl;

    rotate(v3.begin(), v3.begin() + 1, v3.end());
    swap(v3[0], v3[1]);
    HANOI(n - 1, v3);
}` },
  { tag: 'C++ · OOP', title: 'Sznur — big numbers', text: { en: 'Adding and subtracting arbitrarily large numbers on a doubly linked list with operator overloading.', pl: 'Dodawanie i odejmowanie dowolnie dużych liczb na liście dwukierunkowej, z przeciążaniem operatorów.' }, link: 'it/cpp-data-structures/sznur-doubly-linked-list',
    file: 'sznur.cpp', src: { path: 'it/cpp-data-structures/sznur-doubly-linked-list/sznur.cpp', from: 18, to: 80 }, lang: 'cpp', code:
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
  { tag: 'C++ · algorithms', title: 'Sorting lab', text: { en: 'Quicksort (classic, random pivot, median-of-3, median-of-medians), mergesort, counting sort.', pl: 'Quicksort (klasyczny, losowy pivot, mediana z 3, mediana median), mergesort, sortowanie przez zliczanie.' }, link: 'it/cpp-data-structures/sorting',
    file: 'quicksort_variants.cpp', src: { path: 'it/cpp-data-structures/sorting/quicksort_variants.cpp', from: 20, to: 96 }, lang: 'cpp', code:
`int REZ5(int tab[], int left, int right)
{
    int mediana = MedianaOfMedians_5and7(tab,left,right,5);
    swap(tab[mediana], tab[right]);
    int pivot = tab[right];

    int i =(left -1);
    for(int j = left; j<= right - 1; j++)
    {
        if(tab[j] <= pivot)
        {
            i++;
            swap(tab[i],tab[j]);
        }
    }

    swap(tab[i+1],tab[right]);
    return(i+1);
}` },
  { tag: 'Python · graphs', title: 'Graph & string algorithms', text: { en: 'Kruskal, Prim, Floyd–Warshall with path reconstruction, hash tables, Sunday search, LCS.', pl: 'Kruskal, Prim, Floyd–Warshall z odtwarzaniem ścieżki, tablice haszujące, wyszukiwanie Sunday, LCS.' }, link: 'it/python-algorithms',
    file: 'floyd_warshall_paths.py', src: { path: 'it/python-algorithms/floyd_warshall_paths.py', from: 1, to: 35 }, lang: 'py', code:
`def get_path(P, u, v):
    path = [u]
    while u != v:
        u = P[u][v]
        path.append(u)

    return path

N = len(V)        # liczba wierzchołków na wykresie
P = [[v for v in range(N)] for u in range(N)]
for k in range(N):
    for i in range(N):
        for j in range(N):
            d = V[i][k] + V[k][j]
            if V[i][j] > d:
                V[i][j] = d
                P[i][j] = k    # numer wierzchołka pośredniego` },
  { tag: 'HTML · CSS · jQuery', title: { en: 'Interactive map', pl: 'Interaktywna mapa' }, text: { en: 'Clickable map of the districts of the Łódź Voivodeship.', pl: 'Klikalna mapa powiatów województwa łódzkiego.' }, link: 'it/web/z4-interactive-map',
    file: 'z4.html', src: { path: 'it/web/z4-interactive-map/z4.html', from: 9, to: 60 }, lang: 'html', code:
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
    file: 'rozmiarwlasnych.sh', src: { path: 'it/linux-bash/rozmiarwlasnych.sh', from: 1, to: 43 }, lang: 'sh', code:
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

window.resolveSrc = (p) => (/^(https?:|assets\/|\.\/|\/)/.test(p) ? p : BASE + p);
window.repoLink = (p) => (p ? REPO + p : '');

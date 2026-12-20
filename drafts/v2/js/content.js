/*
  ВСЁ СОДЕРЖИМОЕ САЙТА — ЗДЕСЬ.
  IT: src: { path, from, to } — какие строки настоящего файла из репо показать (грузятся с GitHub);
  code — короткий запасной фрагмент, если GitHub не ответил.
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
      { src: 'graphics/branding/tip-top/poster-main.jpg', title: 'TIP TOP', meta: 'Poster', text: { en: 'Poster for TIP TOP, a barbershop. Fully prepared for print in Photoshop.', pl: 'Plakat dla TIP TOP, barbershopu. Całość przygotowana do druku w Photoshopie.' } },
      { src: 'graphics/branding/chuvachki/chrome-logo.jpg', title: 'Chuvachki', meta: 'Chrome wordmark', text: { en: 'A chrome 3D wordmark for Chuvachki, with a polished metal finish.', pl: 'Chromowy wordmark Chuvachki w 3D, z polerowanym, metalicznym wykończeniem.' } },
      { src: 'graphics/branding/hookah-house/stationery-mockup.jpg', title: 'Hookah House', meta: 'Stationery', text: { en: 'Stationery mockup for Hookah House. A real venue, now closed; the project stays in the portfolio.', pl: 'Makieta papeterii dla Hookah House. To był prawdziwy lokal, dziś już zamknięty, a projekt został w portfolio.' } },
      { src: 'graphics/branding/komfa/catalog.jpg', title: 'Komfa', meta: 'Catalogue layout', text: { en: 'Furniture catalogue layout for Komfa, a self-initiated project.', pl: 'Skład katalogu mebli dla Komfa. Projekt własny, z inicjatywy autora.' } },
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

window.resolveSrc = (p) => (/^(https?:|assets\/|\.\/|\/)/.test(p) ? p : BASE + p);
window.repoLink = (p) => (p ? REPO + p : '');

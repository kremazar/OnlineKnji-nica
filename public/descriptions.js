// Hardkodirani opisi publikacija (dodaj nove ključeve po istom obrascu)
const fallbackDescriptions = {
  illustrierte: {
    title: "Illustrierte Österreichische Riviera-Zeitung (1904.-1906.)",
    descriptionHtml: `
                <p>Illustrierte Österreichische Riviera-Zeitung (Ilustrirane novine Austrijske rivijere) su prve istarske novine koje su služile turističkoj promidžbi istočnojadranske obale (imale su podnaslov: "Organ za lječilišne i privredne interese Dalmacije, Istre i Trsta"). Izlazile su na njemačkom jeziku, najprije u Puli (od 15. 4. 1904. do ožujka 1905.), a nakon toga u Opatiji (do rujna 1906.). Izdavač i glavni urednik bio je Friedrich J. Weiss, a odgovorni urednici Ferdinand Štěpánek i Alfred Hartmann. Komisijski nakladnik bila je pulska Knjižara F. W. Schrinner (“Schrinnersche Buchhandlung”). Izlazile su uz novčanu potporu države.</p>
                <p>Izlazile su tjedno, odnosno – češće – dvaput mjesečno kao dvobroj, u formatu: 23 x 30 cm. Imale su razmjerno visoku nakladu od 2.500 primjeraka te su, unatoč visokoj cijeni, bile najtiražnija njemačkojezična periodična publikacija u Istri. U Puli su tiskane u tiskari Schrinner, a zatim u Opatiji u tiskari "V. Tomičić i dr."</p>
                <p>Glavna svrha lista bilo je informiranje potencijalnih gostiju iz Monarhije i inozemstva o prirodnim, kulturnim i turističko-lječilišnim sadržajima Istre i Dalmacije. Objavljivani su prilozi o povijesti, privredi, etnografiji, turističko-lječilišnim mogućnostima i prirodnim ljepotama Istre i Dalmacije, te o kulturi i sportu, uz brojne reklamne oglase. Posebna rubrika bila je posvećena književnosti, čemu je namijenjen veći prostor, zbog čega ove novine možemo odrediti kao turističko-literarne.</p>
                <p><strong>Literatura:</strong> Dobrić, Bruno, Novine i časopisi na njemačkom jeziku u Istri (1871. - 1918.) : Pula, Opatija, Brijuni, Pula : Istarski ogranak Društva hrvatskih književnika, 2016.</p>
            `,
  },
  // Duži ključ ima prednost pred "brioni", pa ovaj časopis ne dobiva naslov Insel-Zeitung
  brioni_rivista: {
    title: "Brioni rivista illustrata di sport e mondanità",
    descriptionHtml: "",
  },
  brioni: {
    title: "Brioni Insel-Zeitung (1910.-1914.)",
    descriptionHtml: `
                <p>Brioni Insel-Zeitung izlazio je na otočju Brijuni (Brioni) kao tjednik (od sredine veljače do kraja listopada), odnosno tijekom ostalog dijela godine kao mjesečnik. Izdavao ga je austrijski industrijalac Paul Kupelwieser (Beč, 1843.-1919.), koji je od 1893. bio vlasnik tog otočja.</p>
                <p>List je izlazio od 6. 2. 1910. do 8. 3. 1914., na njemačkom jeziku. Uredništvo je bilo na otoku Veli Brijun, a izdavač lista bio je „Gutsdirektion Brioni“ (Uprava posjeda na Brijunima). Urednici su bili Otto Buchbaum, a od 31. 1. 1913. S. O. Fangor.</p>
                <p>Tiskan je u 800-1000 primjeraka u pulskoj tiskari „Adolf Fischer e C.“, a od 1913. kod Herrmanstorfera u Trstu. Imao je 12 stranica, a sadržavao je brojne fotografije i druge ilustracije.</p>
                <p><em>mr. sc. Bruno Dobrić</em></p>
            `,
  },
  giornaletto: {
    title: "Il Giornaletto di Pola (1900-1909)",
    descriptionHtml: `
                <p>Il Giornaletto di Pola, pulski dnevnik na talijanskom jeziku, izlazio je 1900–1915. i 1918–1920. Osnovao ga je, po uzoru na tršćanski Il Piccolo, talijanski novinar Giovanni Timeus, direktor lista. Urednici su bili A. Rinaldi, E. Godas, V. Venier, F. Manzutto i G. Salata. Bio je blizak vladajućoj talijanskoj građanskoj liberalnoj stranci, braneći talijanske nacionalne interese u Puli i Istri, zbog čega se sukobio s hrvatskim i njemačkim, ali i socijalističkim i klerikalnim strankama i novinama.</p>
            `,
  },
  istarskarijec: {
    title: "Istarska riječ (1923.-1929.)",
    descriptionHtml: `
                <p>List istarskih Hrvata i Slovenaca pod talijanskom vlašću, koji je pod imenom "Istarska riječ : glasilo za narodne i gospodarske interese" izlazio u Trstu kao tjednik od 2. kolovoza 1923. do 20. lipnja 1929. godine. Zamijenio je ugasli "Pučki prijatelj" te je s "Istarskom riječi" nastavljeno izlaženje novina na hrvatskom jeziku. List su osnovali i pokrenuli predstavnici hrvatske i slovenske manjine u Julijskoj krajini u okviru političkog društva "Edinost", i imao je za cilj prvenstveno zaštitu prava nacionalnih manjina. "Istarska riječ" se zalagala za prosvjetno-kulturni i ekonomski razvoj istarskog sela. Pisala je o političkim pitanjima, a stalne su rubrike bile posvećene gospodarstvu, prosvjeti i kulturi, događajima u Istri i u svijetu. Veliki prostor je bio posvećen književnim prilozima (romani i priče u nastavcima, poezija), a objavljivani su i tekstovi o značajnim osobama iz istarske i hrvatske povijesti. List je, također, pružao seljacima pravne i praktične savjete. Prvi je urednik bio Ivan Zuccon, nakon kojega list uređuje Ernest Radetić (od veljače 1925.). Od 1926. odgovorni je urednik bio Milan Banić, a zatim od kolovoza 1926. do gašenja 1929. Ivan Marija Čok. Za vrijeme talijanske fašističke vlasti novine su često bile zaplijenjivane, a u lipnju 1929. vlasti su zabranile izlaženje "Istarske riječi".</p>
                <p><strong>Literatura:</strong></p>
                <p>1. Istarska enciklopedija, Zagreb : Leksikografski zavod Miroslav Krleža, 2005.</p>
                <p>2. Radetić, Ernest, Istra pod Italijom : 1918.-1943., Zagreb : [s. n.], 1944.</p>
            `,
  },
  lazione: {
    title: "L'Azione (1919.-1922.)",
    descriptionHtml: `
                <p>Dnevne novine "L'Azione : quotidiano della Venezia Giulia" izlazile su u Puli od 17. travnja 1919. do 28. listopada 1922. godine. Pokrenute su nakon dolaska talijanskih vlasti u Pulu, kao novine koje su zastupale umjerene talijanske nacionalističke i liberalne krugove. Prvi je urednik bio Giovanni Timeus, a od 1921. Pio Riego Gambini. List je izlazio svakodnevno, osim ponedjeljkom, na četiri stranice. U njemu su se pratili politički događaji u Italiji, Europi i svijetu, ali je veliki prostor bio posvećen lokalnim i regionalnim temama, osobito gospodarskoj i društvenoj situaciji u Puli i Istri nakon Prvoga svjetskog rata (problem nezaposlenosti, prenamjena pulskog arsenala, obnova gospodarstva, školstvo, kultura, sport). Novine su imale i bogat kulturni i književni podlistak. Dolaskom fašista na vlast u Italiji u listopadu 1922., list prestaje izlaziti.</p>
                <p><strong>Literatura:</strong></p>
                <p>1. Istarska enciklopedija, Zagreb : Leksikografski zavod Miroslav Krleža, 2005.</p>
                <p>2. Gombač, Boris, La stampa quotidiana e periodica italiana in Istria (1918-1945), u: Atti, sv. 23, Rovinj-Trst, 1993.</p>
            `,
  },
  hrvatski_list: {
    title: "Hrvatski list (1915.-1918.)",
    descriptionHtml: `
                <p>Prvi hrvatski dnevnik u Istri, "Hrvatski list", izlazio je u Puli od 1. srpnja 1915. do 11. studenoga 1918. godine. Pokrenut je nakon što je u svibnju 1915. zbog ratnih prilika prestala izlaziti "Naša sloga", a pokrenuli su ga članovi Narodnog doma u Puli i vodstvo Hrvatsko-slovenske narodne stranke. Prvi glavni urednik bio je Josip Grašić, a odgovorni urednik Ante Juretić; kasnije su list uređivali i Matko Laginja, Vjekoslav Spinčić te drugi istaknuti istarski narodnjaci. Tiskan je u tiskari "Josip Krmpotić" u Puli. Izlazio je svakodnevno, u početku na četiri, a kasnije zbog ratne nestašice papira na dvije stranice. Unatoč strogoj ratnoj cenzuri, "Hrvatski list" je imao golemo značenje za informiranje hrvatskog stanovništva u Istri tijekom Prvoga svjetskog rata, donoseći vijesti s bojišta, iz Monarhije i iz Istre, te prateći rad Jugoslavenskog kluba u bečkom parlamentu i zbivanja oko raspada Austro-Ugarske Monarhije. U zadnjim danima izlaženja, u listopadu i studenome 1918., detaljno je pratio osnivanje Narodnog vijeća SHS i predaju austrougarske flote u Puli, sve dok talijanske okupacijske vlasti nisu zabranile njegovo izlaženje.</p>
                <p><strong>Literatura:</strong></p>
                <p>1. Istarska enciklopedija, Zagreb : Leksikografski zavod Miroslav Krleža, 2005.</p>
                <p>2. Šetić, Nevio, Istra između tradicionalnog i modernog, Pazin : Naša sloga, 1995.</p>
            `,
  },
  arena: {
    title: "L'Arena di Pola (1945.-1947.)",
    descriptionHtml: `
                <p>Dnevni list "L'Arena di Pola" počeo je izlaziti u Puli 29. srpnja 1945. godine, u vrijeme savezničke anglo-američke vojne uprave (Zona A Julijske krajine), kao glasilo talijanskog stanovništva u Puli koje se zalagalo za ostanak grada u sastavu Italije. Pokrenuli su ga članovi pulskog Komiteta nacionalnog oslobođenja (CLN), a prvi glavni urednik bio je Guido Miglia. List je izlazio svakodnevno, donoseći političke komentare, vijesti iz grada i okolice, kulturne i sportske priloge te intenzivno prateći mirovne pregovore o sudbini Istre i Pule. Nakon potpisivanja Mirovnog ugovora u Parizu u veljači 1947., kojim je Pula pripala Jugoslaviji, list je pratio masovni odlazak (egzodus) talijanskog stanovništva iz Pule. Posljednji broj u Puli izašao je 13. svibnja 1947. godine, nakon čega je redakcija preseljena u Goricu, a potom u Trst, gdje "L'Arena di Pola" nastavlja izlaziti kao glasilo istarskih esula.</p>
                <p><strong>Literatura:</strong></p>
                <p>1. Istarska enciklopedija, Zagreb : Leksikografski zavod Miroslav Krleža, 2005.</p>
            `,
  },
  istra: {
    title: "Istra (1929.-1940.)",
    descriptionHtml: `
                <p>Tjednik "Istra : glasilo hrvatskih i slovenskih emigranata iz Julijske krajine" izlazio je u Zagrebu od 1. veljače 1929. do 20. rujna 1940. godine. Pokrenulo ga je društvo istarskih, tršćanskih, goričkih i riječkih emigranata u Kraljevini Jugoslaviji kako bi okupljalo izbjeglice iz Julijske krajine, čuvalo njihovu nacionalnu svijest i informiralo domaću i međunarodnu javnost o teškom položaju Hrvata i Slovenaca pod talijanskom fašističkom vlašću. Među glavnim urednicima i suradnicima bili su istaknuti istarski intelektualci i političari u emigraciji, poput Ernesta Radetića, Ivana Marije Čoka, Mate Balote (Mije Mirkovića), Ive Mihovilovića i drugih. Osim političkih tekstova i vijesti iz Istre, list je objavljivao bogate priloge o istarskoj povijesti, književnosti, folkloru i gospodarstvu. Zbog vanjskopolitičkih pritisaka Italije na Kraljevinu Jugoslaviju, vlasti su ga 1940. godine zabranile.</p>
                <p><strong>Literatura:</strong></p>
                <p>1. Istarska enciklopedija, Zagreb : Leksikografski zavod Miroslav Krleža, 2005.</p>
                <p>2. Radetić, Ernest, Istra pod Italijom : 1918.-1943., Zagreb : [s. n.], 1944.</p>
            `,
  },
  corriere: {
    title: "Corriere Istriano (1925.-1945.)",
    descriptionHtml: `
                <p>Dnevne novine "Corriere Istriano" izlazile su u Puli od 1. siječnja 1925. do 28. travnja 1945. godine kao službeno glasilo Fašističke stranke (PNF) za Istarsku pokrajinu. Nastale su spajanjem ranijih lokalnih fašističkih i nacionalističkih listova te su tijekom dvadeset godina bile jedini dnevni list u Puli i glavni instrument fašističke propagande i talijanizacije Istre. Unatoč snažnoj ideološkoj obojenosti, "Corriere Istriano" predstavlja važan povijesni izvor za proučavanje svakodnevnog života, komunalnog razvoja, gospodarstva, urbanizma, kulture i sporta u Puli i Istri u međuratnom razdoblju i tijekom Drugoga svjetskog rata. List je prestao izlaziti neposredno prije oslobođenja Pule u svibnju 1945. godine.</p>
                <p><strong>Literatura:</strong></p>
                <p>1. Istarska enciklopedija, Zagreb : Leksikografski zavod Miroslav Krleža, 2005.</p>
            `,
  },
  polaer: {
    title: "Polaer Tagblatt (1905.-1918.)",
    descriptionHtml: `
                <p>"Polaer Tagblatt" bio je najznačajniji i najdugovječniji dnevni list na njemačkom jeziku u Puli i Istri. Izlazio je od 1. siječnja 1905. do 31. listopada 1918. godine, kao nastavak ranijeg lista "Polaer Morgenblatt" (1904.). Budući da je Pula bila glavna ratna luka Austro-Ugarske Monarhije s brojnim časnicima, mornarima, državnim službenicima i radnicima njemačkoga govornog područja, list je imao široku čitateljsku publiku. Izdavač i tiskar bio je Josip Krmpotić, a među urednicima se isticao Oskar Schalek. "Polaer Tagblatt" je donosio opširne vijesti iz Monarhije i svijeta, lokalnu kroniku, izvještaje o radu ratne mornarice i Arsenala, kulturne i kazališne recenzije, oglase te feljtone. Tijekom Prvoga svjetskog rata bio je glavni izvor ratnih vijesti za njemačkojezično stanovništvo Pule, a prestao je izlaziti raspadom Austro-Ugarske Monarhije krajem listopada 1918. godine.</p>
                <p><strong>Literatura:</strong></p>
                <p>1. Dobrić, Bruno, Novine i časopisi na njemačkom jeziku u Istri (1871. - 1918.) : Pula, Opatija, Brijuni, Pula : Istarski ogranak Društva hrvatskih književnika, 2016.</p>
            `,
  },
  nasa_sloga: {
    title: "Naša sloga (1870.-1915.)",
    descriptionHtml: `
                <p>"Naša sloga" bile su prve hrvatske novine u Istri i temeljno glasilo hrvatskoga narodnog preporoda na istarskom poluotoku. Pokrenute su u Trstu 1. lipnja 1870. godine na poticaj biskupa Jurja Dobrile, Antuna Karabaića, Mate Bastijana i drugih istarskih preporoditelja, s podnaslovom "Poučni, gospodarski i politički list". U Trstu je list izlazio do 1899. godine (najprije polumjesečno, zatim tjedno), a od 1900. do svibnja 1915. godine izlazio je u Puli (tjedno, a povremeno i dvaput tjedno), gdje ga je tiskala i izdavala Hrvatska tiskara Josipa Krmpotića. Među najpoznatijim urednicima bili su Lovro Testen, Matko Mandić, Antun Kalac, Matko Laginja i drugi. "Naša sloga" je odigrala presudnu ulogu u buđenju nacionalne svijesti, borbi za ravnopravnost hrvatskog jezika u školama, uredima i Istarskom saboru, te u prosvjećivanju i gospodarskom uzdizanju istarskog sela. Prestala je izlaziti u svibnju 1915. godine zbog ulaska Italije u Prvi svjetski rat i ratnih ograničenja.</p>
                <p><strong>Literatura:</strong></p>
                <p>1. Istarska enciklopedija, Zagreb : Leksikografski zavod Miroslav Krleža, 2005.</p>
                <p>2. Bratulić, Josip, Naša sloga 1870.-1915., Pazin : Istarsko književno društvo "Juraj Dobrila", 1995.</p>
            `,
  },
};

# Romluft

[Åpne ventilasjonsplanleggeren](https://g0ku-dotcom.github.io/romluft/)

Utforsk hvordan plassering av tilluft og avtrekk endrer en modellert luftstrøm gjennom en plantegning. Alt kjører lokalt i nettleseren uten datainnsamling i appen.

1. Velg et eksempel eller last inn et bilde beskåret til et rektangulært ytterområde. Sett bredde, dybde og takhøyde.
2. Velg **Analyser bilde** eller **Prøv bildeanalyse med eksempel**. Kontroller grønne vegger, oransje passasjer og nummererte rom. Rett feil med tegneverktøyene, velg **Bruk plantegningen** og kontroller målene.
3. Dra T og A til ønsket plassering. Velg balansert luftmengde.
4. Velg **Finn forslag** og sammenlign jevnheten før og etter. Bruk **Angre** for å gå tilbake.

## Bildeanalyse

PNG, JPG og WebP behandles i nettleseren. Bruk en rett, lys tegning med mørke vegger og uten marger. Bildet normaliseres til 1080 × 720 piksler. Algoritmen finner sammenhengende horisontale og vertikale streker på minst 45 piksler. Standardfilteret krever minst fire parallelle piksler i tykkelsen. Veggene reduseres til senterlinjer på simuleringsnettet. Den ytterste rammen er allerede lukket av modellen.

Mellomrom på 1–6 celler mellom veggsegmenter markeres som mulige åpninger. Rom telles ved å lukke disse midlertidig og finne sammenhengende flater. I simuleringen forblir de åpne. Metoden er regelbasert. Den identifiserer ikke dørtyper, vinduer, mål, faktiske ventiler eller romfunksjon. Skjeve streker, møbler, skravering, doble linjer og uregelmessige yttervegger kan gi feil. Se utviklingstesten nedenfor. Generell treffsikkerhet er ukjent.

## Modell og begrensninger

Et rutenett på 36 × 24 celler representerer et rektangulært plan med konstant høyde. Hver veggcelle opptar én hel celle. En diskret Laplace-ligning med enhetskilde og sluk løses med suksessiv overrelaksasjon. Naboceller kobles med vekter lik felles kantlengde delt på senteravstand. Tette flater har null normalfluks. Visningen interpolerer fluksene og tegner strømlinjer med illustrativ animasjon. Smale passasjer og små detaljer er følsomme for oppløsningen.

Nominelt luftskifte er volumstrøm av uteluft delt på fritt volum. Jevnhetsindeksen er kvadratet av gjennomsnittlig strømstyrke delt på gjennomsnittlig kvadratisk strømstyrke over alle frie celler. Den er et eget sammenligningsmål, uten normativ grense. Appen prøver opptil 60 plasseringer, med én ventil flyttet om gangen. Valget tar ingen hensyn til romfunksjon og kan være uegnet i et bygg.

Modellen er symmetrisk ved bytte av kilde og sluk bortsett fra retningen. Den simulerer ikke kast, diffusortype, oppdrift, turbulens, lekkasjer, fukt, forurensning eller personbelastning. Ingen validering mot målinger er utført. Skal ikke brukes til prosjektering, vurdering av helserisiko eller dokumentasjon av luftkvalitet.

Bakgrunn og videre lesning
- [DiBK – generelle krav til ventilasjon](https://www.dibk.no/regelverk/byggteknisk-forskrift-tek17/13/i/13-1)
- [NIST – CONTAM og alternative modellnivåer](https://nvlpubs.nist.gov/nistpubs/TechnicalNotes/NIST.TN.1887.pdf)

## Lokal kjøring

Last ned prosjektet og åpne index.html i nettleseren. Kjør modelltestene med `node test.cjs` og bildetestene med `node recognition.test.cjs`. GitHub Pages publiserer fra roten på main.

## Utviklingstest med to boligannonser

Den manuelle tellingen omfatter adskilte innvendige soner, inkludert bad, gang og garderoberom. En åpen stue og spisestue regnes som én sone. Vinduer, ytterdører og balkong holdes utenfor. Tallparene viser soner / innvendige passasjer.

| Plantegning | Manuell referanse | Tidligere, beskåret for hånd | Ny, automatisk utsnitt | Etter manuell sperring |
|---|---|---|---|---|
| [Stalsberg terrasse](https://www.finn.no/realestate/homes/ad.html?finnkode=456105682) | 5 / 4 | 2 / 2 | 5 / 4 | Ingen endring nødvendig for tellingen |
| [Rælingen](https://www.finn.no/realestate/lettings/ad.html?finnkode=451666824) | 5 / 4 | 4 / 4 | 4 / 4 | 5 / 4 |

Sammenligningen bruker forrige versjon (baa4a66) og den nye gjenkjenningen med standardinnstillinger på lokalt dekodede bilder på 1600 × 1200 piksler. Samme manuelle utsnitt i begge versjoner ga også 5 / 4 og 4 / 4 med ny kode. På Rælingen-tegningen ga den gamle metoden utslag ved et vindu i stedet for passasjen ved entréen. «Sperr område» kan brukes over nedre høyre hjørne utenfor leiligheten. Sperrede celler behandles som tette vegger og trekkes fra volumet. Kontroller alltid yttergrensen og bruk «Visk ut» ved behov.

Begge tegningene ble brukt under utviklingen. Resultatene sier lite om andre tegninger. Riktig antall garanterer verken nøyaktig geometri eller fysisk riktig luftstrøm. Originalbildene følger ikke med i prosjektet.

## [Stresstest av klasserom](https://g0ku-dotcom.github.io/romluft/classroom.html)

Test 0–40 elever, 0–2 lærere og 0–4 vinduer gjennom to skoletimer med pause. Sammenlign lukkede vinduer, lufting i pausen og kontinuerlig lufting med samme personbelastning. Velg om alle går ut i pausen. Klikk i tabellen eller på en knapp for å følge en kurve.

Modellen er separat fra 2D-planen og antar full omblanding. Med volum V i m³, utslipp G i L/min og uteluft Q i m³/h beregnes endringen i ppm per minutt som 1000 G/V + Q (C_ute − C)/(60 V). Løsningen er analytisk på hvert tidsintervall, også ved Q = 0. Klassens plassering påvirker bare antallet. Vindustillegget er en valgt antakelse per vindu. Ingen målinger, lekkasjer eller værdata hentes automatisk.

1 000 ppm er et veiledende nivå i skoler. CO₂ alene måler ikke generell luftkvalitet. Resultatene er scenarioer og kan ikke brukes til å dokumentere krav eller fastsette forsvarlig kapasitet. Se kilder i appen. Kjør `node co2.test.cjs` for beregningstestene.

## Lokalt CO₂-kart

Velg **Lokalt CO₂-kart** fra [klasserommet](https://g0ku-dotcom.github.io/romluft/classroom.html) eller [plantegningen](https://g0ku-dotcom.github.io/romluft/). Kjør over HTTP(S) for å tillate beregning i en Web Worker. Lokalt kan du bruke `python3 -m http.server 8000` og åpne http://localhost:8000/.

- Klasserommet overfører valgte personer, vinduer, luftmengder, mål og timer. Ventilplasseringene er eksempler. Plantegningen overfører vegger, ventiler, mål og eventuelt bakgrunnsbilde. Legg til personer og vinduer der.
- Klikk på en markør med **Undersøk**, så på en ledig rute for å flytte den. Bruk **Vegg** for en tett skillevegg i full høyde. Ikke tegn lave møbler som tette vegger.
- **Husk resultat** sammenligner med neste beregning. **Test plasseringer** prøver opptil 16 alternativer for første tilluft eller første avtrekk. Hensikten er å redusere høyeste tidssnitt ved en elevplass. Hold øvrige innstillinger like ved sammenligning. Små forskjeller kan skyldes numerikk.
- Lagre en kopi som JSON før du lukker. HTML-rapporten kan åpnes i nettleser og skrives ut til PDF. Den inkluderer kartet og eventuell bakgrunn. Unngå å dele en sensitiv plantegning.

### Beregningsmodell

Den enkle klasseromsgrafen antar full omblanding. Kartet beregner i stedet høydeutjevnede lokale verdier. De to modellene kan gi forskjellige snitt fordi avtrekket i kartet fjerner luft med lokal konsentrasjon. Den opprinnelige 2D-visningen viser fremdeles én tilluft og ett avtrekk.

Kartet har 36 × 24 kontrollvolumer med lik høyde. Beregningen bruker oppstrøms differanser for transport, sentrale differanser for blanding og implisitt Euler med 30 sekunders tidssteg. Luftstrømmen er en sum av potensialfelt for hvert ventilpar, med lik fordeling av totalmengden. Det antas at all tilluft kommer utenfra. Vinduer bytter luft lokalt i én rute. De endrer ikke trykkfeltet. Personer avgir CO₂ i egen og direkte tilstøtende frie ruter. Utslipp opphører i friminuttet dersom alle går ut.

Blandingskoeffisienten 0,01 m²/s er en illustrativ innstilling. Plassverdiene inkluderer bidraget fra personen selv. Ingen modellering av pustesone, individuelle eksponeringer, varme, oppdrift, filter, vindtrykk eller diffusorstråler. Ingen målevalidering er utført. Bruk kartet til hypoteser og undersøk hvor følsomme resultatene er for antakelsene.

Kjør `node spatial.test.cjs` for massebalanse, tett vegg, ventilplassering, vinduslufting, feiltilfeller og sammenligning med halvert tidssteg.

### Egne målinger og etterprøving

I klasserommet kan du anslå grunnluft og ekstra luft per åpent vindu fra to perioder med naturlig CO₂-fall i et tomt rom. Luftskifte per time er 60 ganger den naturlige logaritmen av forholdet mellom start- og sluttoverskudd over utendørsnivået, delt på minutter. Uteluftmengde er luftskiftet multiplisert med romvolum. Det forutsetter stabil drift, jevn blanding og ingen gjenværende kilder. Metoden gir et grovt anslag for rommet og validerer ikke lokal fordeling.

Eksporter tidsserien som CSV fra kartet. Filen viser antall personer, åpne vinduer og anslått CO₂ per minutt i planen og på elevplassene. Bruk en annen måleperiode enn den du brukte for å anslå luftmengder hvis du vil teste hvor godt modellen treffer. Ved skifte av periode viser person- og vinduskolonnene tilstanden fra dette minuttet, mens CO₂ viser nivået ved selve overgangen.

# Romluft

[Åpne ventilasjonsplanleggeren](https://g0ku-dotcom.github.io/romluft/)

Utforsk hvordan plassering av tilluft og avtrekk endrer en modellert luftstrøm gjennom en plantegning. Alt kjører lokalt i nettleseren uten datainnsamling i appen.

1. Velg et eksempel eller last inn et bilde beskåret til et rektangulært ytterområde. Sett bredde, dybde og takhøyde.
2. Velg **Analyser bilde** eller **Prøv bildeanalyse med eksempel**. Kontroller grønne vegger, oransje passasjer og nummererte rom. Rett feil med tegneverktøyene, velg **Bruk plantegningen** og kontroller målene.
3. Dra T og A til ønsket plassering. Velg balansert luftmengde.
4. Velg **Finn forslag** og sammenlign jevnheten før og etter. Bruk **Angre** for å gå tilbake.

## Bildeanalyse

PNG, JPG og WebP behandles i nettleseren. Bruk en rett, lys tegning med mørke vegger og uten marger. Bildet normaliseres til 1080 × 720 piksler. Algoritmen finner sammenhengende horisontale og vertikale streker på minst 68 piksler. Standardfilteret krever minst fire parallelle piksler i tykkelsen. Veggene reduseres til senterlinjer på simuleringsnettet. Den ytterste rammen er allerede lukket av modellen.

Mellomrom på 1–6 celler mellom veggsegmenter markeres som mulige åpninger. Rom telles ved å lukke disse midlertidig og finne sammenhengende flater. I simuleringen forblir de åpne. Metoden er regelbasert. Den identifiserer ikke dørtyper, vinduer, mål, faktiske ventiler eller romfunksjon. Skjeve streker, møbler, skravering, doble linjer og uregelmessige yttervegger kan gi feil. Eksemplene er syntetiske og det finnes ingen målt treffsikkerhet for virkelige bygninger.

## Modell og begrensninger

Et rutenett på 36 × 24 celler representerer et rektangulært plan med konstant høyde. Hver veggcelle opptar én hel celle. En diskret Laplace-ligning med enhetskilde og sluk løses med suksessiv overrelaksasjon. Naboceller kobles med vekter lik felles kantlengde delt på senteravstand. Tette flater har null normalfluks. Visningen interpolerer fluksene og tegner strømlinjer med illustrativ animasjon. Smale passasjer og små detaljer er følsomme for oppløsningen.

Nominelt luftskifte er volumstrøm av uteluft delt på fritt volum. Jevnhetsindeksen er kvadratet av gjennomsnittlig strømstyrke delt på gjennomsnittlig kvadratisk strømstyrke over alle frie celler. Den er et eget sammenligningsmål, uten normativ grense. Appen prøver opptil 60 plasseringer, med én ventil flyttet om gangen. Valget tar ingen hensyn til romfunksjon og kan være uegnet i et bygg.

Modellen er symmetrisk ved bytte av kilde og sluk bortsett fra retningen. Den simulerer ikke kast, diffusortype, oppdrift, turbulens, lekkasjer, fukt, forurensning eller personbelastning. Ingen validering mot målinger er utført. Skal ikke brukes til prosjektering, vurdering av helserisiko eller dokumentasjon av luftkvalitet.

Bakgrunn og videre lesning
- [DiBK – generelle krav til ventilasjon](https://www.dibk.no/regelverk/byggteknisk-forskrift-tek17/13/i/13-1)
- [NIST – CONTAM og alternative modellnivåer](https://nvlpubs.nist.gov/nistpubs/TechnicalNotes/NIST.TN.1887.pdf)

## Lokal kjøring

Last ned prosjektet og åpne index.html i nettleseren. Kjør modelltestene med `node test.cjs` og bildetestene med `node recognition.test.cjs`. GitHub Pages publiserer fra roten på main.

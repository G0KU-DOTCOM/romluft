# Romluft

[Åpne ventilasjonsplanleggeren](https://g0ku-dotcom.github.io/romluft/)

Utforsk hvordan plassering av tilluft og avtrekk endrer en modellert luftstrøm gjennom en plantegning. Alt kjører lokalt i nettleseren uten datainnsamling i appen.

1. Velg et eksempel eller last inn et bilde beskåret til et rektangulært ytterområde. Sett bredde, dybde og takhøyde.
2. Tegn tette innervegger. La det stå igjen åpninger ved dører. Bildet brukes bare som bakgrunn.
3. Dra T og A til ønsket plassering. Velg balansert luftmengde.
4. Velg **Finn forslag** og sammenlign jevnheten før og etter. Bruk **Angre** for å gå tilbake.

## Modell og begrensninger

Et rutenett på 36 × 24 celler representerer et rektangulært plan med konstant høyde. Hver veggcelle opptar én hel celle. En diskret Laplace-ligning med enhetskilde og sluk løses med suksessiv overrelaksasjon. Naboceller kobles med vekter lik felles kantlengde delt på senteravstand. Tette flater har null normalfluks. Visningen interpolerer fluksene og tegner strømlinjer med illustrativ animasjon. Smale passasjer og små detaljer er følsomme for oppløsningen.

Nominelt luftskifte er volumstrøm av uteluft delt på fritt volum. Jevnhetsindeksen er kvadratet av gjennomsnittlig strømstyrke delt på gjennomsnittlig kvadratisk strømstyrke over alle frie celler. Den er et eget sammenligningsmål, uten normativ grense. Appen prøver opptil 60 plasseringer, med én ventil flyttet om gangen. Valget tar ingen hensyn til romfunksjon og kan være uegnet i et bygg.

Modellen er symmetrisk ved bytte av kilde og sluk bortsett fra retningen. Den simulerer ikke kast, diffusortype, oppdrift, turbulens, lekkasjer, fukt, forurensning eller personbelastning. Ingen validering mot målinger er utført. Skal ikke brukes til prosjektering, vurdering av helserisiko eller dokumentasjon av luftkvalitet.

Bakgrunn og videre lesning
- [DiBK – generelle krav til ventilasjon](https://www.dibk.no/regelverk/byggteknisk-forskrift-tek17/13/i/13-1)
- [NIST – CONTAM og alternative modellnivåer](https://nvlpubs.nist.gov/nistpubs/TechnicalNotes/NIST.TN.1887.pdf)

## Lokal kjøring

Last ned prosjektet og åpne index.html i nettleseren. Kjør modelltestene med `node test.cjs`. GitHub Pages publiserer fra roten på main.

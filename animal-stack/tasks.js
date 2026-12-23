/* Die Reise: 24 Aufgaben für allein, je vier auf jeder Unterlage.
   Ohne m: alle Tiere müssen an Bord, wer ins Wasser fällt, kommt noch einmal dran.
   Mit m: so hoch stapeln, bevor die Tiere ausgehen. Drei Herzen, übrige Herzen sind die Sterne. */
(function (root) {
  'use strict';
  const T = (map, animals, m) => ({ map, animals: animals.split(' '), m: m || 0 });
  const TASKS = [
    T('arche', 'elefant krokodil schwein'),
    T('arche', 'kuh dackel schildkroete igel pinguin'),
    T('arche', 'elefant giraffe nilpferd baer krokodil flamingo hase', 6),
    T('arche', 'wal loewe schwein eule trex dackel hase'),

    T('floesse', 'krokodil dackel elefant'),
    T('floesse', 'nilpferd kuh wal schwein igel'),
    T('floesse', 'krokodil elefant kamel giraffe loewe baer hase', 6.5),
    T('floesse', 'trex oktopus dackel kuh schnecke elefant eule'),

    T('nuss', 'schnecke igel hase'),
    T('nuss', 'elefant schaf eule schwein'),
    T('nuss', 'baer nilpferd giraffe pinguin krokodil flamingo', 6),
    T('nuss', 'oktopus wal kuh schildkroete loewe igel'),

    T('scholle', 'pinguin pinguin pinguin'),
    T('scholle', 'baer krokodil wal eule'),
    T('scholle', 'elefant schaf dackel giraffe kuh hase igel', 6),
    T('scholle', 'pinguin nilpferd pinguin loewe pinguin schwein pinguin'),

    T('kutter', 'nilpferd schnecke dackel'),
    T('kutter', 'elefant oktopus krokodil schnecke schwein'),
    T('kutter', 'wal kuh baer trex giraffe schildkroete hase', 5),
    T('kutter', 'loewe schwein elefant dackel pinguin eule'),

    T('wippe', 'schwein schwein kuh'),
    T('wippe', 'krokodil elefant nilpferd igel hase'),
    T('wippe', 'dackel baer baer giraffe giraffe loewe eule', 6.5),
    T('wippe', 'krokodil trex elefant dackel wal igel'),
  ];
  root.TASKS = TASKS;
  if (typeof module !== 'undefined') module.exports = TASKS;
})(typeof window !== 'undefined' ? window : globalThis);

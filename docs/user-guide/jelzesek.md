---
title: Értesítési központ — jelzések és értesítési beállítások
description: Körüzenetek, rendszerüzenetek és a tCrm újdonságai; olvasatlan szám a csengőn, olvasottnak jelölés, asztali és e-mail értesítések beállítása.
order: 6
section: Áttekintés
---

## Hol találod

- A fejléc jobb oldalán a **csengő** ikon — rajta az olvasatlan jelzéseid száma. Rákattintva oldalt megnyílik a legutóbbi jelzések panelje.
- **Oldalsáv → Általános → Értesítések** (`/jelzesek`) — az **Értesítési központ**: a teljes előzmény szűréssel és lapozással. A jobb felső **Beállítások** gomb külön oldalra (`/jelzesek/beallitasok`) visz, ahol az asztali és az e-mail értesítéseket állíthatod — így a központ rögtön a jelzésekkel nyílik.
- A csengő paneljén a **Beállítások** gomb egyenesen az értesítési beállításokhoz visz; a [Fiók](/help/fiok) oldalról is elérhető.

## Mi kerül ide

A jelzések a tájékoztatók és a nem feladatjellegű rendszeresemények helye. Ezek akkor is megmaradnak, ha az asztali értesítés nincs bekapcsolva, vagy nem jutott el hozzád:

- **körüzenetek**: a vezetőség vagy a rendszergazda tájékoztatója — **Körüzenet** jelöléssel;
- **újdonságok**: a tCrm új funkcióinak bejelentése — **Újdonság** jelöléssel.

A **feladatokról** (új feladat, elfogadás, készre jelölés, továbbadás, megjegyzés stb.) nem kapsz jelzést. Ezeket a **Feladatok** menüpont melletti színes szám és a [Feladatok](/help/feladatok) oldal mutatja; asztali értesítést ugyanúgy kapsz róluk, ha be van kapcsolva.

## Csengő és panel

- Az olvasatlan jelzések kiemelve, ponttal jelölve jelennek meg.
- Egy jelzésre kattintva olvasottnak jelölöd, és megnyílik a hozzá tartozó oldal.
- **Mind olvasott** — az összes jelzésedet egyszerre olvasottnak jelöli.
- **Összes értesítés** — az Értesítési központ (`/jelzesek`).
- **Beállítások** gomb — az asztali és e-mail értesítések külön oldala (lásd lent).
- A panel alján kapcsolhatod be vagy ki az asztali értesítéseket ezen az eszközön.

A szám percenként és az ablakba visszatérve magától frissül.

## Az Értesítési központ oldal

- Szűrés típus szerint: **Mind**, **Rendszer**, **Körüzenet**, **Újdonság**.
- Szűrés állapot szerint: **Olvasatlan**, **Olvasott**, vagy mindkettő.
- Oldalanként 25 jelzés, **Előző** / **Következő** lapozással.
- Akinek van joga körüzenetet küldeni, itt látja a **Körüzenet küldése** gombot (lásd [Körüzenet küldése](/help/admin-jelzes-kuldes)).

Az olvasott állapot személyes: ha te elolvasol egy jelzést, a többi címzettnél olvasatlan marad.

## Asztali értesítések

Bekapcsolva a jelzések és a feladatokról szóló értesítések rendszerértesítésként is felugranak, akkor is, ha a tCrm nincs nyitva. Minden eszközön és böngészőben külön kell bekapcsolni: a csengő paneljén vagy az Értesítési központ **Beállítások** oldalán (`/jelzesek/beallitasok`) az **Asztali értesítések bekapcsolása** gombbal.

## E-mail értesítések

Ugyanezen a **Beállítások** oldalon kérhetsz e-mailt is **új feladatról**, **feladataid változásáról** és **jelzésekről** — alapértelmezetten mind ki van kapcsolva. Részletek: [E-mail értesítések](/help/ertesitesek-email).

- Az **Értesítések bekapcsolva · Teszt** gomb tesztértesítést küld, és eszközönként megmutatja az eredményt (**Elküldve**, vagy **Sikertelen** az okkal).
- A tCrm minden betöltéskor ellenőrzi a feliratkozást, és ha kell, magától megújítja.
- Ha a böngészőben letiltottad, a címsor lakat ikonjánál engedélyezheted újra.

### Ha „Elküldve”, mégsem jelenik meg semmi

A böngésző megkapta az értesítést, de az operációs rendszer elnémítja:

- **macOS:** Rendszerbeállítások → Értesítések → a böngésző (Chrome, Edge, Safari): engedélyezve, „Figyelmeztetés” vagy „Szalaghirdetés” stílussal. A **Fókusz / Ne zavarjanak** legyen kikapcsolva.
- **Windows:** Gépház → Rendszer → Értesítések: a böngésző értesítései bekapcsolva, a **Ne zavarjanak** (Fókuszsegéd) kikapcsolva.
- **Android:** Beállítások → Alkalmazások → a böngésző vagy a telepített tCrm → Értesítések: bekapcsolva.
- **iPhone / iPad:** csak a kezdőképernyőre telepített tCrm kaphat értesítést (iOS 16.4 vagy újabb), Safariban megnyitva nem.

A jelzés ilyenkor sem vész el: a csengőnél mindig megtalálod.

## Kapcsolódó fejezetek

- [Feladatok — teendőim, saját és csoportos feladatok](/help/feladatok)
- [Feladat adatlapja](/help/feladatok-adatlap)
- [Körüzenet küldése](/help/admin-jelzes-kuldes)
- [E-mail értesítések](/help/ertesitesek-email)

*Utolsó frissítés: 2026-11*

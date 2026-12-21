---
title: Titoktár
description: Titkosított kulcs–érték tárolás projektenként, megosztással.
order: 1
section: Titoktár
permissions:
  - secrets:read
  - secrets:write
  - secrets:delete
  - secrets:manage
---

## Hol találod

**Oldalsáv → Általános → Titoktár** (`/secrets`)

## Mire való

Ügyfél- vagy rendszerenkénti **titkok** (API kulcsok, jelszavak, banki adatok) biztonságos tárolása. Az értékek titkosítva vannak az adatbázisban; megtekintés és másolás csak kérésre történik.

## Lépések

1. Nyisd meg a **Titoktár** listát.
2. **Új projekt** — adj nevet (pl. ügyfél vagy rendszer), opcionális leírással.
3. Nyisd meg a projektet, majd **Új kulcs–érték pár**:
   - **Egysoros** — jelszó, token
   - **Többsoros** — hosszabb blokkok (cég-, bankadatok)
4. A táblázatban **Megjelenítés** / **Másolás** a titkosított értékhez.
5. Opcionálisan **Megosztás kezelése** — szerepkörök vagy konkrét felhasználók. A **Csak olvasás** jelölővel a megosztott fél megnézheti és másolhatja az értékeket, de nem módosíthatja őket. Ha valakinek több megosztása is van, a szerkesztést engedő számít.

## Vágólap

Másolás után a rendszer 30 másodperc múlva üríti a vágólapot, ha még ugyanaz az érték van rajta. Ez nem garantált: ha a böngésző nem engedi a vágólap olvasását, vagy a lap nincs előtérben, az érték ott maradhat.

## Hozzáférési napló

A projekt létrehozója és a `secrets:manage` jogú felhasználó a projekt oldalának alján látja, ki mikor jelenítette meg, másolta, adta hozzá, módosította, törölte vagy osztotta meg.

## Jogosultságok (röviden)

- Olvasás: `secrets:read`
- Létrehozás / szerkesztés: `secrets:write` (csak olvasásra megosztott projekten nem)
- Törlés: `secrets:delete`
- Minden projekt és megosztás: `secrets:manage`

*Utolsó frissítés: 2026-12*

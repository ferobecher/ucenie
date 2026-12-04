# Databáza

Účty, výsledky, spoločný kalendár a poznámky sú v Supabase. Celá databáza je v jednom súbore: `migrations/20261204120000_init.sql`. Bez nej stránka funguje ďalej, len bez účtov.

## Zapnutie (asi 10 minút)

1. Na [supabase.com](https://supabase.com) založ projekt, stačí Free. Región vyber Frankfurt. Heslo databázy si ulož.
2. Nahraj databázu, jedným z dvoch spôsobov:
   - **Z počítača**, v priečinku projektu:
     ```
     npx supabase login
     npx supabase link
     npx supabase db push --remote
     ```
     `link` sa opýta na projekt a heslo databázy.
   - **Na webe:** SQL Editor > New query, vlož celý obsah súboru `migrations/20261204120000_init.sql` a klikni Run. Spusti ho len raz.
3. V Supabase otvor Table Editor > `settings` a skopíruj `class_code`. To je kód krúžku, vygeneroval sa náhodne.
4. Z Project Settings > API Keys skopíruj **Publishable key** a z Project Settings > Data API **adresu projektu** (`https://....supabase.co`).
5. Vo Verceli otvor Settings > Environment Variables, pridaj obe hodnoty pre Production a Preview a nasaď stránku znova:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
6. Na stránke klikni Prihlásiť sa > Vytvoriť účet. **Prvý účet je správca**, založ ho preto skôr, než kód pošleš ostatným.

Na vývoj daj tie isté hodnoty do `.env.local` (vzor je `.env.example`).

Tajný kľúč (secret, service_role) stránka nepotrebuje, nikam ho nedávaj. Publishable key je verejný, prístup strážia pravidlá v databáze.

V Supabase netreba nič prepínať. E-maily sa nepoužívajú, registrácia ide len cez kód krúžku.

## Kto čo vidí

| Údaj | Vidí | Mení |
| --- | --- | --- |
| Mená v krúžku | členovia | každý svoje |
| Výsledky, body, progres | len vlastník | vlastník |
| Súkromná udalosť | len autor | autor |
| Spoločná udalosť | krúžok | autor a správca |
| Poznámky a obrázky | vlastník a ľudia, ktorým ich zazdieľal | vlastník a ľudia s právom písať |
| Kód krúžku | správca | správca |

Cez stránku sa k cudzím výsledkom ani poznámkam nedostane ani správca. Majiteľ projektu v Supabase však vidí celú databázu.

## Zmena databázy

Už nahratý súbor neupravuj. Pridaj nový: `npx supabase migration new nazov`, napíš doň SQL, otestuj lokálne a nahraj cez `npx supabase db push --remote`.

Lokálne skúšanie potrebuje spustený Docker Desktop:

```
npx supabase start
npm run test:db
npx supabase stop
```

`npm run test:db` zaregistruje tri skúšobné účty a overí všetky pravidlá z tabuľky. Pripája sa len na lokálnu databázu a **zmaže v nej všetky účty**.

## Aby sa projekt neuspal

Bezplatný projekt sa po týždni bez používania pozastaví. Vercel preto raz denne otvorí `/api/ping` (nastavené vo `vercel.json`). Funguje to samo po nasadení. Keby sa predsa pozastavil, v Supabase stačí kliknúť Restore.

## Záloha (nepovinné)

Bezplatný plán zálohy nerobí. Workflow `.github/workflows/zaloha.yml` raz týždenne stiahne databázu a uloží ju zašifrovanú v GitHub Actions. Obrázky z poznámok v nej nie sú. Zapneš ho pridaním dvoch tajomstiev v GitHube (Settings > Secrets and variables > Actions):

- `SUPABASE_DB_URL`: v Supabase klikni Connect, vyber **Session pooler** a doplň heslo databázy
- `BACKUP_PASSPHRASE`: vlastné dlhé heslo, bez neho sa záloha nedá otvoriť

GitHub plánované úlohy vypne po 60 dňoch bez commitu, znova ich zapneš na karte Actions.

Obnova do nového prázdneho projektu: nahraj databázu podľa bodu 2 a potom (adresa je rovnaká ako vyššie)

```
(echo "set session_replication_role = replica;"; gpg -d zaloha.sql.gz.gpg | gunzip) > zaloha.sql
psql "ADRESA" -c "delete from public.settings"
psql "ADRESA" -v ON_ERROR_STOP=1 --single-transaction -f zaloha.sql
```

## Miesto

Free má 500 MB databázy a 1 GB súborov. Husto popísaná strana má do 200 kB, obrázok sa pred nahratím zmenší na najviac 1600 bodov. Keď správca odstráni člena, jeho obrázky ostanú v Storage > `note-images` a dajú sa zmazať ručne. Kto si účet zmaže sám, zmaže aj obrázky.

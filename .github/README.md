<p align="center">
  <a href="https://mailovna.cz"><img src="logo.png" alt="" width="64" height="64"></a>
</p>

<h1 align="center">Mailovna</h1>

<p align="center">
  Newslettery pro české tvůrce. Snadno, rychle a levněji než u konkurence.
</p>

<p align="center">
  <a href="https://mailovna.cz">Web</a> ·
  <a href="https://mailovna.cz/help">Nápověda</a> ·
  <a href="https://mailovna.cz/docs">Dokumentace API</a> ·
  <a href="../LICENSE">Licence AGPL-3.0</a>
</p>

![Přehled výsledků odeslaného newsletteru v Mailovně](../public/help/sending/report.webp)

Napíšete newsletter, pošlete ho odběratelům a zveřejníte na webu. Totéž zvládne přes MCP i váš AI asistent. V tomto repozitáři je celý zdrojový kód služby, která běží na [mailovna.cz](https://mailovna.cz).

> **In English:** Mailovna is a Czech newsletter service, a modified version of [MailCheap](https://github.com/marclou/mailcheap) by Marc Lou. This repository is the source of the version running at mailovna.cz, offered under the AGPL-3.0, section 13. To self-host in English, start from [the original](https://github.com/marclou/mailcheap).

## Co umí

- **Psaní:** editor s obrázky, tlačítky a videi, nebo vlastní HTML. Před odesláním ukáže, co opravit.
- **Rozesílání:** hned, na určený čas, nebo automaticky, třeba po přihlášení k odběru.
- **Kontakty:** import z CSV, štítky, segmenty a přihlašovací formulář s potvrzením odběru.
- **Web newsletteru:** každý newsletter má vlastní web s archivem.
- **Statistiky:** doručení, otevření, prokliky a vývoj počtu odběratelů.
- **Doručitelnost:** ověření domény, odhlášení jedním klepnutím a vyřazování nefunkčních adres.
- **AI a API:** co jde v aplikaci, jde i přes MCP server a REST API.

## Čím se liší od MailCheapu

Mailovna vychází z projektu [MailCheap](https://github.com/marclou/mailcheap), jehož autorem je [Marc Lou](https://x.com/marclou). Upravujeme ho od prosince 2026:

- rozhraní, e-maily, nápověda a texty pro čtenáře jsou česky,
- ceny jsou v korunách a tarify odpovídají menším českým seznamům,
- vlastní jméno, logo, web a právní texty podle českého práva,
- 100 e-mailů zdarma na vyzkoušení,
- odstoupení od smlouvy přes web,
- pomocná služba, která zapisuje DNS záznamy sdílených adres (`dns-broker/`).

Repozitář obsahuje zdrojový kód nasazených verzí, vývoj probíhá odděleně. Z které verze MailCheapu kód vychází, je u každého commitu, takže se dají porovnat. Mailovna není s projektem MailCheap ani s jeho autorem nijak propojená.

## Spuštění u sebe

Potřebujete Node.js 22 nebo 24 a databázi MongoDB.

```bash
git clone https://github.com/ondrejkacmar/mailovna.git
cd mailovna
npm install
cp .env.example .env.local
npm run dev
```

Co která proměnná znamená, popisuje `.env.example`. Úplný návod na provoz na vlastním serveru, včetně Amazon SES, je v [původním README](../README.md) (anglicky). Rozhraní v angličtině zapnete přes `MAILOVNA_LANGUAGE=en`.

```bash
npm run lint
npm test        # část testů potřebuje mongod na PATH
npm run build
```

### Kde co je

| Složka | Obsah |
| --- | --- |
| `app/`, `components/`, `lib/`, `models/` | aplikace, z větší části společná s MailCheapem |
| `i18n/cs/` | české překlady, vkládají se při sestavení |
| `components/marketing/`, `lib/marketing/` | web mailovna.cz |
| `dns-broker/` | služba pro DNS sdílených adres |

## Chyby a bezpečnost

Chybu nahlaste v [Issues](https://github.com/ondrejkacmar/mailovna/issues). Bezpečnostní problém prosím nezveřejňujte a napište na [info@mailovna.cz](mailto:info@mailovna.cz).

## Licence

[GNU Affero General Public License v3.0](../LICENSE).

Původní kód: Copyright (C) 2026 Marc Lou. Úpravy: Copyright (C) 2026 autoři Mailovny.

Licence nedává právo používat jméno a logo Mailovny. Neplatí ani pro fotografie a obrázky v `public/marketing/` a pro loga jiných služeb, která patří jejich vlastníkům. Kdo si službu postaví sám, ať použije vlastní jméno, logo, obrázky a právní texty.

Když kód upravíte a provozujete pro ostatní, musíte jim podle článku 13 nabídnout zdrojový kód své verze. Odkaz se nastavuje v `SOURCE_URL` v `lib/site.js`.

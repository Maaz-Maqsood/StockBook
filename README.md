# StockBook

StockBook is a mobile-first inventory and sales ledger for small businesses. Track products in units, record purchases and sales, and view stock value and profit in your selected currency.

## Features

- Dashboard with stock totals, product values, recent activity, and low-stock alerts.
- Inventory for any kind of product, with quantity and rate entry in 1, 10, or 100 units.
- Purchase, sale, and stock adjustment records, with weighted average purchase costs.
- Selectable currencies with ISO-code labels; changing currency does not convert existing amounts.
- Searchable transaction history, date filters, and reports for a selected period.
- Branded report export as PDF, plus CSV ledger export and JSON backup/restore.
- A Settings menu for currency, English/Urdu, light/dark theme, and business name.
- Local data persistence on the device.

> StockBook currently stores data locally on the device. Cloud sync and account-based access are not implemented.

## Getting started

Install dependencies:

```sh
npm ci
```

Start the Expo development server:

```sh
npm start
```

Use the Expo CLI prompts to open the app on a device or emulator. To run the web version:

```sh
npm run web
```

## Validation

```sh
npm run lint
npx tsc --noEmit
```
import type { Translate } from "../data/translations";
import type { CurrencyCode } from "../data/currencies";
import type { Language, Transaction } from "../types/ledger";
import { createExportFilename } from "./exportFilename";
import { formatCurrency, formatInputDate, formatUnitQuantity } from "./ledger";

export type ReportSummary = {
  purchasesAmount: number;
  purchasedUnits: number;
  salesAmount: number;
  soldUnits: number;
  profit: number;
  adjustmentCount: number;
  transactionCount: number;
  start: string;
  end: string;
  entries: Transaction[];
};

type ReportPdfInput = {
  businessName: string;
  currency: CurrencyCode;
  language: Language;
  summary: ReportSummary;
  t: Translate;
  filename: string;
};

function escapeHtml(value: string) {
  return value
    .replace(/[\u2066-\u2069]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function valueHtml(value: string | number) {
  return escapeHtml(String(value));
}

function getActivityLabel(entry: Transaction, t: Translate) {
  if (entry.type !== "adjustment") return t(entry.type);
  return t(
    entry.direction === "increase"
      ? "adjustmentIncrease"
      : "adjustmentDecrease",
  );
}

export function buildReportPdfHtml({
  businessName,
  currency,
  language,
  summary,
  t,
  filename,
}: ReportPdfInput) {
  const isUrdu = language === "ur";
  const entries = [...summary.entries].sort((a, b) =>
    `${a.date}-${a.id}`.localeCompare(`${b.date}-${b.id}`),
  );
  const transactionRows = entries.length
    ? entries
        .map((entry) => {
          const adjustmentNote =
            entry.type === "adjustment"
              ? `<small class="note">${valueHtml(entry.reason)}</small>`
              : "";
          const rate =
            entry.type === "adjustment"
              ? "—"
              : `${valueHtml(formatCurrency(entry.ratePerUnit, currency))} / ${valueHtml(t("unit"))}`;
          const amount =
            entry.type === "adjustment"
              ? "—"
              : valueHtml(formatCurrency(entry.amount, currency));
          const quantity = formatUnitQuantity(
            entry.quantity,
            t("unit"),
            t("units"),
          );
          return `<tr>
            <td class="date" dir="ltr">${valueHtml(formatInputDate(entry.date))}</td>
            <td><strong>${valueHtml(entry.item)}</strong>${adjustmentNote}</td>
            <td><span class="activity">${valueHtml(getActivityLabel(entry, t))}</span></td>
            <td class="number" dir="ltr">${valueHtml(quantity)}</td>
            <td class="number" dir="ltr">${rate}</td>
            <td class="number" dir="ltr">${amount}</td>
          </tr>`;
        })
        .join("")
    : `<tr><td class="empty" colspan="6">${valueHtml(t("reportNoTransactions"))}</td></tr>`;
  const period = `${formatInputDate(summary.start)} – ${formatInputDate(summary.end)}`;
  const displayBusinessName = businessName.trim() || t("brand");
  const documentTitle = filename.replace(/\.pdf$/i, "");

  return `<!doctype html>
<html lang="${isUrdu ? "ur" : "en"}" dir="${isUrdu ? "rtl" : "ltr"}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${valueHtml(documentTitle)}</title>
    <style>
      @page { size: A4; margin: 14mm; }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        color: #172a23;
        background: #fff;
        font-family: Arial, "Noto Naskh Arabic", "Noto Nastaliq Urdu", sans-serif;
        font-size: 10px;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .report { max-width: 900px; margin: 0 auto; }
      .hero {
        color: #fff;
        background: #12382d;
        border-radius: 18px;
        padding: 26px 28px 22px;
        margin-bottom: 22px;
      }
      .brand-row {
        display: flex;
        align-items: center;
        gap: 13px;
      }
      .mark {
        display: flex;
        width: 54px;
        height: 54px;
        flex: 0 0 54px;
        align-items: center;
        justify-content: center;
        border-radius: 15px;
        background: #1b5140;
      }
      .brand-name { color: #d4e6db; font-size: 9px; font-weight: 700; letter-spacing: 2px; }
      .business-name { margin-top: 4px; font-size: 22px; font-weight: 700; }
      .report-title { margin: 3px 0 0; color: #a9c5b5; font-size: 12px; }
      .tag {
        margin-inline-start: auto;
        padding: 7px 10px;
        border: 1px solid rgba(229,188,108,.4);
        border-radius: 999px;
        color: #f0cf89;
        font-size: 8px;
        font-weight: 700;
        letter-spacing: 1px;
        text-align: center;
      }
      .period {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 16px;
        margin-top: 22px;
        padding-top: 15px;
        border-top: 1px solid rgba(255,255,255,.16);
      }
      .period-label, .generated-label { color: #a9c5b5; font-size: 9px; }
      .period-value { margin-top: 4px; color: #fff; font-size: 14px; font-weight: 700; }
      .generated { text-align: end; }
      .generated-value { margin-top: 4px; color: #fff; font-size: 10px; font-weight: 700; }
      .section-title {
        margin: 0 0 10px;
        color: #52675d;
        font-size: 9px;
        font-weight: 700;
        letter-spacing: 1.2px;
        text-transform: uppercase;
      }
      .metrics { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
      .metric {
        min-height: 92px;
        padding: 15px;
        border: 1px solid #e3e8e0;
        border-radius: 13px;
        background: #fbfcfa;
      }
      .metric-label { color: #718078; font-size: 9px; font-weight: 700; }
      .metric-value { margin-top: 10px; color: #172a23; font-size: 17px; font-weight: 700; }
      .metric-value.green { color: #267a57; }
      .metric-value.red { color: #b85045; }
      .details {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        margin: 12px 0 23px;
        padding: 13px 15px;
        border-radius: 12px;
        background: #eef5ef;
      }
      .detail + .detail { border-inline-start: 1px solid #d7e4d9; padding-inline-start: 15px; }
      .detail-label { color: #687a70; font-size: 9px; }
      .detail-value { margin-top: 5px; color: #18372b; font-size: 12px; font-weight: 700; }
      table { width: 100%; border-collapse: collapse; table-layout: fixed; }
      thead { display: table-header-group; }
      th {
        padding: 9px 7px;
        color: #50665b;
        background: #eef3ef;
        font-size: 8px;
        font-weight: 700;
        text-align: start;
      }
      th:first-child { border-radius: 8px 0 0 8px; }
      th:last-child { border-radius: 0 8px 8px 0; }
      td {
        padding: 9px 7px;
        border-bottom: 1px solid #e9ede8;
        color: #24372e;
        font-size: 8px;
        vertical-align: top;
        overflow-wrap: anywhere;
      }
      tbody tr { page-break-inside: avoid; break-inside: avoid; }
      .date { white-space: nowrap; }
      .number { text-align: end; white-space: nowrap; }
      .activity {
        display: inline-block;
        padding: 4px 7px;
        border-radius: 999px;
        color: #267a57;
        background: #e8f4ec;
        font-size: 7px;
        font-weight: 700;
      }
      .note { display: block; margin-top: 4px; color: #718078; }
      .empty { padding: 22px; color: #718078; text-align: center; }
      .footer {
        display: flex;
        justify-content: space-between;
        margin-top: 22px;
        padding-top: 10px;
        border-top: 1px solid #e3e8e0;
        color: #718078;
        font-size: 8px;
      }
      @media print {
        .hero, .metric, .details, th, .activity { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
      }
    </style>
  </head>
  <body>
    <main class="report">
      <header class="hero">
        <div class="brand-row">
          <div class="mark" aria-hidden="true">
            <svg width="38" height="38" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M7 12.5 20.5 9 24 12v27l-4.5-3L7 38V12.5Z" fill="#F7F7F1"/>
              <path d="M41 12.5 27.5 9 24 12v27l4.5-3L41 38V12.5Z" fill="#F7F7F1"/>
              <path d="M11 18h7M11 23h7M11 28h5" stroke="#267A57" stroke-width="2.5" stroke-linecap="round"/>
              <path d="m28 27 5-5 3 2 6-8" stroke="#E5BC6C" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M38 16h4v4" stroke="#E5BC6C" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div>
            <div class="brand-name">STOCKBOOK</div>
            <div class="business-name">${valueHtml(displayBusinessName)}</div>
            <p class="report-title">${valueHtml(t("reports"))}</p>
          </div>
          <div class="tag">${valueHtml(t("reportTagline"))}</div>
        </div>
        <div class="period">
          <div>
            <div class="period-label">${valueHtml(t("reportPeriod"))}</div>
            <div class="period-value" dir="ltr">${valueHtml(period)}</div>
          </div>
          <div class="generated">
            <div class="generated-label">${valueHtml(t("reportGeneratedOn"))}</div>
            <div class="generated-value" dir="ltr">${valueHtml(formatInputDate(new Date().toISOString().slice(0, 10)))}</div>
          </div>
        </div>
      </header>

      <section>
        <h2 class="section-title">${valueHtml(t("reportSummaryTitle"))}</h2>
        <div class="metrics">
          <div class="metric">
            <div class="metric-label">${valueHtml(t("purchaseTotal"))}</div>
            <div class="metric-value" dir="ltr">${valueHtml(formatCurrency(summary.purchasesAmount, currency))}</div>
          </div>
          <div class="metric">
            <div class="metric-label">${valueHtml(t("salesTotal"))}</div>
            <div class="metric-value" dir="ltr">${valueHtml(formatCurrency(summary.salesAmount, currency))}</div>
          </div>
          <div class="metric">
            <div class="metric-label">${valueHtml(t("realizedProfit"))}</div>
            <div class="metric-value ${summary.profit >= 0 ? "green" : "red"}" dir="ltr">${valueHtml(formatCurrency(summary.profit, currency))}</div>
          </div>
        </div>
        <div class="details">
          <div class="detail">
            <div class="detail-label">${valueHtml(t("purchasedQuantity"))}</div>
            <div class="detail-value" dir="ltr">${valueHtml(formatUnitQuantity(summary.purchasedUnits, t("unit"), t("units")))}</div>
          </div>
          <div class="detail">
            <div class="detail-label">${valueHtml(t("soldQuantity"))}</div>
            <div class="detail-value" dir="ltr">${valueHtml(formatUnitQuantity(summary.soldUnits, t("unit"), t("units")))}</div>
          </div>
          <div class="detail">
            <div class="detail-label">${valueHtml(t("stockAdjustments"))}</div>
            <div class="detail-value" dir="ltr">${valueHtml(summary.adjustmentCount)}</div>
          </div>
        </div>
      </section>

      <section>
        <h2 class="section-title">${valueHtml(t("reportTransactionsTitle"))} · ${valueHtml(summary.transactionCount)} ${valueHtml(t(summary.transactionCount === 1 ? "transaction" : "transactions"))}</h2>
        <table>
          <thead>
            <tr>
              <th>${valueHtml(t("reportDate"))}</th>
              <th>${valueHtml(t("itemName"))}</th>
              <th>${valueHtml(t("reportType"))}</th>
              <th class="number">${valueHtml(t("quantity"))}</th>
              <th class="number">${valueHtml(t("reportRatePerUnit"))}</th>
              <th class="number">${valueHtml(t("reportAmount"))}</th>
            </tr>
          </thead>
          <tbody>${transactionRows}</tbody>
        </table>
      </section>
      <footer class="footer">
        <span>${valueHtml(t("reportGeneratedBy"))}</span>
        <span>${valueHtml(t("brand"))} · ${valueHtml(displayBusinessName)}</span>
      </footer>
    </main>
  </body>
</html>`;
}

export function createReportPdfFilename(
  businessName: string,
  exportDate: string,
) {
  return createExportFilename(
    "Report",
    businessName,
    exportDate,
    "pdf",
  );
}

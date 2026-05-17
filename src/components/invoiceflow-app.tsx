"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Building2,
  Copy,
  FileText,
  GripHorizontal,
  NotebookPen,
  Plus,
  Printer,
  ReceiptText,
  Save,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/field";

type DocumentType = "Quote" | "Invoice";
type Currency = "EUR" | "USD" | "GBP";

type LineItem = {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
};

type PartyDetails = {
  name: string;
  company?: string;
  email: string;
  phone?: string;
  address: string;
  vatNumber?: string;
  paymentTerms?: string;
};

type DocumentData = {
  id: string;
  documentType: DocumentType;
  documentNumber: string;
  issueDate: string;
  dueDate: string;
  currency: Currency;
  notes: string;
  paymentInstructions: string;
  business: PartyDetails;
  client: PartyDetails;
  lineItems: LineItem[];
};

type DraftSummary = {
  id: string;
  label: string;
  secondary: string;
};

type ValidationErrors = {
  clientName?: string;
  lineItems?: string;
  quantity?: Record<string, string>;
  unitPrice?: Record<string, string>;
};

const storageKey = "invoiceflow-drafts-v1";

const draftSeeds: DocumentData[] = [
  {
    id: "draft-inv-2025-001",
    documentType: "Invoice",
    documentNumber: "INV-2025-001",
    issueDate: "2025-01-14",
    dueDate: "2025-01-28",
    currency: "EUR",
    notes:
      "Thank you for the opportunity to support your Q1 campaign rollout.",
    paymentInstructions:
      "Please transfer to IBAN BE68 5390 0754 7034, BIC KREDBEBB. Include the invoice number as payment reference.",
    business: {
      name: "North Harbour Studio",
      email: "accounts@northharbour.studio",
      phone: "+32 9 298 14 62",
      address: "Lange Steenstraat 18\n9000 Ghent\nBelgium",
      vatNumber: "BE 0742.661.819",
      paymentTerms: "14 days net",
    },
    client: {
      name: "Annelies De Smet",
      company: "March & Pine Retail",
      email: "annelies@marchandpine.eu",
      address: "Dampoortstraat 44\n2000 Antwerp\nBelgium",
    },
    lineItems: [
      {
        id: "line-1",
        description: "Campaign rollout coordination",
        quantity: 6,
        unitPrice: 95,
        taxRate: 21,
      },
      {
        id: "line-2",
        description: "Artwork versioning and export package",
        quantity: 2,
        unitPrice: 180,
        taxRate: 21,
      },
    ],
  },
  {
    id: "draft-quo-2025-002",
    documentType: "Quote",
    documentNumber: "QUO-2025-002",
    issueDate: "2025-02-04",
    dueDate: "2025-02-18",
    currency: "EUR",
    notes:
      "Estimate valid for 21 days. Work can start within one week of approval.",
    paymentInstructions:
      "A 30% kickoff deposit is requested once the quote is approved.",
    business: {
      name: "North Harbour Studio",
      email: "accounts@northharbour.studio",
      phone: "+32 9 298 14 62",
      address: "Lange Steenstraat 18\n9000 Ghent\nBelgium",
      vatNumber: "BE 0742.661.819",
      paymentTerms: "30% deposit, balance on delivery",
    },
    client: {
      name: "Jonas Meyers",
      company: "Atelier Veld",
      email: "jonas@atelierveld.com",
      address: "Smedenstraat 11\n8000 Bruges\nBelgium",
    },
    lineItems: [
      {
        id: "line-3",
        description: "Website copy refinement",
        quantity: 8,
        unitPrice: 72,
        taxRate: 21,
      },
      {
        id: "line-4",
        description: "Invoicing template setup",
        quantity: 1,
        unitPrice: 260,
        taxRate: 21,
      },
    ],
  },
  {
    id: "draft-inv-2025-003",
    documentType: "Invoice",
    documentNumber: "INV-2025-003",
    issueDate: "2025-03-09",
    dueDate: "2025-03-23",
    currency: "GBP",
    notes:
      "This invoice reflects the final balance after approval of the March project review.",
    paymentInstructions:
      "Please settle by bank transfer to Sort Code 23-14-70, Account 72819455.",
    business: {
      name: "North Harbour Studio",
      email: "accounts@northharbour.studio",
      phone: "+32 9 298 14 62",
      address: "Lange Steenstraat 18\n9000 Ghent\nBelgium",
      vatNumber: "BE 0742.661.819",
      paymentTerms: "14 days net",
    },
    client: {
      name: "Freya Collins",
      company: "Field Ledger Ltd",
      email: "freya@fieldledger.co.uk",
      address: "17 Redchurch Street\nLondon E2 7DJ\nUnited Kingdom",
    },
    lineItems: [
      {
        id: "line-5",
        description: "Operations documentation pack",
        quantity: 3,
        unitPrice: 210,
        taxRate: 20,
      },
    ],
  },
];

function cloneDraft(data: DocumentData): DocumentData {
  return JSON.parse(JSON.stringify(data)) as DocumentData;
}

function createLineItem(): LineItem {
  return {
    id: `line-${Math.random().toString(36).slice(2, 9)}`,
    description: "",
    quantity: 1,
    unitPrice: 0,
    taxRate: 21,
  };
}

function getDraftSummaries(drafts: DocumentData[]): DraftSummary[] {
  return drafts.map((draft) => ({
    id: draft.id,
    label: draft.documentNumber,
    secondary: `${draft.documentType} for ${draft.client.company || draft.client.name}`,
  }));
}

function getCurrencyFormatter(currency: Currency) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatMoney(value: number, currency: Currency) {
  return getCurrencyFormatter(currency).format(value);
}

function formatReadableDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

function calculateTotals(lineItems: LineItem[]) {
  return lineItems.reduce(
    (totals, item) => {
      const lineSubtotal = item.quantity * item.unitPrice;
      const lineTax = lineSubtotal * (item.taxRate / 100);

      totals.subtotal += lineSubtotal;
      totals.tax += lineTax;
      totals.total += lineSubtotal + lineTax;

      return totals;
    },
    { subtotal: 0, tax: 0, total: 0 },
  );
}

function validateDocument(document: DocumentData): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!document.client.name.trim()) {
    errors.clientName = "Add a client name before sharing the document.";
  }

  if (document.lineItems.length === 0) {
    errors.lineItems = "At least one line item is required.";
  }

  for (const item of document.lineItems) {
    if (item.quantity <= 0) {
      errors.quantity = {
        ...errors.quantity,
        [item.id]: "Quantity must be greater than zero.",
      };
    }

    if (item.unitPrice <= 0) {
      errors.unitPrice = {
        ...errors.unitPrice,
        [item.id]: "Unit price must be greater than zero.",
      };
    }
  }

  return errors;
}

function updateDocument<T extends keyof DocumentData>(
  document: DocumentData,
  key: T,
  value: DocumentData[T],
) {
  return {
    ...document,
    [key]: value,
  };
}

export function InvoiceFlowApp() {
  const [drafts, setDrafts] = useState<DocumentData[]>(draftSeeds);
  const [document, setDocument] = useState<DocumentData>(cloneDraft(draftSeeds[0]));
  const [saveMessage, setSaveMessage] = useState("Drafts are stored in your browser.");

  useEffect(() => {
    const saved = window.localStorage.getItem(storageKey);

    if (!saved) {
      window.localStorage.setItem(storageKey, JSON.stringify(draftSeeds));
      return;
    }

    try {
      const parsed = JSON.parse(saved) as DocumentData[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        requestAnimationFrame(() => {
          setDrafts(parsed);
          setDocument(cloneDraft(parsed[0]));
        });
      }
    } catch {
      window.localStorage.setItem(storageKey, JSON.stringify(draftSeeds));
    }
  }, []);

  const totals = useMemo(() => calculateTotals(document.lineItems), [document.lineItems]);
  const amountDue = totals.total;
  const draftSummaries = useMemo(() => getDraftSummaries(drafts), [drafts]);
  const validation = useMemo(() => validateDocument(document), [document]);

  function patchDocument(nextDocument: DocumentData) {
    setDocument(nextDocument);
  }

  function handleTopLevelChange<T extends keyof DocumentData>(
    key: T,
    value: DocumentData[T],
  ) {
    patchDocument(updateDocument(document, key, value));
  }

  function handlePartyChange(
    party: "business" | "client",
    field: keyof PartyDetails,
    value: string,
  ) {
    patchDocument({
      ...document,
      [party]: {
        ...document[party],
        [field]: value,
      },
    });
  }

  function handleLineItemChange(
    id: string,
    field: keyof LineItem,
    value: string | number,
  ) {
    patchDocument({
      ...document,
      lineItems: document.lineItems.map((item) =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    });
  }

  function handleAddLineItem() {
    patchDocument({
      ...document,
      lineItems: [...document.lineItems, createLineItem()],
    });
  }

  function handleRemoveLineItem(id: string) {
    patchDocument({
      ...document,
      lineItems: document.lineItems.filter((item) => item.id !== id),
    });
  }

  function handleLoadDraft(id: string) {
    const draft = drafts.find((entry) => entry.id === id);
    if (!draft) return;

    patchDocument(cloneDraft(draft));
    setSaveMessage(`Loaded ${draft.documentNumber}.`);
  }

  function handleSaveDraft() {
    const snapshot = cloneDraft(document);
    const nextDrafts = [snapshot, ...drafts.filter((draft) => draft.id !== snapshot.id)].slice(
      0,
      3,
    );

    setDrafts(nextDrafts);
    window.localStorage.setItem(storageKey, JSON.stringify(nextDrafts));
    setSaveMessage(`${snapshot.documentNumber} saved locally.`);
  }

  function handlePrint() {
    window.print();
  }

  async function handleCopySummary() {
    const summary = [
      `${document.documentType} ${document.documentNumber}`,
      `Client: ${document.client.name || "Not set"}`,
      `Subtotal: ${formatMoney(totals.subtotal, document.currency)}`,
      `Tax: ${formatMoney(totals.tax, document.currency)}`,
      `Amount due: ${formatMoney(amountDue, document.currency)}`,
      `Terms: ${document.business.paymentTerms || "Not set"}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(summary);
      setSaveMessage("Payment summary copied to clipboard.");
    } catch {
      setSaveMessage("Clipboard access was blocked in this browser.");
    }
  }

  return (
    <main className="print-shell mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
      <div className="print-hidden mb-6 flex flex-col gap-4 rounded-[32px] border border-[rgba(159,176,199,0.16)] bg-[rgba(6,16,30,0.84)] p-5 shadow-[0_24px_70px_rgba(2,8,18,0.42)] backdrop-blur md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <div className="mb-3 flex items-center gap-3 text-[var(--accent-strong)]">
            <ReceiptText className="h-5 w-5" />
            <span className="text-xs font-semibold uppercase tracking-[0.24em]">
              InvoiceFlow
            </span>
          </div>
          <h1 className="text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
            Quotes and invoices without the back-and-forth of editing old files.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--muted)] sm:text-base">
            Built as a practical document workflow for independent studios, contractors,
            and small teams that need clean numbers, consistent details, and a preview
            they can send with confidence.
          </p>
        </div>

        <Card className="w-full max-w-md bg-[linear-gradient(180deg,rgba(14,29,49,0.96),rgba(8,19,34,0.96))] p-5">
          <p className="text-sm font-medium text-[var(--foreground)]">Business value</p>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            InvoiceFlow helps freelancers and small businesses turn quotes and invoices
            into a repeatable process instead of editing Word documents manually.
          </p>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,760px)_minmax(420px,1fr)]">
        <section className="print-hidden space-y-6">
          <Card>
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.2em] text-[var(--accent-strong)]">
                  Document setup
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-white">
                  Prepare the document
                </h2>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button variant="secondary" onClick={handleSaveDraft}>
                  <Save className="mr-2 h-4 w-4" />
                  Save draft
                </Button>
                <Button variant="secondary" onClick={handleCopySummary}>
                  <Copy className="mr-2 h-4 w-4" />
                  Copy payment summary
                </Button>
                <Button onClick={handlePrint}>
                  <Printer className="mr-2 h-4 w-4" />
                  Print / Save as PDF
                </Button>
              </div>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <Field label="Document type">
                <div className="grid grid-cols-2 gap-2">
                  {(["Quote", "Invoice"] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => handleTopLevelChange("documentType", type)}
                      className={`rounded-2xl border px-4 py-3 text-left text-sm transition ${
                        document.documentType === type
                          ? "border-[var(--accent-strong)] bg-[rgba(47,180,238,0.12)] text-[var(--accent)]"
                          : "border-[rgba(159,176,199,0.16)] bg-[rgba(13,27,46,0.72)] text-[var(--ink-soft)] hover:bg-[rgba(16,35,58,0.92)]"
                      }`}
                    >
                      <span className="flex items-center gap-2 font-medium">
                        {type === "Quote" ? (
                          <NotebookPen className="h-4 w-4" />
                        ) : (
                          <FileText className="h-4 w-4" />
                        )}
                        {type}
                      </span>
                    </button>
                  ))}
                </div>
              </Field>

              <Field label="Document number">
                <Input
                  value={document.documentNumber}
                  onChange={(event) =>
                    handleTopLevelChange("documentNumber", event.target.value)
                  }
                />
              </Field>

              <Field label="Currency">
                <Select
                  value={document.currency}
                  onChange={(event) =>
                    handleTopLevelChange("currency", event.target.value as Currency)
                  }
                >
                  <option value="EUR">EUR</option>
                  <option value="USD">USD</option>
                  <option value="GBP">GBP</option>
                </Select>
              </Field>

              <Field label="Issue date">
                <Input
                  type="date"
                  value={document.issueDate}
                  onChange={(event) =>
                    handleTopLevelChange("issueDate", event.target.value)
                  }
                />
              </Field>

              <Field label="Due date">
                <Input
                  type="date"
                  value={document.dueDate}
                  onChange={(event) => handleTopLevelChange("dueDate", event.target.value)}
                />
              </Field>
            </div>

            <p className="mt-4 text-sm text-[var(--muted)]">{saveMessage}</p>
          </Card>

          <Card>
            <div className="flex items-center gap-3">
              <Building2 className="h-5 w-5 text-[var(--accent-strong)]" />
              <div>
                <h2 className="text-xl font-semibold tracking-[-0.02em] text-white">
                  Business details
                </h2>
                <p className="text-sm text-[var(--muted)]">
                  Details shown on the document header and payment section.
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <Field label="Business name">
                <Input
                  value={document.business.name}
                  onChange={(event) =>
                    handlePartyChange("business", "name", event.target.value)
                  }
                />
              </Field>
              <Field label="Email">
                <Input
                  value={document.business.email}
                  onChange={(event) =>
                    handlePartyChange("business", "email", event.target.value)
                  }
                />
              </Field>
              <Field label="Phone">
                <Input
                  value={document.business.phone}
                  onChange={(event) =>
                    handlePartyChange("business", "phone", event.target.value)
                  }
                />
              </Field>
              <Field label="VAT number / company number">
                <Input
                  value={document.business.vatNumber}
                  onChange={(event) =>
                    handlePartyChange("business", "vatNumber", event.target.value)
                  }
                />
              </Field>
              <Field label="Address" hint="Use line breaks for a postal-style block.">
                <Textarea
                  value={document.business.address}
                  onChange={(event) =>
                    handlePartyChange("business", "address", event.target.value)
                  }
                />
              </Field>
              <Field label="Payment terms">
                <Textarea
                  value={document.business.paymentTerms}
                  onChange={(event) =>
                    handlePartyChange("business", "paymentTerms", event.target.value)
                  }
                />
              </Field>
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-3">
              <ReceiptText className="h-5 w-5 text-[var(--accent-strong)]" />
              <div>
                <h2 className="text-xl font-semibold tracking-[-0.02em] text-white">
                  Client details
                </h2>
                <p className="text-sm text-[var(--muted)]">
                  The client block can stay lightweight but should still be complete.
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <Field label="Client name" error={validation.clientName}>
                <Input
                  value={document.client.name}
                  onChange={(event) =>
                    handlePartyChange("client", "name", event.target.value)
                  }
                />
              </Field>
              <Field label="Company">
                <Input
                  value={document.client.company}
                  onChange={(event) =>
                    handlePartyChange("client", "company", event.target.value)
                  }
                />
              </Field>
              <Field label="Email">
                <Input
                  value={document.client.email}
                  onChange={(event) =>
                    handlePartyChange("client", "email", event.target.value)
                  }
                />
              </Field>
              <Field label="Address" hint="Line breaks carry through to the preview.">
                <Textarea
                  value={document.client.address}
                  onChange={(event) =>
                    handlePartyChange("client", "address", event.target.value)
                  }
                />
              </Field>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold tracking-[-0.02em] text-white">
                  Line items
                </h2>
                <p className="text-sm text-[var(--muted)]">
                  Quantities, rate, and VAT update the totals immediately.
                </p>
              </div>
              <Button variant="secondary" onClick={handleAddLineItem}>
                <Plus className="mr-2 h-4 w-4" />
                Add item
              </Button>
            </div>

            {validation.lineItems ? (
              <p className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {validation.lineItems}
              </p>
            ) : null}

            {document.lineItems.length === 0 ? (
              <div className="mt-5 rounded-[26px] border border-dashed border-[var(--paper-border)] bg-[rgba(255,255,255,0.55)] px-6 py-10 text-center">
                <GripHorizontal className="mx-auto h-6 w-6 text-[var(--muted)]" />
                <p className="mt-3 text-base font-medium text-[var(--ink-soft)]">
                  No line items yet
                </p>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  Add your first service or product so the preview can calculate the
                  document totals.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {document.lineItems.map((item, index) => (
                  <div
                    key={item.id}
                    className="rounded-[26px] border border-[rgba(159,176,199,0.16)] bg-[rgba(13,27,46,0.72)] p-4"
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <p className="text-sm font-medium text-[var(--ink-soft)]">
                        Item {index + 1}
                      </p>
                      <Button
                        variant="ghost"
                        className="h-9 px-3 text-rose-700 hover:bg-rose-50"
                        onClick={() => handleRemoveLineItem(item.id)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Remove
                      </Button>
                    </div>

                    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.8fr)_repeat(3,minmax(0,0.8fr))]">
                      <Field label="Description">
                        <Input
                          value={item.description}
                          onChange={(event) =>
                            handleLineItemChange(item.id, "description", event.target.value)
                          }
                        />
                      </Field>
                      <Field label="Quantity" error={validation.quantity?.[item.id]}>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.quantity}
                          onChange={(event) =>
                            handleLineItemChange(
                              item.id,
                              "quantity",
                              Number(event.target.value),
                            )
                          }
                        />
                      </Field>
                      <Field label="Unit price" error={validation.unitPrice?.[item.id]}>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.unitPrice}
                          onChange={(event) =>
                            handleLineItemChange(
                              item.id,
                              "unitPrice",
                              Number(event.target.value),
                            )
                          }
                        />
                      </Field>
                      <Field label="VAT / tax %">
                        <Input
                          type="number"
                          min="0"
                          step="0.1"
                          value={item.taxRate}
                          onChange={(event) =>
                            handleLineItemChange(
                              item.id,
                              "taxRate",
                              Number(event.target.value),
                            )
                          }
                        />
                      </Field>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <h2 className="text-xl font-semibold tracking-[-0.02em] text-white">
              Notes and payment instructions
            </h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <Field label="Notes">
                <Textarea
                  value={document.notes}
                  onChange={(event) => handleTopLevelChange("notes", event.target.value)}
                />
              </Field>
              <Field label="Payment instructions">
                <Textarea
                  value={document.paymentInstructions}
                  onChange={(event) =>
                    handleTopLevelChange("paymentInstructions", event.target.value)
                  }
                />
              </Field>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold tracking-[-0.02em] text-white">
                  Saved drafts
                </h2>
                <p className="text-sm text-[var(--muted)]">
                  Keep a small working set of recent documents in local storage.
                </p>
              </div>
            </div>
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {draftSummaries.map((draft) => (
                <button
                  key={draft.id}
                  type="button"
                  onClick={() => handleLoadDraft(draft.id)}
                  className={`rounded-[24px] border p-4 text-left transition ${
                    draft.label === document.documentNumber
                      ? "border-[var(--accent-strong)] bg-[rgba(47,180,238,0.12)]"
                      : "border-[rgba(159,176,199,0.16)] bg-[rgba(13,27,46,0.72)] hover:bg-[rgba(16,35,58,0.92)]"
                  }`}
                >
                  <p className="font-medium text-white">{draft.label}</p>
                  <p className="mt-1 text-sm text-[var(--muted)]">{draft.secondary}</p>
                </button>
              ))}
            </div>
          </Card>
        </section>

        <aside className="xl:sticky xl:top-6 xl:self-start">
          <div className="print-preview rounded-[30px] border border-[rgba(213,222,234,0.82)] bg-[var(--paper)] p-4 shadow-[0_40px_100px_rgba(3,10,22,0.28)] sm:p-7">
            <div className="mb-8 flex items-start justify-between gap-6 border-b border-[var(--paper-border)] pb-7">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--accent-strong)]">
                  {document.documentType}
                </p>
                <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-900">
                  {document.documentNumber}
                </h2>
                <p className="mt-4 max-w-sm text-sm leading-6 text-[var(--muted)]">
                  Prepared for straightforward record keeping, clean client handoff, and
                  a more repeatable billing process.
                </p>
              </div>

              <div className="text-right text-sm leading-6 text-[var(--ink-soft)]">
                <p className="font-semibold text-slate-900">{document.business.name}</p>
                <p className="whitespace-pre-line">{document.business.address}</p>
                <p>{document.business.email}</p>
                <p>{document.business.phone}</p>
                <p>{document.business.vatNumber}</p>
              </div>
            </div>

            <div className="grid gap-8 border-b border-[var(--paper-border)] pb-7 md:grid-cols-[1.1fr_0.9fr]">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[var(--accent-strong)]">
                  Bill to
                </p>
                <div className="mt-3 text-sm leading-6 text-[var(--ink-soft)]">
                  <p className="font-semibold text-slate-900">{document.client.name || "Client name"}</p>
                  {document.client.company ? <p>{document.client.company}</p> : null}
                  <p>{document.client.email}</p>
                  <p className="whitespace-pre-line">{document.client.address}</p>
                </div>
              </div>

              <div className="grid gap-4 text-sm text-[var(--ink-soft)] sm:grid-cols-2 md:grid-cols-1">
                <div className="rounded-2xl bg-[rgba(47,180,238,0.08)] p-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                    Issue date
                  </p>
                  <p className="mt-2 font-medium text-slate-900">
                    {formatReadableDate(document.issueDate)}
                  </p>
                </div>
                <div className="rounded-2xl bg-[rgba(47,180,238,0.08)] p-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                    Due date
                  </p>
                  <p className="mt-2 font-medium text-slate-900">
                    {formatReadableDate(document.dueDate)}
                  </p>
                </div>
                <div className="rounded-2xl bg-[rgba(47,180,238,0.08)] p-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                    Terms
                  </p>
                  <p className="mt-2 font-medium text-slate-900">
                    {document.business.paymentTerms || "Not set"}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-7 overflow-hidden rounded-[28px] border border-[var(--paper-border)]">
              <div className="grid grid-cols-[minmax(0,1.8fr)_0.6fr_0.8fr_0.6fr_0.9fr] gap-3 bg-[rgba(47,180,238,0.08)] px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--ink-soft)]">
                <span>Description</span>
                <span>Qty</span>
                <span>Rate</span>
                <span>VAT</span>
                <span className="text-right">Amount</span>
              </div>

              {document.lineItems.length === 0 ? (
                <div className="px-4 py-12 text-center text-sm text-[var(--muted)]">
                  Add a line item to generate the document totals.
                </div>
              ) : (
                <div className="divide-y divide-[var(--paper-border)] bg-white">
                  {document.lineItems.map((item) => {
                    const amount = item.quantity * item.unitPrice;
                    return (
                      <div
                        key={item.id}
                        className="grid grid-cols-[minmax(0,1.8fr)_0.6fr_0.8fr_0.6fr_0.9fr] gap-3 px-4 py-4 text-sm text-[var(--ink-soft)]"
                      >
                        <span className="font-medium text-slate-900">
                          {item.description || "Untitled line item"}
                        </span>
                        <span>{item.quantity.toFixed(2).replace(/\.00$/, "")}</span>
                        <span>{formatMoney(item.unitPrice, document.currency)}</span>
                        <span>{item.taxRate}%</span>
                        <span className="text-right font-medium text-slate-900">
                          {formatMoney(amount, document.currency)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="mt-7 grid gap-6 md:grid-cols-[1fr_280px]">
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--accent-strong)]">
                    Notes
                  </p>
                  <p className="mt-3 whitespace-pre-line text-sm leading-6 text-[var(--ink-soft)]">
                    {document.notes || "No notes added."}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--accent-strong)]">
                    Payment instructions
                  </p>
                  <p className="mt-3 whitespace-pre-line text-sm leading-6 text-[var(--ink-soft)]">
                    {document.paymentInstructions || "No payment instructions added."}
                  </p>
                </div>
              </div>

              <div className="rounded-[24px] border border-[var(--paper-border)] bg-[rgba(237,246,255,0.72)] p-5">
                <div className="flex items-center justify-between border-b border-[var(--paper-border)] py-3 text-sm text-[var(--ink-soft)]">
                  <span>Subtotal</span>
                  <span>{formatMoney(totals.subtotal, document.currency)}</span>
                </div>
                <div className="flex items-center justify-between border-b border-[var(--paper-border)] py-3 text-sm text-[var(--ink-soft)]">
                  <span>VAT / tax</span>
                  <span>{formatMoney(totals.tax, document.currency)}</span>
                </div>
                <div className="flex items-center justify-between border-b border-[var(--paper-border)] py-3 text-sm text-[var(--ink-soft)]">
                  <span>Total</span>
                  <span>{formatMoney(totals.total, document.currency)}</span>
                </div>
                <div className="flex items-center justify-between pt-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                      Amount due
                    </p>
                    <p className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-900">
                      {formatMoney(amountDue, document.currency)}
                    </p>
                  </div>
                  <div className="rounded-full bg-[rgba(52,98,77,0.12)] px-3 py-1 text-xs font-semibold text-[var(--success)]">
                    Ready to send
                  </div>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}

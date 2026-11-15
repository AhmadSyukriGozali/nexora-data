"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";

import {
  buttonGhost,
  buttonPrimary,
  buttonSmall,
  buttonSmallDanger,
  buttonSmallSuccess,
  Field,
  FormActions,
  FormError,
  inputClass,
} from "@/components/admin/form-controls";
import { Badge, Card, EmptyState, StatStrip } from "@/components/admin/ui";
import { apiRequest } from "@/lib/admin/client-api";
import {
  booleanValue,
  emptyToNull,
  numberValue,
  textValue,
} from "@/lib/admin/form-utils";
import { formatDateTime } from "@/lib/admin/format";
import type {
  DeviceType,
  Rate,
  RateKind,
  RateProposal,
} from "@/lib/admin/types";

type SubmitResponse = {
  proposal_id: string;
  rate_id: string | null;
  applied: boolean;
};

const kindLabels: Record<RateKind, string> = {
  keluhan: "Estimasi keluhan",
  tabel: "Tabel tarif ringkas",
};

const kindHints: Record<RateKind, string> = {
  keluhan: "Dipakai alat estimasi interaktif di halaman /tarif.",
  tabel: "Baris tabel per perangkat; sel tanpa data tampil sebagai “—”.",
};

const deviceLabels: Record<DeviceType, string> = {
  hp: "HP",
  laptop: "Laptop",
  pc: "PC",
  printer: "Printer",
};

function RateListItem({
  rate,
  canManage,
  busy,
  onEdit,
  onToggle,
}: {
  rate: Rate;
  canManage: boolean;
  busy: boolean;
  onEdit: (rate: Rate) => void;
  onToggle: (rate: Rate) => void;
}) {
  return (
    <li className="flex flex-wrap items-start gap-3 px-4 py-3">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={rate.kind === "keluhan" ? "blue" : "neutral"}>
            {deviceLabels[rate.device_type]}
          </Badge>
          <span className="text-[13.5px] font-semibold text-[color:var(--bjork-text)]">
            {rate.label}
          </span>
          {rate.is_active ? null : <Badge tone="amber">Nonaktif</Badge>}
        </div>
        {rate.detail ? (
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[color:var(--bjork-text-muted)]">
            {rate.detail}
          </p>
        ) : null}
      </div>

      <p className="shrink-0 font-mono text-[12.5px] tabular-nums text-[color:var(--bjork-text)]">
        {rate.price_label}
      </p>

      {canManage ? (
        <div className="flex shrink-0 gap-1.5">
          <button
            type="button"
            className={buttonSmall}
            onClick={() => onEdit(rate)}
            disabled={busy}
          >
            Ubah
          </button>
          <button
            type="button"
            className={rate.is_active ? buttonSmallDanger : buttonSmallSuccess}
            onClick={() => onToggle(rate)}
            disabled={busy}
          >
            {rate.is_active ? "Nonaktifkan" : "Aktifkan"}
          </button>
        </div>
      ) : null}
    </li>
  );
}

function ProposalItem({
  proposal,
  current,
  isOwner,
  busy,
  onApprove,
  onReject,
}: {
  proposal: RateProposal;
  current: Rate | undefined;
  isOwner: boolean;
  busy: boolean;
  onApprove: () => void;
  onReject: (note: string) => void;
}) {
  const changes: string[] = [];

  if (!current) {
    changes.push("Tarif baru");
  } else {
    if (current.label !== proposal.label) {
      changes.push(`Nama: ${current.label} → ${proposal.label}`);
    }
    if (current.price_label !== proposal.price_label) {
      changes.push(`Harga: ${current.price_label} → ${proposal.price_label}`);
    }
    if (current.device_type !== proposal.device_type) {
      changes.push(
        `Perangkat: ${deviceLabels[current.device_type]} → ${deviceLabels[proposal.device_type]}`,
      );
    }
    if (current.kind !== proposal.kind) {
      changes.push(`Jenis: ${kindLabels[current.kind]} → ${kindLabels[proposal.kind]}`);
    }
    if (current.detail !== proposal.detail) changes.push("Detail berubah");
    if (current.sort_order !== proposal.sort_order) changes.push("Urutan berubah");
    if (current.is_active !== proposal.is_active) {
      changes.push(proposal.is_active ? "Akan diaktifkan" : "Akan dinonaktifkan");
    }
  }

  const tone =
    proposal.status === "menunggu"
      ? "amber"
      : proposal.status === "disetujui"
        ? "green"
        : "red";

  return (
    <li className="space-y-2 px-4 py-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={tone}>{proposal.status}</Badge>
        <Badge tone="neutral">{deviceLabels[proposal.device_type]}</Badge>
        <span className="text-[13.5px] font-semibold text-[color:var(--bjork-text)]">
          {proposal.label}
        </span>
        <span className="font-mono text-[12px] text-[color:var(--bjork-text-muted)]">
          {proposal.price_label}
        </span>
      </div>

      <p className="text-xs text-[color:var(--bjork-text-muted)]">
        {proposal.requester?.full_name ?? "Staf"} ·{" "}
        {formatDateTime(proposal.created_at)} · {kindLabels[proposal.kind]}
      </p>

      {changes.length > 0 ? (
        <ul className="space-y-0.5 text-xs text-[color:var(--bjork-text-muted)]">
          {changes.map((change) => (
            <li key={change}>{change}</li>
          ))}
        </ul>
      ) : null}

      {proposal.review_note ? (
        <p className="text-xs italic text-[color:var(--bjork-text-muted)]">
          Catatan: {proposal.review_note}
        </p>
      ) : null}

      {isOwner && proposal.status === "menunggu" ? (
        <div className="flex flex-wrap items-end gap-2 pt-1">
          <button
            type="button"
            className={buttonSmallSuccess}
            onClick={onApprove}
            disabled={busy}
          >
            {busy ? "Memproses…" : "Setujui"}
          </button>
          <form
            className="flex flex-wrap items-end gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              const note = textValue(
                new FormData(event.currentTarget).get("note"),
              );
              onReject(note);
            }}
          >
            <Field label="Alasan penolakan" hint="Opsional, maksimal 300 karakter.">
              <input
                name="note"
                maxLength={300}
                className={inputClass}
                placeholder="Contoh: harga belum termasuk part"
              />
            </Field>
            <button
              type="submit"
              className={buttonSmallDanger}
              disabled={busy}
            >
              Tolak
            </button>
          </form>
        </div>
      ) : null}
    </li>
  );
}

export function RateManager({
  rates,
  proposals,
  canManage,
  isOwner,
}: {
  rates: Rate[];
  proposals: RateProposal[];
  canManage: boolean;
  isOwner: boolean;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"aktif" | "pengajuan">("aktif");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Rate | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const ratesById = useMemo(
    () => new Map(rates.map((rate) => [rate.id, rate])),
    [rates],
  );

  const activeCount = rates.filter((rate) => rate.is_active).length;
  const pendingCount = proposals.filter(
    (proposal) => proposal.status === "menunggu",
  ).length;

  function openForm(rate: Rate | null) {
    setEditing(rate);
    setFormOpen(true);
    setFormKey((value) => value + 1);
    setError(null);
    setNotice(null);
    requestAnimationFrame(() => {
      document.getElementById("rate-form")?.scrollIntoView({ block: "start" });
    });
  }

  async function submitChange(
    payload: Record<string, unknown>,
    successMessage: string,
  ) {
    setBusy(true);
    setError(null);
    setNotice(null);

    const result = await apiRequest<SubmitResponse>(
      "/api/admin/rates/proposals",
      { method: "POST", body: JSON.stringify(payload) },
    );

    setBusy(false);

    if (!result.ok) {
      setError(result.message);
      return false;
    }

    setNotice(
      result.data.applied
        ? `${successMessage} Langsung tayang.`
        : `${successMessage} Menunggu persetujuan owner.`,
    );
    router.refresh();
    return true;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    const saved = await submitChange(
      {
        rate_id: editing?.id ?? null,
        kind: textValue(form.get("kind")),
        device_type: textValue(form.get("device_type")),
        label: textValue(form.get("label")),
        price_label: textValue(form.get("price_label")),
        detail: emptyToNull(form.get("detail")),
        sort_order: numberValue(form.get("sort_order"), 0),
        is_active: booleanValue(form.get("is_active")),
      },
      editing ? "Perubahan tarif disimpan." : "Tarif baru disimpan.",
    );

    if (saved) {
      setFormOpen(false);
      setEditing(null);
    }
  }

  function toggleActive(rate: Rate) {
    void submitChange(
      {
        rate_id: rate.id,
        kind: rate.kind,
        device_type: rate.device_type,
        label: rate.label,
        price_label: rate.price_label,
        detail: rate.detail,
        sort_order: rate.sort_order,
        is_active: !rate.is_active,
      },
      rate.is_active ? "Tarif dinonaktifkan." : "Tarif diaktifkan.",
    );
  }

  async function decide(
    proposal: RateProposal,
    action: "setujui" | "tolak",
    note = "",
  ) {
    setBusyId(proposal.id);
    setError(null);
    setNotice(null);

    const result = await apiRequest<unknown>(
      `/api/admin/rates/proposals/${proposal.id}`,
      {
        method: "PATCH",
        body: JSON.stringify({ action, note: note || null }),
      },
    );

    setBusyId(null);

    if (!result.ok) {
      setError(result.message);
      return;
    }

    setNotice(
      action === "setujui"
        ? "Pengajuan disetujui dan tarif sudah tayang."
        : "Pengajuan ditolak.",
    );
    router.refresh();
  }

  return (
    <div className="space-y-5">
      <StatStrip
        items={[
          { label: "Tarif aktif", value: activeCount },
          { label: "Nonaktif", value: rates.length - activeCount },
          {
            label: "Menunggu persetujuan",
            value: pendingCount,
            tone: pendingCount > 0 ? "warning" : "default",
          },
          { label: "Total baris", value: rates.length },
        ]}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5">
          <button
            type="button"
            aria-pressed={tab === "aktif"}
            className={tab === "aktif" ? buttonPrimary : buttonGhost}
            onClick={() => setTab("aktif")}
          >
            Tarif aktif
          </button>
          <button
            type="button"
            aria-pressed={tab === "pengajuan"}
            className={tab === "pengajuan" ? buttonPrimary : buttonGhost}
            onClick={() => setTab("pengajuan")}
          >
            Pengajuan
            {pendingCount > 0 ? ` (${pendingCount})` : ""}
          </button>
        </div>

        {canManage ? (
          <button
            type="button"
            className={buttonPrimary}
            onClick={() => openForm(null)}
          >
            Tambah tarif
          </button>
        ) : null}
      </div>

      {error ? <FormError message={error} /> : null}
      {notice ? (
        <p
          role="status"
          className="rounded-lg border border-[var(--color-live)]/40 bg-[var(--blk-success-soft)] px-3 py-2 text-sm text-[color:var(--blk-success)]"
        >
          {notice}
        </p>
      ) : null}

      {formOpen && canManage ? (
        <Card className="scroll-mt-24">
          <h2
            id="rate-form"
            className="font-display text-[15px] font-semibold text-[color:var(--bjork-text)]"
          >
            {editing ? "Ubah tarif" : "Tambah tarif"}
          </h2>
          <p className="mt-1 text-xs text-[color:var(--bjork-text-muted)]">
            {isOwner
              ? "Sebagai owner, perubahan langsung berlaku."
              : "Perubahan akan tampil setelah disetujui owner."}
          </p>

          <form
            key={formKey}
            onSubmit={handleSubmit}
            className="mt-4 grid gap-4 md:grid-cols-2"
          >
            <Field label="Jenis">
              <select
                name="kind"
                defaultValue={editing?.kind ?? "keluhan"}
                className={inputClass}
              >
                {(Object.keys(kindLabels) as RateKind[]).map((kind) => (
                  <option key={kind} value={kind}>
                    {kindLabels[kind]}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Perangkat">
              <select
                name="device_type"
                defaultValue={editing?.device_type ?? "hp"}
                className={inputClass}
              >
                {(Object.keys(deviceLabels) as DeviceType[]).map((device) => (
                  <option key={device} value={device}>
                    {deviceLabels[device]}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Nama layanan" className="md:col-span-2">
              <input
                name="label"
                required
                maxLength={120}
                defaultValue={editing?.label ?? ""}
                className={inputClass}
                placeholder="Contoh: Layar pecah atau blank"
              />
            </Field>

            <Field
              label="Harga tampil"
              hint='Tulis apa adanya, mis. "Rp200 rb – Rp1,2 jt".'
            >
              <input
                name="price_label"
                required
                maxLength={60}
                defaultValue={editing?.price_label ?? ""}
                className={inputClass}
                placeholder="Rp200 rb – Rp1,2 jt"
              />
            </Field>

            <Field label="Urutan" hint="Angka kecil tampil lebih dulu.">
              <input
                type="number"
                name="sort_order"
                min={0}
                max={9999}
                defaultValue={editing?.sort_order ?? 0}
                className={inputClass}
              />
            </Field>

            <Field label="Detail (opsional)" className="md:col-span-2">
              <textarea
                name="detail"
                rows={3}
                maxLength={400}
                defaultValue={editing?.detail ?? ""}
                className={inputClass}
                placeholder="Penjelasan singkat yang tampil di bawah nama layanan."
              />
            </Field>

            <label className="flex items-center gap-2 text-sm text-[color:var(--bjork-text)] md:col-span-2">
              <input
                type="checkbox"
                name="is_active"
                defaultChecked={editing?.is_active ?? true}
              />
              Tampilkan di halaman publik
            </label>

            <div className="md:col-span-2">
              <FormActions>
                <button type="submit" className={buttonPrimary} disabled={busy}>
                  {busy
                    ? "Menyimpan…"
                    : editing
                      ? "Simpan perubahan"
                      : "Tambah tarif"}
                </button>
                <button
                  type="button"
                  className={buttonGhost}
                  disabled={busy}
                  onClick={() => {
                    setFormOpen(false);
                    setEditing(null);
                  }}
                >
                  Batal
                </button>
              </FormActions>
            </div>
          </form>
        </Card>
      ) : null}

      {tab === "aktif" ? (
        <div className="grid gap-4 @4xl/main:grid-cols-2">
          {(Object.keys(kindLabels) as RateKind[]).map((kind) => {
            const rows = rates
              .filter((rate) => rate.kind === kind)
              .sort(
                (a, b) =>
                  deviceLabels[a.device_type].localeCompare(
                    deviceLabels[b.device_type],
                    "id",
                  ) || a.sort_order - b.sort_order,
              );

            return (
              <Card key={kind} className="p-0">
                <div className="border-b border-[color:var(--bjork-border)] px-4 py-3">
                  <h2 className="text-[13.5px] font-semibold text-[color:var(--bjork-text)]">
                    {kindLabels[kind]}
                  </h2>
                  <p className="mt-0.5 text-xs text-[color:var(--bjork-text-muted)]">
                    {kindHints[kind]}
                  </p>
                </div>

                {rows.length === 0 ? (
                  <div className="p-4">
                    <EmptyState
                      title="Belum ada tarif"
                      description="Tambahkan baris pertama untuk bagian ini."
                    />
                  </div>
                ) : (
                  <ul className="divide-y divide-[color:var(--bjork-border)]">
                    {rows.map((rate) => (
                      <RateListItem
                        key={rate.id}
                        rate={rate}
                        canManage={canManage}
                        busy={busy || busyId === rate.id}
                        onEdit={openForm}
                        onToggle={toggleActive}
                      />
                    ))}
                  </ul>
                )}
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="p-0">
          <div className="border-b border-[color:var(--bjork-border)] px-4 py-3">
            <h2 className="text-[13.5px] font-semibold text-[color:var(--bjork-text)]">
              Riwayat pengajuan
            </h2>
            <p className="mt-0.5 text-xs text-[color:var(--bjork-text-muted)]">
              200 pengajuan terakhir. Owner dapat menyetujui atau menolak yang
              masih menunggu.
            </p>
          </div>

          {proposals.length === 0 ? (
            <div className="p-4">
              <EmptyState
                title="Belum ada pengajuan"
                description="Perubahan tarif oleh admin akan tampil di sini."
              />
            </div>
          ) : (
            <ul className="divide-y divide-[color:var(--bjork-border)]">
              {proposals.map((proposal) => (
                <ProposalItem
                  key={proposal.id}
                  proposal={proposal}
                  current={
                    proposal.rate_id
                      ? ratesById.get(proposal.rate_id)
                      : undefined
                  }
                  isOwner={isOwner}
                  busy={busyId === proposal.id}
                  onApprove={() => void decide(proposal, "setujui")}
                  onReject={(note) => void decide(proposal, "tolak", note)}
                />
              ))}
            </ul>
          )}
        </Card>
      )}
    </div>
  );
}

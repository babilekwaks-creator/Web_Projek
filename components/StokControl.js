'use client';

export default function StokControl({ bukuId, judul, defaultValue }) {
  function clamp(e) {
    const el = e.currentTarget;
    if (el.value === '') return;
    const n = Number(el.value);
    if (!Number.isFinite(n)) { el.value = ''; return; }
    if (n > 100) el.value = '100';
    if (n < 0) el.value = '0';
  }

  return (
    <>
      <input
        className="stok-input"
        type="number"
        name="stok_baru"
        min="0"
        max="100"
        defaultValue={defaultValue}
        aria-label={`Stok ${judul}`}
        title="Jumlah stok (maks. 100)"
        onInput={clamp}
        onBlur={clamp}
      />
      <button
        className="btn small ghost stok-btn"
        name="set_stok"
        value={bukuId}
        title="Simpan perubahan stok"
      >
        OK
      </button>
    </>
  );
}
'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { resetPasswordAction } from '@/lib/actions';
import Icon from '../Icon';
import PasswordField from '../PasswordField';

const KARAKTER = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';

export default function ResetPasswordForm({ userId, nama, username }) {
  const [state, formAction, pending] = useActionState(resetPasswordAction, { error: '' });
  const [open, setOpen] = useState(false);
  const [sandiAcak, setSandiAcak] = useState('');
  const dialogRef = useRef(null);
  const formRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  function buatAcak() {
    const angka = new Uint32Array(10);
    crypto.getRandomValues(angka);
    const sandi = Array.from(angka, (n) => KARAKTER[n % KARAKTER.length]).join('');
    for (const name of ['password_baru', 'password_konfirmasi']) {
      const input = formRef.current?.querySelector(`input[name="${name}"]`);
      if (input) input.value = sandi;
    }
    setSandiAcak(sandi);
  }

  async function salin() {
    try {
      await navigator.clipboard.writeText(sandiAcak);
    } catch {
      // Biarkan admin menyalin manual bila clipboard tidak tersedia.
    }
  }

  return (
    <>
      <button className="btn small soft" type="button" onClick={() => setOpen(true)}>
        <Icon name="lock" /> Reset sandi
      </button>

      <dialog
        ref={dialogRef}
        className="reset-dialog"
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === dialogRef.current) setOpen(false);
        }}
      >
        <form ref={formRef} action={formAction} className="card reset-card">
          <input type="hidden" name="user_id" value={userId} />

          <button
            className="icon-btn reset-close"
            type="button"
            aria-label="Tutup"
            onClick={() => setOpen(false)}
          >
            <Icon name="close" />
          </button>

          <div className="reset-head">
            <div className="settings-card-icon soft">
              <Icon name="lock" />
            </div>
            <div>
              <p className="settings-card-kicker">Keamanan akun</p>
              <h2>Reset kata sandi</h2>
              <p className="muted">
                Atur kata sandi baru untuk <b>{nama}</b>
                {username ? ` (@${username})` : ''}. Kata sandi lama tidak berlaku lagi.
              </p>
            </div>
          </div>

          {state?.error ? (
            <div className="flash error" style={{ marginBottom: 14 }} role="alert">
              <Icon name="alert" />
              <span>{state.error}</span>
            </div>
          ) : null}

          <div className="reset-fields">
            <PasswordField
              label="Kata sandi baru"
              name="password_baru"
              autoComplete="new-password"
              placeholder="Minimal 6 karakter"
            />
            <PasswordField
              label="Konfirmasi kata sandi baru"
              name="password_konfirmasi"
              autoComplete="new-password"
              placeholder="Ulangi kata sandi baru"
            />
          </div>

          <div className="reset-actions">
            <button className="btn ghost small" type="button" onClick={buatAcak}>
              <Icon name="refresh" /> Buat acak
            </button>
            <span className="muted">Minimal 6, maksimal 72 karakter.</span>
          </div>

          {sandiAcak ? (
            <div className="reset-generated">
              <span>
                Kata sandi baru: <code>{sandiAcak}</code>
              </span>
              <button className="btn ghost small" type="button" onClick={salin}>
                <Icon name="check" /> Salin
              </button>
            </div>
          ) : null}

          <div className="flash info reset-note" role="note">
            <Icon name="info" />
            <span>
              Sampaikan kata sandi baru kepada pengguna secara pribadi. Hanya administrator yang
              bisa mereset kata sandi.
            </span>
          </div>

          <div className="form-actions">
            <button className="btn" type="submit" disabled={pending}>
              <Icon name="check" /> {pending ? 'Menyimpan...' : 'Simpan kata sandi'}
            </button>
            <button className="btn ghost" type="button" onClick={() => setOpen(false)} disabled={pending}>
              Batal
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}

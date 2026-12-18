"use client";
import { useActionState } from "react";
import { changePasswordAction } from "@/lib/actions";
import Icon from "../Icon";
import PasswordField from "../PasswordField";

export default function ChangePasswordForm() {
  const [state, formAction, pending] = useActionState(changePasswordAction, { error: "" });
  return (
    <form action={formAction} className="card settings-card settings-password-card">
      <div className="settings-card-head">
        <div className="settings-card-icon soft">
          <Icon name="lock" />
        </div>
        <div>
          <p className="settings-card-kicker">Keamanan</p>
          <h2>Ganti kata sandi</h2>
          <p className="muted">Perbarui kata sandi secara berkala untuk menjaga keamanan akun.</p>
        </div>
      </div>
      {state?.error ? (
        <div className="flash error" style={{ marginBottom: 16 }} role="alert">
          <Icon name="alert" />
          <span>{state.error}</span>
        </div>
      ) : null}

      <div className="settings-password-layout">
        <div className="settings-password-note">
          <div className="settings-note-badge"><Icon name="info" /> Tips aman</div>
          <ul>
            <li>Minimal 6 karakter.</li>
            <li>Gunakan kombinasi huruf dan angka.</li>
            <li>Jangan gunakan kata sandi yang sama dengan akun lain.</li>
            <li>Lupa kata sandi? Hubungi administrator untuk meresetnya.</li>
          </ul>
        </div>

        <div className="settings-password-grid">
          <PasswordField label="Kata sandi lama" name="password_lama" autoComplete="current-password" placeholder="Masukkan kata sandi saat ini" />
          <PasswordField label="Kata sandi baru" name="password_baru" autoComplete="new-password" placeholder="Minimal 6 karakter" />
          <PasswordField label="Konfirmasi kata sandi baru" name="password_konfirmasi" autoComplete="new-password" placeholder="Ulangi kata sandi baru" />
          <div className="form-actions settings-form-actions settings-password-actions">
            <button className="btn" type="submit" disabled={pending}>
              <Icon name="check" /> {pending ? "Menyimpan..." : "Perbarui kata sandi"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

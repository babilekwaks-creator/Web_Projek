'use client';

import { useActionState, useState } from 'react';
import { updateProfilAction } from '@/lib/actions';
import Icon from '../Icon';

export default function SettingsForm({ user }) {
  const [state, formAction, pending] = useActionState(updateProfilAction, { error: '' });
  const fotoRaw = String(user?.FotoProfil ?? '').trim();
  const fotoSrc = fotoRaw === '' ? '' : (fotoRaw.startsWith('http') || fotoRaw.startsWith('/') ? fotoRaw : `/${fotoRaw}`);
  const [preview, setPreview] = useState(fotoSrc);
  const inisial = String(user?.NamaLengkap ?? '').trim().charAt(0).toUpperCase() || 'U';
  const username = String(user?.Username ?? '-');
  const email = String(user?.Email ?? '-');

  function onFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
  }

  return (
    <form action={formAction} className="card settings-card settings-profile-card">
      <input type="hidden" name="foto_lama" value={fotoRaw.startsWith('assets/avatars/') ? fotoRaw : ''} />
      <div className="settings-card-head">
        <div className="settings-card-icon">
          <Icon name="user" />
        </div>
        <div>
          <p className="settings-card-kicker">Identitas akun</p>
          <h2>Profil saya</h2>
          <p className="muted">Atur tampilan profil agar akun Anda mudah dikenali.</p>
        </div>
      </div>

      {state?.error ? (
        <div className="flash error" style={{ marginBottom: 16 }} role="alert">
          <Icon name="alert" />
          <span>{state.error}</span>
        </div>
      ) : null}

      <div className="settings-profile">
        <div className="settings-avatar-wrap">
          <div className="settings-avatar" aria-label="Foto profil">
            {preview ? (
              <img src={preview} alt="Foto profil" className="settings-avatar-img" />
            ) : (
              <span className="settings-avatar-initial">{inisial}</span>
            )}
          </div>

          <div className="settings-avatar-meta">
            <strong>{user?.NamaLengkap || 'Pengguna'}</strong>
            <span>@{username}</span>
          </div>

          <label className="btn ghost small settings-avatar-btn">
            <Icon name="camera" /> Ganti foto
            <input
              className="sr-file"
              type="file"
              name="foto_file"
              accept="image/jpeg,image/png,image/webp"
              onChange={onFileChange}
            />
          </label>

          {fotoSrc ? (
            <label className="settings-remove-photo">
              <input type="checkbox" name="hapus_foto" value="1" />
              <span>Hapus foto profil</span>
            </label>
          ) : null}

          <p className="settings-photo-hint muted">JPG, PNG, atau WebP. Maksimal 2 MB.</p>
        </div>

        <div className="settings-fields">
          <div className="settings-info-grid" aria-label="Informasi akun">
            <div className="settings-info-item">
              <span className="settings-info-label">Username</span>
              <span className="settings-info-value">@{username}</span>
            </div>
            <div className="settings-info-item">
              <span className="settings-info-label">Email</span>
              <span className="settings-info-value">{email}</span>
            </div>
          </div>

          <label>
            Nama lengkap
            <input
              name="nama"
              required
              minLength={3}
              defaultValue={user?.NamaLengkap ?? ''}
              placeholder="Nama lengkap Anda"
            />
          </label>
          <label>
            Alamat
            <textarea
              name="alamat"
              rows={4}
              defaultValue={user?.Alamat ?? ''}
              placeholder="Tulis alamat (opsional)"
            />
          </label>
          <div className="form-actions settings-form-actions">
            <button className="btn" type="submit" disabled={pending}>
              <Icon name="check" /> {pending ? 'Menyimpan...' : 'Simpan perubahan'}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

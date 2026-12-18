'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { loginAction } from '@/lib/actions';
import GoogleButton from '../GoogleButton';
import Icon from '../Icon';
import PasswordField from '../PasswordField';

export default function LoginForm({ googleEnabled = true }) {
  const [state, formAction, pending] = useActionState(loginAction, { error: '' });

  return (
    <form action={formAction} className="card auth-card">
      <h2>Masuk ke akun</h2>

      {state?.error ? (
        <div className="flash error" style={{ marginBottom: 16 }} role="alert">
          <Icon name="alert" />
          <span>{state.error}</span>
        </div>
      ) : null}

      <label>
        Username
        <input
          name="username"
          required
          autoFocus
          autoComplete="username"
          placeholder="cth. admin"
        />
      </label>

      <PasswordField label="Kata sandi" placeholder="Kata sandi Anda" />

      <button className="btn" type="submit" disabled={pending}>
        <Icon name="arrow-right" /> {pending ? 'Memeriksa…' : 'Masuk'}
      </button>

      <div className="auth-or">
        <span>atau</span>
      </div>
      <GoogleButton label="Masuk dengan Google" enabled={googleEnabled} />

      <p className="muted" style={{ margin: '12px 0 0' }}>
        Belum punya akun? <Link href="/register">Daftar akun</Link>
      </p>
      <p className="muted" style={{ margin: '6px 0 0' }}>
        Lupa kata sandi? <b>Hubungi administrator</b> untuk meresetnya.
      </p>
    </form>
  );
}

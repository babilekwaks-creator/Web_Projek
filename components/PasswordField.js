'use client';

import { useState } from 'react';
import Icon from './Icon';

export default function PasswordField({
  label = 'Kata sandi',
  name = 'password',
  placeholder = '',
  autoComplete = 'current-password',
  hint = '',
}) {
  const [tampil, setTampil] = useState(false);

  return (
    <label>
      {label}
      <span className="pass-field">
        <input
          type={tampil ? 'text' : 'password'}
          name={name}
          required
          autoComplete={autoComplete}
          placeholder={placeholder || hint}
        />
        <button
          type="button"
          className={`pass-toggle${tampil ? ' is-on' : ''}`}
          aria-label={tampil ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
          onClick={() => setTampil((v) => !v)}
        >
          <span className="i-on">
            <Icon name="eye" />
          </span>
          <span className="i-off">
            <Icon name="eye-off" />
          </span>
        </button>
      </span>
    </label>
  );
}

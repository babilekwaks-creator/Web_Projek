"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registerAction } from "@/lib/actions";
import Icon from "../Icon";
import PasswordField from "../PasswordField";

export default function RegisterForm({ admin = false }) {
  const [state, formAction, pending] = useActionState(registerAction, { error: "" });

  return (
    <form action={formAction} className="card narrow">
      <h2>{admin ? "Detail pengguna" : "Data akun"}</h2>

      {state?.error ? (
        <div className="flash error" style={{ marginBottom: 16 }} role="alert">
          <Icon name="alert" />
          <span>{state.error}</span>
        </div>
      ) : null}

      <label>
        Nama lengkap
        <input name="nama" required autoComplete="name" />
      </label>
      <label>
        Username
        <input name="username" required autoComplete="username" />
      </label>
      <label>
        Email
        <input type="email" name="email" required autoComplete="email" />
      </label>
      <label>
        Nomor telepon
        <input name="telepon" required autoComplete="tel" inputMode="tel" placeholder="Contoh: 081234567890" />
      </label>

      <PasswordField
        label="Kata sandi (min. 6 karakter)"
        autoComplete="new-password"
        placeholder="Minimal 6 karakter"
      />

      <label>
        Alamat
        <textarea name="alamat" rows={2} autoComplete="street-address" />
      </label>

      {admin ? (
        <label>
          Level akses
          <select name="role" defaultValue="peminjam">
            <option value="peminjam">Peminjam</option>
            <option value="petugas">Petugas</option>
            <option value="administrator">Administrator</option>
          </select>
        </label>
      ) : null}

      <div className="form-actions">
        <button className="btn" type="submit" disabled={pending}>
          <Icon name="check" /> {pending ? "Menyimpan..." : admin ? "Simpan pengguna" : "Daftar"}
        </button>
        <Link className="btn ghost" href={admin ? "/dashboard" : "/login"}>
          {admin ? "Batal" : "Sudah punya akun"}
        </Link>
      </div>
    </form>
  );
}



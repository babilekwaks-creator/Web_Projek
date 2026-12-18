import Link from "next/link";
import Flash from "@/components/Flash";
import Icon from "@/components/Icon";
import SettingsForm from "@/components/forms/SettingsForm";
import ChangePasswordForm from "@/components/forms/ChangePasswordForm";
import { requireUser } from "@/lib/auth";
import { ensureUserProfileSchema } from "@/lib/db";
import { roleLabel } from "@/lib/format";

export const metadata = { title: "Pengaturan Profil" };

export default async function SettingsPage({ searchParams }) {
  const u = await requireUser();
  const sp = await searchParams;
  await ensureUserProfileSchema();

  return (
    <>
      <Flash ok={sp.ok} err={sp.err} />

      <div className="page-head">
        <div>
          <span className="eyebrow">
            <Icon name="settings" /> Akun
          </span>
          <h1>Pengaturan akun</h1>
          <p className="lead">Kelola informasi profil dan kata sandi Anda.</p>
        </div>
        <div className="page-actions">
          <span className="badge info">
            <Icon name="user" /> {roleLabel(u.Role)}
          </span>
        </div>
      </div>

      <SettingsForm user={u} />
      <ChangePasswordForm />

      {u.Role === "administrator" ? (
        <section className="card settings-card settings-audit-card">
          <div className="settings-card-head">
            <div className="settings-card-icon">
              <Icon name="shield" />
            </div>
            <div>
              <p className="settings-card-kicker">Keamanan</p>
              <h2>Log audit</h2>
              <p className="muted">
                Lihat jejak login dan aktivitas sensitif administrator, petugas, dan peminjam.
              </p>
            </div>
          </div>
          <div className="settings-audit-action">
            <Link className="btn ghost" href="/audit">
              <Icon name="arrow-right" /> Buka log audit
            </Link>
          </div>
        </section>
      ) : null}
    </>
  );
}

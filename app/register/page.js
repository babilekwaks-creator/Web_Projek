import { redirect } from "next/navigation";
import ActionForm from "@/components/ActionForm";
import Flash from "@/components/Flash";
import GoogleButton from "@/components/GoogleButton";
import Icon from "@/components/Icon";
import RegisterForm from "@/components/forms/RegisterForm";
import ResetPasswordForm from "@/components/forms/ResetPasswordForm";
import { blokirUserAction, hapusUserAction } from "@/lib/actions";
import { getCurrentUser } from "@/lib/auth";
import { ensureUserProfileSchema } from "@/lib/db";
import { googleConfigured } from "@/lib/google";
import { semuaUser } from "@/lib/queries";
import { roleLabel } from "@/lib/format";

export const metadata = { title: "Daftar / Pengguna" };

export default async function RegisterPage({ searchParams }) {
  const user = await getCurrentUser();
  const admin = user?.Role === "administrator";
  if (user && !admin) redirect("/dashboard");
  const sp = await searchParams;
  let users = [];
  if (admin) {
    await ensureUserProfileSchema();
    users = await semuaUser();
  }

  return (
    <>
      <Flash ok={sp.ok} err={sp.err} />

      <div className="page-head" style={!admin ? { justifyContent: "center", textAlign: "center" } : undefined}>
        <div style={!admin ? { display: "flex", flexDirection: "column", alignItems: "center" } : undefined}>
          <span className="eyebrow">
            <Icon name={admin ? "user-plus" : "user"} /> {admin ? "Manajemen pengguna" : "Registrasi"}
          </span>
          <h1>{admin ? "Manajemen pengguna" : "Daftar akun peminjam"}</h1>
          <p className="lead" style={!admin ? { marginInline: "auto" } : undefined}>
            {admin
              ? "Buat akun baru, lihat seluruh pengguna, reset kata sandi, blokir, atau hapus pengguna."
              : "Isi data diri untuk membuat akun peminjam."}
          </p>
        </div>
      </div>

      {admin ? (
        <>
          <RegisterForm admin />
          <div className="section-head" style={{ marginTop: 28 }}>
            <h2>Daftar pengguna</h2>
            <span className="muted">{users.length} pengguna</span>
          </div>
          <div className="flash info" style={{ marginBottom: 12 }} role="note">
            <Icon name="info" />
            <span>
              Jika ada yang lupa kata sandi, minta yang bersangkutan melapor ke administrator.
              Gunakan tombol <b>Reset sandi</b>, lalu sampaikan kata sandi baru secara pribadi.
            </span>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Nama</th>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Telepon</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isSelf = Number(u.UserID) === Number(user.UserID);
                  const blocked = Number(u.IsBlocked) === 1;
                  return (
                    <tr key={u.UserID}>
                      <td><b>{u.NamaLengkap}</b>{isSelf ? <span className="muted"> (Anda)</span> : null}</td>
                      <td>{u.Username}</td>
                      <td>{u.Email}</td>
                      <td>{u.NoTelepon || <span className="muted">-</span>}</td>
                      <td><span className={`badge ${u.Role === "administrator" ? "bad" : u.Role === "petugas" ? "warn" : "info"}`}>{roleLabel(u.Role)}</span></td>
                      <td>{blocked ? <span className="badge bad">Diblokir</span> : <span className="badge ok">Aktif</span>}</td>
                      <td>
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                          <ResetPasswordForm
                            userId={u.UserID}
                            nama={u.NamaLengkap}
                            username={u.Username}
                          />
                          {isSelf ? null : (
                            <>
                              <ActionForm action={blokirUserAction} confirmMessage={blocked ? "Aktifkan kembali pengguna ini?" : "Blokir pengguna ini?"}>
                                <input type="hidden" name="user_id" value={u.UserID} />
                                <input type="hidden" name="blokir" value={blocked ? "0" : "1"} />
                                <button className="btn small ghost" type="submit">
                                  <Icon name={blocked ? "check" : "alert"} /> {blocked ? "Aktifkan" : "Blokir"}
                                </button>
                              </ActionForm>
                              <ActionForm action={hapusUserAction} confirmMessage={`Hapus pengguna "${u.NamaLengkap}"? Tindakan ini tidak bisa dibatalkan.`}>
                                <input type="hidden" name="user_id" value={u.UserID} />
                                <button className="btn small danger" type="submit">
                                  <Icon name="trash" /> Hapus
                                </button>
                              </ActionForm>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div style={{ display: "grid", gap: 20, maxWidth: 520, margin: "0 auto", width: "100%" }}>
          <RegisterForm admin={false} />
          <div className="card narrow" style={{ margin: 0, maxWidth: "none" }}>
            <div className="auth-or" style={{ marginTop: 0 }}><span>atau</span></div>
            <div style={{ marginTop: 14 }}>
              <GoogleButton label="Daftar dengan Google" enabled={googleConfigured()} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

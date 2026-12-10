import {logout} from "../../auth/actions";
export const dynamic="force-dynamic";
export default function SignoutFailed() {
  return <section className="wrap section narrow"><h1 className="page-title">Sign-out not confirmed</h1><p>Retry sign-out. If this persists, close the browser, clear this site's cookies and contact your account administrator.</p><form action={logout}><button className="btn primary" type="submit">Retry sign out</button></form></section>;
}

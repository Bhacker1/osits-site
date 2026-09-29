/**
 * An email address that, when it has to wrap, wraps after the "@" instead of
 * mid-word. Pair with [overflow-wrap:anywhere] on the link only as a last
 * resort for columns narrower than the domain itself.
 */
export function EmailText({ email }: { email: string }) {
  const at = email.indexOf("@");
  if (at === -1) return <>{email}</>;
  return (
    <span>
      {email.slice(0, at + 1)}
      <wbr />
      {email.slice(at + 1)}
    </span>
  );
}

import { TextLink } from "../ui/LinkButton";

/**
 * The line under the lead forms. It has to match /privacy: the details are
 * used only to reply, and they pass through the host (Vercel) and a private
 * Discord channel on the way to Beni. Keep the two in step.
 */
export function PrivacyNote({ className }: { className?: string }) {
  return (
    <p className={className}>
      I only use your details to reply to you. They reach me through Vercel, this site’s host, and a private Discord
      channel. <TextLink href="/privacy">Privacy</TextLink>
    </p>
  );
}

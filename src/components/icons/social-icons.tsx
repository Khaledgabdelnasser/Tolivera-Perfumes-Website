import type { SocialKey } from "@/constants";
import type { SVGProps } from "react";

/**
 * Brand social icons as inline SVGs. Kept local (instead of lucide's brand
 * icons, which are deprecated) so they stay stable and include TikTok.
 */

type IconProps = SVGProps<SVGSVGElement>;

export function FacebookIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5 3.66 9.14 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.9 3.77-3.9 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.87h2.78l-.44 2.9h-2.34v7C18.34 21.2 22 17.06 22 12.06Z" />
    </svg>
  );
}

export function InstagramIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" />
    </svg>
  );
}

export function TiktokIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M16.5 3c.28 1.9 1.36 3.4 3.5 3.63v2.42c-1.22.12-2.29-.28-3.5-1v6.36c0 3.9-2.9 6.09-5.97 5.55-3.3-.58-4.6-4.28-2.86-6.9 1.07-1.6 2.9-2.25 5.03-1.9v2.55c-.35-.11-.7-.2-1.06-.2-1.24-.02-2.2 1.05-2 2.34.18 1.13 1.34 1.9 2.5 1.6 1.02-.26 1.55-1.1 1.55-2.2V3h2.81Z" />
    </svg>
  );
}

export function YoutubeIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M23 12s0-3.2-.4-4.73a2.46 2.46 0 0 0-1.73-1.74C19.35 5.13 12 5.13 12 5.13s-7.35 0-8.87.4A2.46 2.46 0 0 0 1.4 7.27C1 8.8 1 12 1 12s0 3.2.4 4.73a2.46 2.46 0 0 0 1.73 1.74c1.52.4 8.87.4 8.87.4s7.35 0 8.87-.4a2.46 2.46 0 0 0 1.73-1.74C23 15.2 23 12 23 12ZM9.75 15.02V8.98L15 12l-5.25 3.02Z" />
    </svg>
  );
}

export const SOCIAL_ICONS: Record<SocialKey, (props: IconProps) => React.ReactElement> = {
  facebook: FacebookIcon,
  instagram: InstagramIcon,
  tiktok: TiktokIcon,
  youtube: YoutubeIcon,
};

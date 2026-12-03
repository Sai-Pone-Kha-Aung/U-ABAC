/**
 * U-ABAC Admin Panel Design System Tokens
 * Mirrors the CSS custom properties in src/index.css and Figma Foundations / 01.
 */

export const adminTokens = {
  colors: {
    primary: '#1E3A8A',
    primaryHover: '#172E6E',
    primarySoft: '#EAF0FF',
    primarySoftHover: '#DCE6FF',
    accent: '#F97316',
    accentSoft: '#FFF4E8',
    accentText: '#9A3412',
    text: '#14213D',
    secondary: '#58677E',
    canvas: '#F6F8FC',
    surface: '#FFFFFF',
    surfaceSubtle: '#F8FAFD',
    surfaceMuted: '#E6ECF4',
    border: '#DCE3EE',
    borderSubtle: '#EDF1F7',
    positive: '#166534',
    positiveSoft: '#E6F6EC',
    danger: '#B91C1C',
    dangerSoft: '#FEE2E2',
  },
  radii: {
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '20px',
    modal: '24px',
    pill: '9999px',
  },
  spacing: {
    unit: 8,
    minTarget: '44px',
    sidebarWidth: '244px',
  },
} as const;

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

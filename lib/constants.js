// Shared constants used across client and server

export const COLORS = {
  teal: "#0F766E",
  tealDark: "#134E4A",
  tealLight: "#14B8A6",
  cream: "#FFFBF5",
  creamDark: "#F5EDE3",
  gold: "#C6973F",
  charcoal: "#1F2937",
  grey: "#6B7280",
  lightGrey: "#F3F4F6",
  red: "#DC2626",
  orange: "#EA580C",
  green: "#16A34A",
};

export const TIERS = {
  new: { label: "New", bg: "#FEF3C7", fg: "#92400E" },
  verified: { label: "Verified", bg: "#DBEAFE", fg: "#1E40AF" },
  trusted: { label: "Trusted", bg: "#D1FAE5", fg: "#065F46" },
};

export const ORDER_STATUSES = {
  awaitingDeposit: { label: "Awaiting Deposit", bg: "#FEF3C7", fg: "#92400E" },
  confirmed: { label: "Confirmed", bg: "#DBEAFE", fg: "#1E40AF" },
  shipped: { label: "Shipped", bg: "#E0E7FF", fg: "#3730A3" },
  delivered: { label: "Delivered", bg: "#D1FAE5", fg: "#065F46" },
  cancelled: { label: "Cancelled", bg: "#FEE2E2", fg: "#991B1B" },
};

export const FABRIC_TYPES = [
  "Chenille",
  "Woven Plain",
  "Jacquard",
  "Velvet",
  "Damask",
  "Herringbone",
  "Kilim Weave",
];

export const HOLD_HOURS = 48; // hours before new customer hold expires

export const MIN_ORDER_METERS = 500;

export const TEXTURES = {
  Chenille: `repeating-linear-gradient(0deg,rgba(0,0,0,.04) 0px,rgba(0,0,0,.04) 2px,transparent 2px,transparent 6px),repeating-linear-gradient(90deg,rgba(0,0,0,.03) 0px,rgba(0,0,0,.03) 1px,transparent 1px,transparent 4px)`,
  "Woven Plain": `repeating-linear-gradient(45deg,rgba(0,0,0,.03) 0px,transparent 1px,transparent 4px,rgba(0,0,0,.03) 5px),repeating-linear-gradient(-45deg,rgba(0,0,0,.03) 0px,transparent 1px,transparent 4px,rgba(0,0,0,.03) 5px)`,
  Jacquard: `radial-gradient(ellipse 8px 12px at 50% 50%,rgba(0,0,0,.06) 0%,transparent 70%),radial-gradient(ellipse 8px 12px at 0% 0%,rgba(0,0,0,.04) 0%,transparent 70%)`,
  Velvet: `linear-gradient(180deg,rgba(255,255,255,.08) 0%,rgba(0,0,0,.05) 50%,rgba(255,255,255,.08) 100%)`,
  Damask: `repeating-conic-gradient(rgba(0,0,0,.04) 0% 25%,transparent 0% 50%) 0 0/16px 16px`,
  Herringbone: `repeating-linear-gradient(45deg,rgba(0,0,0,.04) 0px,rgba(0,0,0,.04) 2px,transparent 2px,transparent 8px),repeating-linear-gradient(-45deg,rgba(0,0,0,.04) 0px,rgba(0,0,0,.04) 2px,transparent 2px,transparent 8px)`,
  "Kilim Weave": `repeating-linear-gradient(0deg,rgba(0,0,0,.05) 0px,transparent 2px,transparent 6px),repeating-linear-gradient(60deg,rgba(0,0,0,.04) 0px,transparent 2px,transparent 8px),repeating-linear-gradient(-60deg,rgba(0,0,0,.04) 0px,transparent 2px,transparent 8px)`,
};

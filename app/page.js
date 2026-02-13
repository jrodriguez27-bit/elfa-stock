"use client";
// Landing page — imports the full client-side SPA
import dynamic from "next/dynamic";

// Dynamic import to avoid SSR issues with the full app
const ElfaApp = dynamic(() => import("@/components/ElfaApp"), { ssr: false });

export default function Home() {
  return <ElfaApp />;
}

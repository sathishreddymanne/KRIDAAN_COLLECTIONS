import type { ReactNode } from "react";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { whatsappUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/format";

interface Props {
  message: string;
  children: ReactNode;
  className?: string;
  size?: "sm" | "md" | "lg";
  variant?: "whatsapp" | "light" | "outline";
}

/** Static Click-to-Chat link with a pre-filled message (server-renderable). */
export function WhatsAppButton({ message, children, className, size = "md", variant = "whatsapp" }: Props) {
  return (
    <a
      href={whatsappUrl(message)}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-medium transition active:scale-[0.98]",
        size === "sm" && "h-10 px-5 text-sm",
        size === "md" && "h-12 px-6 text-[0.95rem]",
        size === "lg" && "h-14 px-8 text-base",
        variant === "whatsapp" && "bg-whatsapp text-white shadow-soft hover:brightness-110",
        variant === "light" && "bg-ivory text-maroon-800 shadow-soft hover:bg-white",
        variant === "outline" && "border border-current hover:bg-white/10",
        className,
      )}
    >
      <WhatsAppIcon className={size === "sm" ? "size-4" : "size-5"} />
      {children}
      <span className="sr-only"> (opens WhatsApp)</span>
    </a>
  );
}

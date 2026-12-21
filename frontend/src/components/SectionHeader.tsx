import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

interface SectionHeaderProps {
  eyebrow: string;
  title: ReactNode;
  /** Words shown in the brand gradient after the title. */
  highlight?: ReactNode;
  description?: ReactNode;
  icon?: LucideIcon;
  color?: string;
  action?: ReactNode;
  as?: "h1" | "h2";
  center?: boolean;
}

export function SectionHeader({
  eyebrow,
  title,
  highlight,
  description,
  icon: Icon,
  color = "#e07a5f",
  action,
  as: Tag = "h2",
  center = false,
}: SectionHeaderProps) {
  return (
    <div
      className={`flex flex-col gap-5 ${
        action ? "md:flex-row md:items-end md:justify-between" : ""
      } ${center ? "items-center text-center" : ""}`}
    >
      <div className={`space-y-4 max-w-2xl ${center ? "mx-auto" : ""}`}>
        <span
          className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em]"
          style={{ borderColor: `${color}40`, backgroundColor: `${color}12`, color }}
        >
          {Icon ? (
            <Icon className="h-3.5 w-3.5" />
          ) : (
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
          )}
          {eyebrow}
        </span>
        <Tag
          className={`font-editorial font-bold tracking-tight leading-[1.1] text-[var(--text-primary)] ${
            Tag === "h1" ? "text-4xl sm:text-5xl lg:text-[3.4rem]" : "text-3xl sm:text-4xl lg:text-[2.75rem]"
          }`}
        >
          {title}
          {highlight && (
            <>
              {" "}
              <span className="text-gradient-brand">{highlight}</span>
            </>
          )}
        </Tag>
        {description && (
          <p className="text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}

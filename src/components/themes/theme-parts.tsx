import Image from "next/image";
import Link from "next/link";
import { createElement, type ReactNode } from "react";
import { ActionIcon, ArrowIcon } from "@/components/icons";
import type { CopyTarget } from "@/lib/copy";
import type { SiteAction } from "@/lib/site";
import { EditableText, type CopyTag } from "./editable-text";

export function SitePhoto({
  src,
  alt,
  className,
  sizes,
  eager = false,
}: {
  src: string;
  alt: string;
  className: string;
  sizes: string;
  eager?: boolean;
}) {
  return (
    <div className={`relative overflow-hidden bg-sand ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        unoptimized
        sizes={sizes}
        loading={eager ? "eager" : "lazy"}
        className="object-cover"
      />
    </div>
  );
}

export function ActionLink({
  action,
  className,
  children,
}: {
  action: SiteAction;
  className: string;
  children?: ReactNode;
}) {
  const external = action.external ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return (
    <a href={action.href} {...external} className={className}>
      {children ?? (
        <>
          <span>{action.label}</span>
          <ArrowIcon className="h-4 w-4" />
        </>
      )}
    </a>
  );
}

export function MobileActionBar({
  action,
  quickAction,
  className,
  buttonClassName,
  quickClassName,
}: {
  action: SiteAction | null;
  quickAction: SiteAction | null;
  className: string;
  buttonClassName: string;
  quickClassName: string;
}) {
  if (!action) return null;
  return (
    <nav
      aria-label="Quick contact"
      className={`fixed inset-x-0 bottom-0 z-50 px-4 pt-10 md:hidden ${className}`}
      style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
    >
      <div className="mx-auto flex max-w-md items-center gap-2">
        <ActionLink
          action={action}
          className={`flex h-14 flex-1 items-center justify-center gap-2 rounded-full px-5 text-[15px] font-bold tracking-[-0.01em] focus-visible:outline-2 focus-visible:outline-offset-2 ${buttonClassName}`}
        />
        {quickAction ? (
          <a
            href={quickAction.href}
            {...(quickAction.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            aria-label={quickAction.ariaLabel}
            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 ${quickClassName}`}
          >
            <ActionIcon kind={quickAction.kind} className="h-5 w-5" />
          </a>
        ) : null}
      </div>
    </nav>
  );
}

export function CopyText({
  editable,
  as = "p",
  target,
  value,
  className,
}: {
  editable: boolean;
  as?: CopyTag;
  target: CopyTarget;
  value: string;
  className?: string;
}) {
  if (!editable) return createElement(as, { className }, value);
  return <EditableText as={as} target={target} value={value} className={className} />;
}

export function BuiltWithShyft({ className }: { className?: string }) {
  return (
    <Link href="/" className={className}>
      Built with Shyft
      <ArrowIcon className="h-3 w-3" />
    </Link>
  );
}

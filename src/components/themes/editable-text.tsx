"use client";

import { createElement } from "react";
import { PencilIcon } from "@/components/icons";
import { copyFieldMeta, type CopyTarget } from "@/lib/copy";
import { useEdit } from "./edit-context";

export type CopyTag = "p" | "h1" | "h2" | "h3" | "span" | "div";

type EditableTextProps = {
  as?: CopyTag;
  target: CopyTarget;
  value: string;
  className?: string;
};

export function EditableText({ as = "p", target, value, className }: EditableTextProps) {
  const edit = useEdit();
  if (!edit?.editing) return createElement(as, { className }, value);
  const meta = copyFieldMeta(target);
  return createElement(
    as,
    { className },
    <button
      type="button"
      onClick={() => edit.openEditor(target, value)}
      aria-label={`Edit ${meta.label.toLowerCase()}`}
      className="group/edit -mx-1 inline-block max-w-full rounded-lg px-1 text-left [color:inherit] [font:inherit] transition-colors hover:bg-clay/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay"
    >
      {value}
      <PencilIcon className="ml-1.5 inline h-3.5 w-3.5 align-baseline opacity-50 transition-opacity group-hover/edit:opacity-100" />
    </button>,
  );
}

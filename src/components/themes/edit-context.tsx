"use client";

import { createContext, useContext } from "react";
import type { CopyTarget } from "@/lib/copy";

export type EditContextValue = {
  editing: boolean;
  openEditor: (target: CopyTarget, value: string) => void;
};

export const EditContext = createContext<EditContextValue | null>(null);

export function useEdit(): EditContextValue | null {
  return useContext(EditContext);
}

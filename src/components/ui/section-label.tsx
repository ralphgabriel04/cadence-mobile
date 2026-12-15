import type { TextProps } from "react-native";

import { hasColourClass, Text } from "./text";

/** 11px uppercase section header, secondary text colour by default. Pass `text-accent` to highlight. */
export function SectionLabel({ className = "", ...props }: TextProps) {
  return (
    <Text
      weight="bold"
      // The default colour only when the caller sets no colour (text-accent would lose on the web).
      className={`text-[11px] uppercase tracking-[1px] ${hasColourClass(className) ? "" : "text-text-sub"} ${className}`}
      {...props}
    />
  );
}

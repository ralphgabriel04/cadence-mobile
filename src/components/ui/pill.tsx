import { View, type ViewProps } from "react-native";

import { Text } from "./text";

type Variant = "default" | "active" | "accent" | "progress" | "warning";

type PillProps = ViewProps & {
  label: string;
  variant?: Variant;
};

const containerStyles: Record<Variant, string> = {
  default: "bg-pill-bg",
  active: "bg-btn-primary-bg",
  accent: "bg-accent-dim",
  progress: "bg-progress-dim",
  warning: "bg-pill-bg",
};

const textStyles: Record<Variant, string> = {
  default: "text-pill-text",
  active: "text-btn-primary-text",
  accent: "text-accent",
  progress: "text-progress",
  warning: "text-warning",
};

export function Pill({ label, variant = "default", className = "", ...props }: PillProps) {
  return (
    <View
      // eslint-disable-next-line security/detect-object-injection -- variant is a typed enum, not user input
      className={`h-[26px] items-center justify-center rounded-pill px-3 ${containerStyles[variant]} ${className}`}
      {...props}
    >
      {/* eslint-disable-next-line security/detect-object-injection -- variant is a typed enum, not user input */}
      <Text weight="bold" className={`text-xs ${textStyles[variant]}`}>
        {label}
      </Text>
    </View>
  );
}

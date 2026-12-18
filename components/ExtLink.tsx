import { createElement, ReactNode } from "react";
import { Platform, Pressable, StyleProp, ViewStyle } from "react-native";

import { openLink } from "@/lib/links";

// A tappable area that opens an outside link. On web it is a real link, which works even inside sandboxed previews.
export function ExtLink({
  url,
  children,
  style,
  label,
  onOpen,
}: {
  url: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  label?: string;
  onOpen?: () => void;
}) {
  if (Platform.OS === "web") {
    return createElement(
      "a",
      {
        href: url,
        target: "_blank",
        rel: "noopener noreferrer",
        "aria-label": label,
        onClick: onOpen,
        style: { textDecoration: "none", color: "inherit", display: "block" },
      },
      <Pressable style={style} accessible={false}>
        {children}
      </Pressable>,
    );
  }
  return (
    <Pressable
      onPress={() => {
        onOpen?.();
        openLink(url);
      }}
      style={style}
      accessibilityRole="link"
      accessibilityLabel={label}
    >
      {children}
    </Pressable>
  );
}

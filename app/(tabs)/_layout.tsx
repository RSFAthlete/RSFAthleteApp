import { Link, Redirect, Tabs } from "expo-router";
import { SymbolView, SymbolViewProps } from "expo-symbols";
import { Pressable, Text, View } from "react-native";

import { Logo, usePalette } from "@/components/ui";
import { Role, useStore } from "@/lib/store";
import { initials } from "@/lib/team";
import { brand, fonts, glass, skyFor } from "@/lib/theme";

type Icon = SymbolViewProps["name"];
const icons: Record<string, Icon> = {
  index: { ios: "house", android: "home", web: "home" },
  modules: { ios: "book", android: "menu_book", web: "menu_book" },
  team: { ios: "person.3", android: "groups", web: "groups" },
  bot: { ios: "bubble.left.and.bubble.right", android: "forum", web: "forum" },
  training: {
    ios: "calendar",
    android: "calendar_month",
    web: "calendar_month",
  },
  portal: {
    ios: "person.2.wave.2",
    android: "diversity_3",
    web: "diversity_3",
  },
  athletes: { ios: "chart.bar", android: "leaderboard", web: "leaderboard" },
  rewards: { ios: "gift", android: "redeem", web: "redeem" },
  journal: { ios: "square.and.pencil", android: "edit_note", web: "edit_note" },
  more: { ios: "line.3.horizontal", android: "menu", web: "menu" },
};

// Which tabs each role sees. The RSF Bot opens from the header on every screen. Everything else is under More.
const visible: Record<Role, string[]> = {
  athlete: ["index", "modules", "journal", "team", "more"],
  coach: ["index", "athletes", "team", "more"],
  parent: ["index", "modules", "more"],
};
const fallbackName: Record<Role, string> = {
  athlete: "Jordan Miles",
  coach: "Coach Davis",
  parent: "Pat Miles",
};

export default function TabLayout() {
  const { role, signedIn, name, partner } = useStore();
  const p = usePalette();
  if (!signedIn) return <Redirect href="/sign-in" />;
  const show = (name: string) => visible[role].includes(name);

  const tab = (name: string, title: string) => (
    <Tabs.Screen
      name={name}
      options={{
        title,
        href: show(name) ? undefined : null,
        tabBarIcon: ({ color }) => (
          <SymbolView name={icons[name]} tintColor={color} size={24} />
        ),
      }}
    />
  );

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: p.ink,
        tabBarInactiveTintColor: p.mute,
        tabBarStyle: {
          position: "absolute",
          left: 16,
          right: 16,
          bottom: 16,
          height: 66,
          paddingTop: 8,
          paddingBottom: 8,
          borderRadius: 33,
          borderTopWidth: 0,
          borderWidth: 1,
          borderColor: "rgba(255,255,255,0.08)",
          backgroundColor: "rgba(28,28,31,0.82)",
          ...glass,
        },
        tabBarItemStyle: { borderRadius: 26 },
        tabBarLabelStyle: { fontFamily: fonts.body, fontSize: 12 },
        headerStyle: { backgroundColor: skyFor().top },
        headerShadowVisible: false,
        headerTitle: () => <Logo size={18} />,
        headerTitleAlign: "left",
        headerRight: () => (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <Link href="/bot" asChild>
              <Pressable
                accessibilityLabel="RSF Bot"
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 6,
                  backgroundColor: p.card,
                  borderRadius: 18,
                  paddingHorizontal: 12,
                  height: 36,
                }}
              >
                <SymbolView
                  name={icons.bot}
                  tintColor={brand.orange}
                  size={18}
                />
                <Text
                  style={{
                    fontFamily: fonts.bodyMedium,
                    fontSize: 13,
                    color: p.ink,
                  }}
                >
                  RSF Bot
                </Text>
              </Pressable>
            </Link>
            <Link href="/profile" asChild>
              <Pressable
                accessibilityLabel="Profile"
                style={{ marginRight: 16 }}
              >
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    backgroundColor: brand.orange,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ fontFamily: fonts.mono, color: brand.black }}>
                    {initials(name || fallbackName[role])}
                  </Text>
                </View>
              </Pressable>
            </Link>
          </View>
        ),
      }}
    >
      {tab(
        "index",
        role === "coach"
          ? "Corner"
          : role === "parent"
            ? "Overview"
            : "Home",
      )}
      {tab("athletes", partner ? "Clients" : "Roster")}
      {tab("modules", role === "parent" ? "Parent modules" : "Modules")}
      {tab("team", role === "coach" ? "Messages" : "Team")}
      {tab("journal", "Journal")}
      {tab("more", "More")}
    </Tabs>
  );
}

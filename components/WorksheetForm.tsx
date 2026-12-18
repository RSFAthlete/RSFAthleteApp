import { createElement, useState } from "react";
import { Image, Platform, Pressable, Text, View } from "react-native";

import { BigButton, MonoLabel, Panel } from "@/components/athletes";
import { Input, T, usePalette } from "@/components/ui";
import { readSheet, shrinkPhoto } from "@/lib/entries";
import { useStore } from "@/lib/store";
import { brand, fonts } from "@/lib/theme";
import {
  fields,
  ratingLabels,
  worksheets,
  type EntryValue,
  type Field,
} from "@/lib/worksheets";

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];

const blank = (f: Field): EntryValue =>
  f.kind === "list"
    ? Array.from({ length: f.n }, () => "")
    : f.kind === "count"
      ? 0
      : f.kind === "days"
        ? Array.from({ length: 7 }, () => false)
        : "";

const filled = (v: EntryValue) =>
  typeof v === "string"
    ? v.trim().length > 0
    : typeof v === "number"
      ? v > 0
      : Array.isArray(v)
        ? (v as (string | boolean)[]).some((x) =>
            typeof x === "string" ? x.trim() : x,
          )
        : false;

// A module's worksheet as a form: type answers, or upload a photo of a handwritten sheet and check what was read.
// Submitting saves an entry to the athlete's profile, which feeds the Year in Review.
export function WorksheetForm({ module }: { module: number }) {
  const p = usePalette();
  const { addEntry, entries } = useStore();
  const w = worksheets[module];
  const fs = fields[module] ?? [];
  const init = () =>
    Object.fromEntries(fs.map((f) => [f.id, blank(f)])) as Record<
      string,
      EntryValue
    >;
  const [values, setValues] = useState<Record<string, EntryValue>>(init);
  const [ratings, setRatings] = useState<number[]>(() =>
    w.checkIn.map(() => 0),
  );
  const [photo, setPhoto] = useState<string | null>(null);
  const [status, setStatus] = useState<
    "idle" | "reading" | "read" | "error" | "saved"
  >("idle");
  const [note, setNote] = useState("");
  const mine = entries.filter((e) => e.module === module);

  const set = (id: string, v: EntryValue) => {
    setValues((x) => ({ ...x, [id]: v }));
    if (status === "saved") setStatus("idle");
  };
  const canSubmit =
    fs.some((f) => filled(values[f.id])) || ratings.some((r) => r > 0);

  const submit = () => {
    addEntry({
      module,
      values,
      ratings,
      source: photo ? "photo" : "typed",
      photo: photo ?? undefined,
    });
    setValues(init());
    setRatings(w.checkIn.map(() => 0));
    setPhoto(null);
    setStatus("saved");
  };

  const onFile = async (file?: File) => {
    if (!file) return;
    setStatus("reading");
    setNote("");
    try {
      const small = await shrinkPhoto(file);
      setPhoto(small.dataUrl);
      const r = await readSheet(module, small);
      setValues(r.values);
      setRatings(r.ratings);
      setStatus("read");
      setNote(
        r.matches
          ? "Check what we read, fix anything that is off, then tap Submit."
          : `This may not be the Module ${module} sheet. Check the boxes before you submit.`,
      );
    } catch (e) {
      const msg = (e as Error).message;
      setStatus("error");
      setNote(
        msg === "rate_limited"
          ? "Lots of uploads right now. Try again in a minute, or type your answers."
          : msg === "not_connected"
            ? "Reading handwriting is coming soon. Your photo is attached to this entry. Type your answers below."
            : "We couldn't read that photo. Try a brighter, flatter photo, or type your answers.",
      );
    }
  };

  // On web the photo picker is a transparent file input laid over the upload box (works in sandboxed previews too).
  const pick = () => {
    if (Platform.OS !== "web") {
      setStatus("error");
      setNote(
        "Photo upload arrives with the phone app. For now, type your answers.",
      );
    }
  };

  return (
    <Panel>
      <MonoLabel color={brand.orange}>{w.worksheet}</MonoLabel>
      <T kind="strong" style={{ fontSize: 18, marginTop: 4 }}>
        Fill in your worksheet
      </T>
      <T kind="mute" style={{ marginTop: 2, marginBottom: 12 }}>
        Type it here, or write it on paper and upload a photo.
      </T>

      <Pressable
        onPress={pick}
        accessibilityRole="button"
        accessibilityLabel="Upload a photo of your worksheet"
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          borderRadius: 16,
          borderWidth: 1,
          borderStyle: "dashed",
          borderColor: "rgba(255,255,255,0.22)",
          padding: 14,
          marginBottom: 12,
        }}
      >
        {photo ? (
          <Image
            source={{ uri: photo }}
            style={{
              width: 52,
              height: 66,
              borderRadius: 8,
              backgroundColor: "#fff",
            }}
            accessibilityLabel="Your worksheet photo"
          />
        ) : (
          <View
            style={{
              width: 52,
              height: 52,
              borderRadius: 26,
              backgroundColor: "rgba(237,112,27,0.18)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 24 }}>📷</Text>
          </View>
        )}
        <View style={{ flex: 1 }}>
          <T kind="strong">
            {status === "reading"
              ? "Reading your handwriting…"
              : photo
                ? "Upload a different photo"
                : "Upload a photo of your sheet"}
          </T>
          <T kind="mute" style={{ fontSize: 13 }}>
            We fill in the boxes from your writing. You check them before you
            submit.
          </T>
        </View>
        {Platform.OS === "web"
          ? createElement("input", {
              type: "file",
              accept: "image/*",
              "aria-label": "Upload a photo of your worksheet",
              style: {
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                opacity: 0,
                cursor: "pointer",
              },
              onChange: (ev: { target: HTMLInputElement }) => {
                onFile(ev.target.files?.[0]);
                ev.target.value = "";
              },
            })
          : null}
      </Pressable>
      {note ? (
        <View
          style={{
            borderRadius: 12,
            padding: 10,
            marginBottom: 12,
            backgroundColor:
              status === "error"
                ? "rgba(237,112,27,0.16)"
                : "rgba(202,214,50,0.16)",
          }}
        >
          <T style={{ fontSize: 14 }}>{note}</T>
        </View>
      ) : null}

      {fs.map((f) => (
        <View key={f.id} style={{ marginBottom: 14 }}>
          <T kind="strong" style={{ fontSize: 15, marginBottom: 6 }}>
            {f.label}
          </T>
          {f.kind === "text" ? (
            <Input
              value={values[f.id] as string}
              onChangeText={(t) => set(f.id, t)}
              multiline
              placeholder={
                f.example ? `Example: ${f.example}` : "Write it here"
              }
              accessibilityLabel={f.label}
              style={{ minHeight: 64, borderRadius: 14 }}
            />
          ) : f.kind === "list" ? (
            (values[f.id] as string[]).map((v, i) => (
              <View
                key={i}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                  marginBottom: 6,
                }}
              >
                <Text
                  style={{
                    fontFamily: fonts.monoBold,
                    color: brand.orange,
                    width: 16,
                  }}
                >
                  {i + 1}
                </Text>
                <Input
                  value={v}
                  onChangeText={(t) =>
                    set(
                      f.id,
                      (values[f.id] as string[]).map((x, j) =>
                        j === i ? t : x,
                      ),
                    )
                  }
                  placeholder={
                    i === 0 && f.example ? `Example: ${f.example}` : ""
                  }
                  accessibilityLabel={`${f.label} ${i + 1}`}
                  style={{ flex: 1, borderRadius: 14 }}
                />
              </View>
            ))
          ) : f.kind === "count" ? (
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
            >
              <Stepper
                onPress={() =>
                  set(f.id, Math.max(0, (values[f.id] as number) - 1))
                }
                label="−"
              />
              <Text
                style={{
                  fontFamily: fonts.bodyMedium,
                  fontSize: 28,
                  color: p.ink,
                  minWidth: 48,
                  textAlign: "center",
                }}
              >
                {String(values[f.id])}
              </Text>
              <Stepper
                onPress={() => set(f.id, (values[f.id] as number) + 1)}
                label="+"
              />
              <Stepper
                onPress={() => set(f.id, (values[f.id] as number) + 5)}
                label="+5"
              />
              {f.goal ? (
                <T kind="mute" style={{ marginLeft: 4 }}>
                  {f.goal}
                </T>
              ) : null}
            </View>
          ) : (
            <View style={{ flexDirection: "row", gap: 6 }}>
              {(values[f.id] as boolean[]).map((on, i) => (
                <Pressable
                  key={i}
                  onPress={() =>
                    set(
                      f.id,
                      (values[f.id] as boolean[]).map((x, j) =>
                        j === i ? !x : x,
                      ),
                    )
                  }
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={`Day ${i + 1}`}
                  style={{
                    flex: 1,
                    height: 42,
                    borderRadius: 12,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: on ? brand.volt : "rgba(255,255,255,0.06)",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: fonts.bodyMedium,
                      color: on ? brand.black : p.mute,
                    }}
                  >
                    {on ? "✓" : DAYS[i]}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>
      ))}

      <MonoLabel style={{ marginTop: 4, marginBottom: 8 }}>
        30-second check-in
      </MonoLabel>
      {w.checkIn.map((c, i) => (
        <View key={c} style={{ marginBottom: 12 }}>
          <T style={{ marginBottom: 6 }}>{c}</T>
          <View style={{ flexDirection: "row", gap: 6 }}>
            {ratingLabels.map((lab, r) => {
              const on = ratings[i] === r + 1;
              return (
                <Pressable
                  key={lab}
                  onPress={() =>
                    setRatings(
                      ratings.map((x, j) => (j === i ? (on ? 0 : r + 1) : x)),
                    )
                  }
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={`${c}: ${lab}`}
                  style={{
                    flex: 1,
                    minHeight: 38,
                    borderRadius: 19,
                    alignItems: "center",
                    justifyContent: "center",
                    paddingHorizontal: 2,
                    backgroundColor: on
                      ? brand.orange
                      : "rgba(255,255,255,0.06)",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: fonts.body,
                      fontSize: 11,
                      color: on ? brand.black : p.mute,
                      textAlign: "center",
                    }}
                  >
                    {lab}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}

      {status === "saved" ? (
        <View
          style={{
            borderRadius: 14,
            padding: 12,
            backgroundColor: "rgba(202,214,50,0.18)",
            marginTop: 4,
          }}
        >
          <T kind="strong">Saved to your profile. +50 XP</T>
          <T kind="mute" style={{ fontSize: 13 }}>
            It counts toward your Year in Review. Fill it in again after your
            next practice or game.
          </T>
        </View>
      ) : (
        <BigButton
          title="Submit"
          onPress={canSubmit && status !== "reading" ? submit : () => {}}
          style={{
            marginTop: 4,
            opacity: canSubmit && status !== "reading" ? 1 : 0.5,
          }}
        />
      )}
      <T
        kind="mute"
        style={{ fontSize: 12, marginTop: 8 }}
      >{`Only you can see your answers.${mine.length ? ` You've submitted this worksheet ${mine.length} ${mine.length === 1 ? "time" : "times"}.` : ""}`}</T>
    </Panel>
  );
}

function Stepper({ onPress, label }: { onPress: () => void; label: string }) {
  const p = usePalette();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={{
        minWidth: 44,
        height: 44,
        borderRadius: 22,
        paddingHorizontal: 10,
        backgroundColor: "rgba(255,255,255,0.08)",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text
        style={{ fontFamily: fonts.bodyMedium, fontSize: 17, color: p.ink }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

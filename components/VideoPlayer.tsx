import { createElement, useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';

import { ExtLink } from '@/components/ExtLink';
import { drivePreview, driveUrl } from '@/lib/data';
import { isFramed } from '@/lib/links';
import { brand, fonts } from '@/lib/theme';

// Where a video plays:
// - videoFile (a compressed copy hosted with the web app): plays inline in a <video> on web, including the preview.
// - otherwise on web, on the app's own site: Drive's embedded player.
// - inside the Claude preview (outside players blocked) or on phones: opens the video in Drive.
// Production plan: Vimeo, played inline on every device.
const fileUrl = (file: string) => {
  const base = (globalThis as { __RSF_BASE?: string }).__RSF_BASE ?? globalThis.location?.href ?? '';
  try {
    return new URL(file, base).href;
  } catch {
    return file;
  }
};

// onWatched: called once the video has played to the end (inline), or when it is opened outside the app.
export function VideoPlayer({ driveId, title, file, onWatched }: { driveId: string; title: string; file?: string; onWatched?: () => void }) {
  const [on, setOn] = useState(false);
  const web = Platform.OS === 'web';
  const inline = web && (!!file || !isFramed());

  if (inline && on) {
    return (
      <View style={{ aspectRatio: 16 / 9, borderRadius: 14, overflow: 'hidden', backgroundColor: '#000', marginBottom: 6 }}>
        {file
          ? createElement('video', { src: fileUrl(file), controls: true, autoPlay: true, playsInline: true, title, onEnded: onWatched, style: { width: '100%', height: '100%', backgroundColor: '#000' } })
          : createElement('iframe', { src: drivePreview(driveId), title, allow: 'autoplay; fullscreen', allowFullScreen: true, style: { width: '100%', height: '100%', border: 0 } })}
      </View>
    );
  }

  const tile = (
    <View style={{ aspectRatio: 16 / 9, borderRadius: 14, backgroundColor: '#2a2a28', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <Text style={{ position: 'absolute', right: -6, top: -30, fontSize: 150, color: brand.orange, opacity: 0.18, fontFamily: fonts.wordmark }}>✱</Text>
      <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: brand.orange, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 24, color: brand.black, marginLeft: 4 }}>▶</Text>
      </View>
      <Text style={{ position: 'absolute', left: 14, bottom: 12, fontFamily: fonts.bodyMedium, fontSize: 15, color: brand.offWhite }}>{title}</Text>
    </View>
  );

  return (
    <View style={{ marginBottom: 6 }}>
      {inline ? (
        <Pressable onPress={() => setOn(true)} accessibilityRole="button" accessibilityLabel={`Play ${title} video`}>
          {tile}
        </Pressable>
      ) : (
        <ExtLink url={driveUrl(driveId)} label={`Play ${title} video`} onOpen={onWatched}>
          {tile}
        </ExtLink>
      )}
    </View>
  );
}

export function OpenInDrive({ driveId }: { driveId: string }) {
  return (
    <ExtLink url={driveUrl(driveId)} label="Open video in Google Drive" style={{ alignSelf: 'flex-end', paddingVertical: 4, marginBottom: 10 }}>
      <Text style={{ fontFamily: fonts.body, fontSize: 13, color: '#A9AAA5', textAlign: 'right' }}>Open in Google Drive ↗</Text>
    </ExtLink>
  );
}

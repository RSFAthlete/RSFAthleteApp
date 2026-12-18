import * as WebBrowser from 'expo-web-browser';
import { createElement, useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';

import { drivePreview, driveUrl } from '@/lib/data';
import { brand, fonts } from '@/lib/theme';

// Plays a Drive video inside the app on web (Drive's embed player). On phones it opens the video,
// until videos move to Vimeo and play in a WebView. Tap-to-load keeps pages fast: Drive files are large.
export function VideoPlayer({ driveId, title }: { driveId: string; title: string }) {
  const [on, setOn] = useState(false);
  const web = Platform.OS === 'web';

  if (web && on) {
    return (
      <View style={{ aspectRatio: 16 / 9, borderRadius: 14, overflow: 'hidden', backgroundColor: '#000', marginBottom: 6 }}>
        {createElement('iframe', {
          src: drivePreview(driveId),
          title,
          allow: 'autoplay; fullscreen',
          allowFullScreen: true,
          style: { width: '100%', height: '100%', border: 0 },
        })}
      </View>
    );
  }

  return (
    <Pressable
      onPress={() => (web ? setOn(true) : WebBrowser.openBrowserAsync(driveUrl(driveId)))}
      accessibilityRole="button"
      accessibilityLabel={`Play ${title} video`}
      style={{ aspectRatio: 16 / 9, borderRadius: 14, backgroundColor: '#2a2a28', alignItems: 'center', justifyContent: 'center', marginBottom: 6, overflow: 'hidden' }}>
      <Text style={{ position: 'absolute', right: -6, top: -30, fontSize: 150, color: brand.orange, opacity: 0.18, fontFamily: fonts.wordmark }}>✱</Text>
      <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: brand.orange, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 24, color: brand.black, marginLeft: 4 }}>▶</Text>
      </View>
      <Text style={{ position: 'absolute', left: 14, bottom: 12, fontFamily: fonts.bodyMedium, fontSize: 15, color: brand.offWhite }}>{title}</Text>
    </Pressable>
  );
}

export function OpenInDrive({ driveId }: { driveId: string }) {
  return (
    <Pressable onPress={() => WebBrowser.openBrowserAsync(driveUrl(driveId))} accessibilityRole="link" style={{ alignSelf: 'flex-end', paddingVertical: 4, marginBottom: 10 }}>
      <Text style={{ fontFamily: fonts.body, fontSize: 13, color: '#A9AAA5' }}>Open in Google Drive ↗</Text>
    </Pressable>
  );
}

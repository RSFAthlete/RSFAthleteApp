import { createElement, useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';

import { ExtLink } from '@/components/ExtLink';
import { drivePreview, driveUrl } from '@/lib/data';
import { isFramed } from '@/lib/links';
import { brand, fonts } from '@/lib/theme';

// Web (own site): plays in Drive's embedded player, tap to load. Inside the Claude preview, outside players
// are blocked, so the tile opens the video in Drive in a new tab. Phones: opens the video, until Vimeo + WebView.
export function VideoPlayer({ driveId, title }: { driveId: string; title: string }) {
  const [on, setOn] = useState(false);
  const embed = Platform.OS === 'web' && !isFramed();

  if (embed && on) {
    return (
      <View style={{ aspectRatio: 16 / 9, borderRadius: 14, overflow: 'hidden', backgroundColor: '#000', marginBottom: 6 }}>
        {createElement('iframe', { src: drivePreview(driveId), title, allow: 'autoplay; fullscreen', allowFullScreen: true, style: { width: '100%', height: '100%', border: 0 } })}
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
      {embed ? (
        <Pressable onPress={() => setOn(true)} accessibilityRole="button" accessibilityLabel={`Play ${title} video`}>
          {tile}
        </Pressable>
      ) : (
        <ExtLink url={driveUrl(driveId)} label={`Play ${title} video`}>
          {tile}
        </ExtLink>
      )}
    </View>
  );
}

export function OpenInDrive({ driveId }: { driveId: string }) {
  return (
    <ExtLink url={driveUrl(driveId)} label="Open video in Google Drive" style={{ alignSelf: 'flex-end', paddingVertical: 4, marginBottom: 10 }}>
      <Text style={{ fontFamily: fonts.body, fontSize: 13, color: '#A9AAA5', textAlign: 'right' }}>{isFramed() ? 'Opens in Google Drive ↗' : 'Open in Google Drive ↗'}</Text>
    </ExtLink>
  );
}

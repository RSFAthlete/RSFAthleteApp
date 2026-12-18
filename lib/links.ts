import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';

// Open an outside link. On phones: the in-app browser. On web: a real <a target="_blank"> click, because
// window.open (what WebBrowser uses on web) is blocked when the app runs inside a sandboxed frame such as
// the Claude preview.
export function openLink(url: string) {
  if (Platform.OS !== 'web') {
    WebBrowser.openBrowserAsync(url);
    return;
  }
  const a = document.createElement('a');
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

// True when the web app is shown inside another page (the preview). Outside embeds like Drive's player are blocked there.
export const isFramed = () => {
  if (Platform.OS !== 'web') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
};

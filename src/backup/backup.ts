import { Platform, Share } from 'react-native';
import { dayKey } from '../engines/dates';

/**
 * Offline backup: the user keeps the text wherever they like (Notes, Drive, WhatsApp to self).
 * Web downloads a .json file instead.
 */
export async function shareBackup(json: string) {
  const name = `prayatna-backup-${dayKey()}.json`;
  if (Platform.OS === 'web') {
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
    return;
  }
  await Share.share({ title: name, message: json });
}

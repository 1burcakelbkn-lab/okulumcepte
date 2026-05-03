import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { db } from './firebase';
import {
  collection, doc, setDoc, getDocs
} from 'firebase/firestore';

// Bildirim davranışı
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export const notificationService = {
  // Push Token al ve Firestore'a kaydet
  registerForPushNotificationsAsync: async (userId) => {
    if (Platform.OS === 'web') return null; // Web'de push token alma hatasını önle

    let token;

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== 'granted') {
      console.log('Bildirim izni alınamadı!');
      return null;
    }

    try {
      token = (await Notifications.getExpoPushTokenAsync()).data;
      console.log('Push Token:', token);

      if (userId) {
        // Token'ı kullanıcı dökümanına veya global bir listeye ekle
        // Şimdilik 'tokens' koleksiyonuna kaydedelim
        await setDoc(doc(db, 'push_tokens', userId), {
          token: token,
          lastUpdated: Date.now(),
          platform: Platform.OS
        });
      }
    } catch (e) {
      console.error('Token alma hatası:', e);
    }

    if (Platform.OS === 'android') {
      Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }

    return token;
  },

  // Manuel yerel bildirim gönder (Test için)
  sendLocalNotification: async (title, body) => {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: title,
        body: body,
      },
      trigger: null, // Hemen gönder
    });
  },

  // Tüm kayıtlı cihazlara push gönder (Expo API üzerinden)
  sendPushToAll: async (title, body) => {
    try {
      const snapshot = await getDocs(collection(db, 'push_tokens'));
      const tokens = snapshot.docs.map(d => d.data().token).filter(t => !!t);

      if (tokens.length === 0) return;

      const messages = tokens.map(token => ({
        to: token,
        sound: 'default',
        title: title,
        body: body,
        data: { withSomeData: 'goes here' },
      }));

      await fetch('https://exp.host/--/api/v2/push/send', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Accept-encoding': 'gzip, deflate',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(messages),
      });
      console.log(`${tokens.length} cihaza push gönderildi.`);
    } catch (e) {
      console.error('Push gönderim hatası:', e);
    }
  }
};


importScripts('https://www.gstatic.com/firebasejs/7.9.3/firebase-app.js');
importScripts('https://www.gstatic.com/firebasejs/7.9.3/firebase-messaging.js');

// Initialize the Firebase app in the service worker by passing in the
// messagingSenderId.
firebase.initializeApp({
  apiKey: 'AIzaSyACTTo6jKZoMXb-q1k86Uy38i2W43GnmgQ',
  authDomain: 'kouveep3l-k1.firebaseapp.com',
  databaseURL: 'https://kouveep3l-k1.firebaseio.com',
  projectId: 'kouveep3l-k1',
  storageBucket: 'kouveep3l-k1.appspot.com',
  messagingSenderId: '775966033775',
  appId: '1:775966033775:web:8fd32160299aa8ce3b8a9a',
  measurementId: 'G-NJQSPE8LKG',
});

// Retrieve an instance of Firebase Messaging so that it can handle background
// messages.
const messaging = firebase.messaging();

messaging.setBackgroundMessageHandler((payload) => {
  // eslint-disable-next-line no-new
  const { data } = payload;
  console.log(payload);
  const notificationTitle = data.title;
  const notificationOptions = {
    body: data.body,
    // eslint-disable-next-line prefer-template
    icon: 'http://localhost:8080/kouvee' + data.image,
  };

  return self.registration.showNotification(notificationTitle, notificationOptions);
});

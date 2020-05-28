
import firebase from 'firebase/app';
import 'firebase/messaging';
import 'firebase/analytics';
import axios from 'axios';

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
firebase.analytics();
const messaging = firebase.messaging();
messaging.usePublicVapidKey('BCTf_bXeWJQXKlQEjnTpdDxYDWA0_HaR_28kAa-ET9TNSuSd6J9aXvQbqWvCENcXGmU6tTNFrlWuJl6zag51L2E');


function setTokenSentToServer(sent) {
  window.localStorage.setItem('sentToServer', sent ? '1' : '0');
}

function isTokenSentToServer() {
  return window.localStorage.getItem('sentToServer') === '1';
}
function sendTokenToServer(currentToken) {
  console.log(currentToken);
  if (!isTokenSentToServer()) {
    console.log('Sending token to server...');
    // TODO(developer): Send the current token to your server.


    axios.post(`auth/messaging?token=${currentToken}`);
    setTokenSentToServer(true);
  } else {
    console.log('Token already sent to server so won\'t send it again '
          + 'unless it changes');
  }
}

function notificationPermission() {
  Notification.requestPermission().then((permission) => {
    if (permission === 'granted') {
      console.log('tes');
      // eslint-disable-next-line no-use-before-define
      getToken();
    }
  });
}

function getToken() {
  messaging.getToken().then((currentToken) => {
    if (currentToken) {
      sendTokenToServer(currentToken);
      // updateUIForPushEnabled(currentToken);
    } else {
      // Show permission request.
      console.log('No Instance ID token available. Request permission to generate one.');
      // Show permission UI.
      notificationPermission();
      setTokenSentToServer(false);
    }
  }).catch(() => {
    console.log('An error occurred while retrieving token. ');
    // showToken('Error retrieving Instance ID token. ', err);
    setTokenSentToServer(false);
  });
}
getToken();
messaging.onTokenRefresh(() => {
  messaging.getToken().then((refreshedToken) => {
    console.log('Token refreshed.');
    // Indicate that the new Instance ID token has not yet been sent to the
    // app server.
    setTokenSentToServer(false);
    // Send Instance ID token to app server.
    sendTokenToServer(refreshedToken);
    // ...
  }).catch(() => {
    console.log('Unable to retrieve refreshed token ');
    // showToken('Unable to retrieve refreshed token ', err);
  });
});

export default messaging;

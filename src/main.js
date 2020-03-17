import Vue from 'vue';
import Axios from 'axios';
import VueTheMask from 'vue-the-mask';
import moment from 'moment';
import VueNotification from '@kugatsu/vuenotification';
import messaging from './fcm';
import App from './App.vue';
import router from './router';
import store from './store';
import vuetify from './plugins/vuetify';
import 'roboto-fontface/css/roboto/roboto-fontface.css';
import '@fortawesome/fontawesome-free/css/all.css';
import 'firebase/analytics';
import './registerServiceWorker';

Vue.config.productionTip = false;
Vue.prototype.$http = Axios;
Vue.use(VueTheMask);
Vue.use(VueNotification, {
  timer: 2,
  success: {
    background: '#4caf50',
    color: '#ffffff',
  },
  error: {
    background: '#ff5252',
  },
  warning: {
    background: '#fb8c00',
  },
  showCloseIcn: true,
});
if (process.env.NODE_ENV === 'development') {
  Axios.defaults.baseURL = 'http://localhost:8080/kouvee';
} else {
  Axios.defaults.baseURL = 'https://t-science-253809.appspot.com/kouvee';
}

moment.locale('id');
Vue.filter('date', (value) => {
  if (value) {
    return moment(String(value), 'x').format('LL');
  }
  return '-';
});
Vue.filter('serverImg', (value) => {
  if (value) {
    return Axios.defaults.baseURL + value;
  }
  return '';
});

Vue.filter('time', (value) => {
  if (value) {
    return moment(String(value), 'x').format('LT');
  }
  return '-';
});
Vue.filter('dateTime', (value) => {
  if (value) {
    return moment(String(value), 'x').format('LLL');
  }
  return '-';
});
Vue.filter('price', (value) => {
  if (value || value === 0) {
    return value.toLocaleString('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 2,
    });
  }
  return '';
});
const token = localStorage.getItem('token');
if (token) {
  Vue.prototype.$http.defaults.headers.common.Authorization = token;
}


Vue.prototype.$messaging = messaging;
new Vue({
  router,
  store,
  vuetify,
  VueTheMask,
  render: (h) => h(App),
}).$mount('#app');

Vue.prototype.$vuetify = vuetify;

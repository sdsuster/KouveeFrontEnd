import Vue from 'vue';
import Axios from 'axios';
import VueTheMask from 'vue-the-mask';
import moment from 'moment';
import App from './App.vue';
import router from './router';
import store from './store';
import vuetify from './plugins/vuetify';
import 'roboto-fontface/css/roboto/roboto-fontface.css';
import '@fortawesome/fontawesome-free/css/all.css';

Vue.config.productionTip = false;
Vue.prototype.$http = Axios;
Vue.use(VueTheMask);
Axios.defaults.baseURL = 'http://localhost:8080/kouvee';

moment.locale('id');
Vue.filter('date', (value) => {
  if (value) {
    return moment(String(value), 'x').format('LL');
  }
  return '';
});

Vue.filter('time', (value) => {
  if (value) {
    return moment(String(value), 'x').format('LT');
  }
  return '';
});
const token = localStorage.getItem('token');
if (token) {
  Vue.prototype.$http.defaults.headers.common.Authorization = token;
}

new Vue({
  router,
  store,
  vuetify,
  VueTheMask,
  render: (h) => h(App),
}).$mount('#app');

Vue.prototype.$vuetify = vuetify;

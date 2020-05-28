import axios from 'axios';
import firebase from 'firebase/app';
import 'firebase/messaging';

const messaging = firebase.messaging();

export default {
  namespaced: true,
  state: {
    status: '',
    token: localStorage.getItem('token') || '',
    user: { },
    loading: false,
  },
  mutations: {
    auth_request(state) {
      state.status = 'loading';
    },
    auth_success(state, payload) {
      state.status = 'success';
      state.token = payload.token;
      state.user = payload.user;
    },
    auth_error(state) {
      state.status = 'error';
    },
    logout(state) {
      state.status = '';
      state.token = '';
    },
    set_loading(state) {
      state.loading = true;
    },
    clear_loading(state) {
      state.loading = false;
    },
  },
  actions: {
    login({ commit }, user) {
      return new Promise((resolve, reject) => {
        commit('auth_request');
        axios
          .post('auth', user)
          .then((resp) => {
            const { token } = resp.headers;
            // const messagingToken = localStorage.getItem('');
            const user1 = resp.data.data;
            localStorage.setItem('token', token);
            axios.defaults.headers.common.Authorization = token;
            commit('auth_success', { token, user: user1 });

            messaging.getToken().then((currentToken) => {
              if (currentToken) {
                axios.post(`auth/messaging?token=${currentToken}`);

                window.localStorage.setItem('sentToServer', '1');
                // updateUIForPushEnabled(currentToken);
              }
            });

            resolve(resp);
          })
          .catch((err) => {
            commit('auth_error');
            localStorage.removeItem('token');
            reject(err);
          });
      });
    },
    logout({ commit }) {
      // eslint-disable-next-line no-unused-vars
      return new Promise((resolve, _reject) => {
        commit('logout');
        localStorage.removeItem('token');
        delete axios.defaults.headers.common.Authorization;


        messaging.getToken().then((currentToken) => {
          if (currentToken) {
            axios.delete(`auth/messaging?token=${currentToken}`);
            // updateUIForPushEnabled(currentToken);
          }
        });
        window.localStorage.setItem('sentToServer', '0');
        resolve();
      });
    },
    register({ commit }, user) {
      commit('set_loading');
      return new Promise((resolve, reject) => {
        axios({ url: 'auth/register', data: user, method: 'POST' })
          .then((resp) => {
            resolve(resp);
          })
          .catch((err) => {
            commit('auth_error', err);
            localStorage.removeItem('token');
            reject(err);
          })
          .finally(() => {
            commit('clear_loading');
          });
      });
    },
    // eslint-disable-next-line no-unused-vars
    verify({ commit }, token) {
      return axios.post(`api/email/${token}`);
    },
    refresh({ commit, state }) {
      if (state.token) {
        commit('auth_request');
        axios
          .get('auth')
          .then((res) => {
            const { token } = res.headers;
            const user1 = res.data.data;
            localStorage.setItem('token', token);
            axios.defaults.headers.common.Authorization = token;
            commit('auth_success', { token, user: user1 });
          })
          .catch((err) => {
            if (err.respose.status === 401) {
              commit('auth_error', err);
              localStorage.removeItem('token');
            }
          });
      }
    },
    getUser() {
      return axios
        .get('auth');
    },
  },
  getters: {
    isLoggedIn: (state) => !!state.token,
    authStatus: (state) => state.status,
    user: (state) => state.user,
    isAuthorized: (state) => (roleAccess) => {
      if (state.token) {
        const { user } = state;
        if (state.status === 'success' && user) {
          const userRole = user.role;
          for (let i = 0; i < roleAccess.length; i += 1) {
            const element = roleAccess[i];
            console.log(element);
            switch (element) {
              case 'customer':
                if (userRole.customer) { return true; }
                break;
              case 'cashier':
                if (userRole.cashier) { return true; }
                break;
              case 'owner':
                if (userRole.owner) { return true; }
                break;
              case 'cs':
                if (userRole.customerService) { return true; }
                break;
              default:
                return false;
            }
          }
        } else {
          return false;
        }
      }
      return false;
    },
    isLoading: (state) => state.loading,
  },
};

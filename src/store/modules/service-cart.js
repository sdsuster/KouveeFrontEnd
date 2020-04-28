import axios from 'axios';
import Vue from 'vue';

const ENDPOINT = 'api/cart/service';
export default {
  namespaced: true,
  state: {
    cart: { serviceCarts: [] },
    status: '',
    stepper: 1,
    catalogueList: [],
  },
  mutations: {
    set_cart(state, payload) {
      state.status = 'OK';
      state.cart = payload;
    },
    set_loading(state) {
      state.status = 'loading';
    },
    unset_loading(state) {
      state.status = '-';
    },
    set_error(state, res) {
      if (!res.response.data.errors) {
        return;
      }
      Vue.prototype.$notification.error(`Gagal Melakukan Aksi: ${res.response.data.errors.messages[0]}` || 'Kesalahan server');
      state.status = 'error';
    },
    clear(state) {
      state.cart = { serviceCarts: [] };
      state.stepper = 1;
    },
    move_stepper(state, step) {
      state.stepper += step;
    },
    set_stepper(state, step) {
      state.stepper = step;
    },
    init_stepper(state, payload) {
      if (payload.animal == null) { state.stepper = 1; } else if (payload.animal.user != null) { state.stepper = 3; } else if (payload.address == null || payload.address === '') { state.stepper = 2; } else state.stepper = 3;
    },
  },
  getters: {
    cart: (state) => state.cart.serviceCarts,
    animal: (state) => state.cart.animal || { type: {}, size: {} },
    isLoading: (state) => state.status === 'loading',
    totalPrice: (state) => {
      let buf = 0;
      state.cart.serviceCarts.forEach((v) => {
        buf += v.totalItem * v.servicePrice.price;
      });
      return buf;
    },
    customer: (state) => {
      if (state.cart.animal) {
        return state.cart.animal.user || {
          name: state.cart.name,
          address: state.cart.address,
          telephone: state.cart.telephone,
          birthDate: state.cart.birthDate,
        };
      }
      return {};
    },
    stepper: (s) => s.stepper,
    animalUser: (s) => (s.cart.animal ? s.cart.animal.user : null),
  },
  actions: {
    load({ commit }) {
      commit('set_loading');
      axios.get(ENDPOINT)
        .then((res) => {
          commit('set_cart', res.data.data);
          commit('init_stepper', res.data.data);
        })
        .catch((err) => {
          commit('set_error', err);
        });
    },
    addCart({ commit }, { servicePrice, totalItem }) {
      commit('set_loading');
      axios.post(`${ENDPOINT}?total=${totalItem}&id=${servicePrice.id}`)
        .then((res) => {
          Vue.prototype.$notification.success('Berhasil menambah layanan ke keranjang');
          commit('set_cart', res.data.data);
        })
        .catch((err) => {
          commit('set_error', err);
        });
    },
    setAnimal({ commit }, animal) {
      commit('set_loading');
      axios.post(`${ENDPOINT}/animal?id=${animal.id}`)
        .then((res) => {
          Vue.prototype.$notification.success('Berhasil menyimpan hewan pada keranjang');
          commit('set_cart', res.data.data);
          if (res.data.data.animal.user != null) {
            commit('set_stepper', 3);
          } else {
            commit('set_stepper', 2);
          }
        })
        .catch((err) => {
          commit('set_error', err);
        });
    },
    setNonCustomer({ commit }, customer) {
      commit('set_loading');
      axios.post(`${ENDPOINT}/customer`, customer)
        .then((res) => {
          Vue.prototype.$notification.success('Berhasil menyimpan data kustomer pada keranjang');
          commit('set_cart', res.data.data);
          commit('set_stepper', 3);
        })
        .catch((err) => {
          commit('set_error', err);
        });
    },
    updateCart({ commit }, { servicePrice, totalItem }) {
      commit('set_loading');
      axios.put(`${ENDPOINT}?total=${totalItem}&id=${servicePrice.id}`)
        .then((res) => {
          Vue.prototype.$notification.success('Berhasil mengubah jumlah layanan di keranjang');
          commit('set_cart', res.data.data);
        })
        .catch((err) => {
          commit('set_error', err);
        });
    },
    deleteCart({ commit }, { servicePrice }) {
      commit('set_loading');
      axios.delete(`${ENDPOINT}?id=${servicePrice.id}`)
        .then((res) => {
          Vue.prototype.$notification.success('Berhasil menghapus jumlah layanan di keranjang');
          commit('set_cart', res.data.data);
        })
        .catch((err) => {
          commit('set_error', err);
        });
    },
    deleteAllCart({ commit }) {
      commit('set_loading');
      axios.patch(`${ENDPOINT}`)
        .then((res) => {
          Vue.prototype.$notification.success('Berhasil menghapus semua layanan dari keranjang');
          commit('set_cart', res.data.data);
        })
        .catch((err) => {
          commit('set_error', err);
        });
    },
    confirm({ commit }) {
      commit('set_loading');
      axios.post(`${ENDPOINT}/to-transaction`)
        .then(() => {
          Vue.prototype.$notification.success('Berhasil melakukan transaksi');
          commit('clear');
          commit('unset_loading');
        })
        .catch(() => {
          commit('unset_loading');
          Vue.prototype.$notification.error('Gagal melakukan transaksi layanan dari keranjang');
        });
    },
    goLastStep({ commit }) {
      commit('set_stepper', 4);
    },
  },
};

import axios from 'axios';
import Vue from 'vue';

const ENDPOINT = 'api/cart/product';
export default {
  namespaced: true,
  state: {
    cart: [],
    status: '',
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
      Vue.prototype.$notification.error(res.response.data.errors.messages[0]);
      state.status = 'error';
    },
    clear(state) {
      state.cart = [];
    },
  },
  getters: {
    cart: (state) => state.cart,
    isLoading: (state) => state.status === 'loading',
    totalPrice: (state) => {
      let buf = 0;
      state.cart.forEach((v) => {
        buf += v.totalItem * v.product.price;
      });
      return buf;
    },
  },
  actions: {
    load({ commit }) {
      commit('set_loading');
      axios.get(ENDPOINT)
        .then((res) => {
          commit('set_cart', res.data.data.productCarts);
        })
        .catch((err) => {
          commit('set_error', err);
        });
    },
    addCart({ commit }, { product, totalItem }) {
      commit('set_loading');
      axios.post(`${ENDPOINT}?total=${totalItem}&id=${product.id}`)
        .then((res) => {
          Vue.prototype.$notification.success('Berhasil menambah produk ke keranjang');
          commit('set_cart', res.data.data.productCarts);
        })
        .catch((err) => {
          commit('set_error', err);
        });
    },
    updateCart({ commit }, { product, totalItem }) {
      commit('set_loading');
      axios.put(`${ENDPOINT}?total=${totalItem}&id=${product.id}`)
        .then((res) => {
          Vue.prototype.$notification.success('Berhasil mengubah jumlah produk di keranjang');
          commit('set_cart', res.data.data.productCarts);
        })
        .catch((err) => {
          commit('set_error', err);
        });
    },
    deleteCart({ commit }, { product }) {
      commit('set_loading');
      axios.delete(`${ENDPOINT}?id=${product.id}`)
        .then((res) => {
          Vue.prototype.$notification.success('Berhasil menghapus jumlah produk di keranjang');
          commit('set_cart', res.data.data.productCarts);
        })
        .catch((err) => {
          commit('set_error', err);
        });
    },
    deleteAllCart({ commit }) {
      commit('set_loading');
      axios.patch(`${ENDPOINT}`)
        .then((res) => {
          Vue.prototype.$notification.success('Berhasil menghapus semua produk dari keranjang');
          commit('set_cart', res.data.data.productCarts);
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
          Vue.prototype.$notification.error('Gagal melakukan transaksi produk dari keranjang');
        });
    },
  },
};

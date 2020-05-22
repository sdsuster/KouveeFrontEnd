import axios from 'axios';
import Vue from 'vue';

const ENDPOINT = 'api/product';

export default {
  namespaced: true,
  state: {
    status: '',
    data: [],
    top: [],
    paging: { page: 1 },
    offset: 1,
    limit: 25,
    sortBy: 'name',
    orderBy: 'asc',
    keyword: '',
  },
  mutations: {
    error(state) {
      state.status = 'FAILED';
    },
    set_loading(state) {
      state.status = 'loading';
    },
    all_success(state, payload) {
      state.status = payload.status;
      state.data = payload.data;
      state.paging = payload.paging;
    },
    top_success(state, payload) {
      state.top = payload.data;
    },
    add_success(state, payload) {
      Vue.prototype.$notification.success('Berhasil menambahkan produk');
      const obj = payload.data;
      state.status = payload.status;
      obj.acted = 'created';
      state.data.unshift(obj);
      state.paging.total_item += 1;
    },
    update_success(state, { data, index }) {
      Vue.prototype.$notification.success('Berhasil mengubah produk');
      const obj = data.data;
      state.status = data.status;
      obj.acted = 'updated';
      obj.photoUrl += `?lasmod=${(new Date()).getMilliseconds()}`;
      Object.assign(state.data[index], obj);
    },
    delete_success(state, { index }) {
      Vue.prototype.$notification.success('Berhasil menghapus produk');
      state.status = 'OK';
      state.data.splice(index, 1);
      state.paging.total_item -= 1;
    },
    deleteM_success(state, payload) {
      Vue.prototype.$notification.success('Berhasil menghapus produk');
      state.status = 'OK';
      payload.data.forEach((element) => {
        state.data.splice(state.data.findIndex((o) => o.id === element.id), 1);
      });
      state.paging.total_item -= payload.data.length;
    },
    set_limit(state, payload) {
      const nextNPage = Math.floor(state.paging.total_item / payload || 0) + 1;
      if (nextNPage < state.offset) {
        state.offset = nextNPage;
      }
      state.limit = payload;
    },
    goto(state, payload) {
      state.offset = payload;
    },
    set_sort(state, { sortBy, sortDesc }) {
      state.sortBy = sortBy;
      state.sortDesc = sortDesc;
    },
    set_keyword(state, keyword) {
      state.keyword = keyword;
    },
  },
  actions: {
    all({ commit, state }) {
      commit('set_loading');
      return axios.get(`${ENDPOINT}/page?offset=${state.offset}&limit=${state.limit}&sortBy=${state.sortBy}&orderBy=${state.orderBy}${state.keyword ? `&keyword=${state.keyword}` : ''}`)
        .then((res) => {
          commit('all_success', res.data);
        })
        .catch(() => {
          commit('error');
        });
    },
    allMinimum({ commit, state }) {
      commit('set_loading');
      return axios.get(`${ENDPOINT}/minimum/page?offset=${state.offset}&limit=${state.limit}&sortBy=${state.sortBy}&orderBy=${state.orderBy}${state.keyword ? `&keyword=${state.keyword}` : ''}`)
        .then((res) => {
          commit('all_success', res.data);
        })
        .catch(() => {
          commit('error');
        });
    },
    allHome({ commit }, state) {
      commit('set_loading');
      return axios.get(`${ENDPOINT}/page?offset=1&limit=9999&sortBy=${state.sortBy}&orderBy=${state.orderBy}${state.keyword ? `&keyword=${state.keyword}` : ''}`)
        .then((res) => {
          commit('all_success', res.data);
        })
        .catch(() => {
          commit('error');
        });
    },
    loadTop({ commit }) {
      commit('set_loading');
      return axios.get(`${ENDPOINT}/top`)
        .then((res) => {
          commit('top_success', res.data);
        })
        .catch(() => {
          commit('error');
        });
    },
    add({ commit }, {
      price, name, supplier, minimum, unit, photoUrl,
    }) {
      commit('set_loading');
      return axios.post(ENDPOINT, {
        price: price.replace(new RegExp(',', 'g'), ''),
        minimum,
        name,
        supplier: supplier.id,
        unit,
      })
        .then((res) => {
          if (typeof (photoUrl) === 'string') {
            commit('add_success', res.data);
          } else {
            const formData = new FormData();
            formData.append('file', photoUrl);

            axios.post(`file/upload/image/product/${res.data.data.id}`, formData).then((res1) => {
              commit('add_success', res1.data);
            }).catch(() => {
              commit('add_success', res.data);
              Vue.prototype.$notification.warning('Gagal mengupload gambar produk');
            });
          }
        })
        .catch(() => {
          commit('error');
          Vue.prototype.$notification.error('Gagal menambahkan produk');
        });
    },
    update({ commit }, { index, data }) {
      commit('set_loading');
      const buf = data;
      buf.price = buf.price.replace(new RegExp(',', 'g'), '');
      const req = {
        price: buf.price,
        minimum: buf.minimum,
        name: buf.name,
        supplier: buf.supplier.id,
        unit: buf.unit,
      };
      return axios.put(`${ENDPOINT}/${data.id}`, req)
        .then((res) => {
          if (typeof (buf.photoUrl) === 'string') {
            commit('update_success', { data: res.data, index });
          } else {
            const formData = new FormData();
            formData.append('file', data.photoUrl);

            axios.post(`file/upload/image/product/${data.id}`, formData).then((res1) => {
              commit('update_success', { data: res1.data, index });
            }).catch(() => {
              commit('update_success', { data: res.data, index });
              Vue.prototype.$notification.warning('Gagal mengupload gambar produk');
            });
          }
        })
        .catch(() => {
          commit('error');
          Vue.prototype.$notification.error('Gagal mengubah produk');
        });
    },
    delete({ commit }, { index, data }) {
      return axios.delete(`${ENDPOINT}/${data.id}`)
        .then(() => {
          commit('delete_success', { index });
        })
        .catch(() => {
          commit('error');
          Vue.prototype.$notification.error('Gagal menghapus produk');
        });
    },
    deleteMultiple({ commit }, arr) {
      const ids = Array.from(arr, (o) => o.id);

      commit('set_loading');
      return axios.patch(ENDPOINT, ids)
        .then((res) => {
          commit('deleteM_success', res.data);
        })
        .catch(() => {
          commit('error');
          Vue.prototype.$notification.error('Gagal menghapus produk');
        });
    },
    changeLimit({ commit, dispatch }, val) {
      commit('set_limit', val);
      dispatch('all');
    },
    changeLimitMinimum({ commit, dispatch }, val) {
      commit('set_limit', val);
      dispatch('allMinimum');
    },
    goto({ commit, dispatch }, val) {
      commit('goto', val);
      dispatch('all');
    },
    gotoMinimum({ commit, dispatch }, val) {
      commit('goto', val);
      dispatch('allMinimum');
    },
    option({ commit, dispatch }, { sortBy, sortDesc }) {
      commit('set_sort', { sortBy: sortBy[0], sortDesc: sortDesc[0] });
      dispatch('all');
    },
    optionMinimum({ commit, dispatch }, { sortBy, sortDesc }) {
      commit('set_sort', { sortBy: sortBy[0], sortDesc: sortDesc[0] });
      dispatch('allMinimum');
    },
    keywordChanged({ commit, dispatch }, key) {
      commit('set_keyword', key);
      dispatch('all');
    },
    keywordChangedMinimum({ commit, dispatch }, key) {
      commit('set_keyword', key);
      dispatch('allMinimum');
    },
  },
  getters: {
    isLoading: (state) => state.status.toLowerCase() === 'loading',
    list: (state) => state.data,
    top: (state) => state.top,
    paging: (state) => state.paging,
    limit: (state) => state.limit,
    totalItem: (state) => state.data.length,
    totalItemSelect: () => [5, 10, 25, 50, 100],
    sortBy: (state) => state.sortBy,
  },
};

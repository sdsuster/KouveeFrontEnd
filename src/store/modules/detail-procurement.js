import axios from 'axios';
import Vue from 'vue';

const ENDPOINT = 'api/detail-procurement';
const PROCUREMENT_ENDPOINT = 'api/procurement';

export default {
  namespaced: true,
  state: {
    id: 0,
    status: '',
    supplier: {},
    data: [],
    offset: 1,
    limit: 25,
    procurement: {},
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
      state.data = payload.data.detailProcurementList;
      state.procurement = { done: payload.data.done, noPO: payload.data.noPO };
      state.id = payload.data.id;
      state.supplier = payload.data.supplier;
    },
    confirm_success(state, payload) {
      Vue.prototype.$notification.success('Berhasil konfirmasi pengadaan');
      state.status = payload.status;
      state.data = payload.data.detailProcurementList;
      state.procurement = { done: payload.data.done, noPO: payload.data.noPO };
      state.id = payload.data.id;
      state.supplier = payload.data.supplier;
    },
    add_success(state, payload) {
      Vue.prototype.$notification.success('Berhasil menambahkan produk pengadaan');
      const obj = payload.data;
      state.status = payload.status;
      obj.acted = 'created';
      let isFound = false;
      state.data.forEach((v, idx) => {
        if (v.id === obj.id) {
          isFound = true;
          Object.assign(state.data[idx], obj);
        }
      });
      if (isFound === false) {
        state.data.unshift(obj);
      }
      // state.paging.total_item += 1;
    },
    update_success(state, { data }) {
      Vue.prototype.$notification.success('Berhasil mengubah produk pengadaan');
      const obj = data.data;
      state.status = data.status;
      obj.acted = 'updated';
      state.data.forEach((v, idx) => {
        if (v.id === obj.id) {
          Object.assign(state.data[idx], obj);
        }
      });
    },
    delete_success(state, data) {
      Vue.prototype.$notification.success('Berhasil menghapus produk pengadaan');
      state.status = 'OK';
      state.data.splice(
        state.data.findIndex((o) => o.id === data.id),
        1,
      );
      // state.paging.total_item -= 1;
    },
    deleteM_success(state) {
      Vue.prototype.$notification.success('Berhasil menghapus produk pengadaan');
      state.status = 'OK';
      state.data = [];
      // state.paging.total_item -= payload.data.length;
    },
    set_sort(state, { sortBy, sortDesc }) {
      state.sortBy = sortBy;
      state.sortDesc = sortDesc;
    },
    set_keyword(state, keyword) {
      state.keyword = keyword;
    },

    unset_loading(state) {
      state.status = 'OK';
    },
  },
  actions: {
    all({ commit }, id) {
      commit('set_loading');
      return axios
        .get(`${PROCUREMENT_ENDPOINT}/${id}`)
        .then((res) => {
          commit('all_success', res.data);
        })
        .catch(() => {
          commit('error');
        });
    },
    add({ commit, state }, obj) {
      commit('set_loading');
      return axios
        .post(ENDPOINT, {
          totalItem: obj.totalItem.replace(new RegExp(',', 'g'), ''),
          procurement: state.id,
          product: obj.product.id,
        })
        .then((res) => {
          commit('add_success', res.data);
        })
        .catch(() => {
          commit('error');
          Vue.prototype.$notification.error('Gagal menambahkan produk pengadaan');
        });
    },
    update({ commit, state }, data) {
      const obj = { ...data };
      obj.procurement = state.id;
      obj.product = data.product.id;
      obj.totalItem = data.totalItem.replace(new RegExp(',', 'g'), '');
      commit('set_loading');
      return axios
        .put(`${ENDPOINT}/${data.id}`, obj)
        .then((res) => {
          commit('update_success', { data: res.data });
        })
        .catch(() => {
          commit('error');
          Vue.prototype.$notification.error('Gagal mengubah produk pengadaan');
        });
    },
    confirm({ commit, state }) {
      return axios
        .put(`${PROCUREMENT_ENDPOINT}/confirm/${state.id}`)
        .then((res) => {
          commit('confirm_success', res.data);
        })
        .catch(() => {
          commit('error');
          Vue.prototype.$notification.error('Gagal melakukan pengadaan');
        });
    },
    delete({ commit }, data) {
      return axios
        .delete(`${ENDPOINT}/${data.id}`)
        .then((res) => {
          commit('delete_success', res.data.data);
        })
        .catch(() => {
          commit('error');
          Vue.prototype.$notification.error('Gagal menghapus produk pengadaan');
        });
    },
    deleteAll({ commit, state }) {
      commit('set_loading');
      return axios
        .delete(`${ENDPOINT}/all/${state.id}`)
        .then((res) => {
          commit('deleteM_success', res.data);
        })
        .catch(() => {
          commit('error');
          Vue.prototype.$notification.error('Gagal menghapus produk pengadaan');
        });
    },
    changeLimit({ commit, dispatch }, val) {
      commit('set_limit', val);
      dispatch('all');
    },
    goto({ commit, dispatch }, val) {
      commit('goto', val);
      dispatch('all');
    },
    option({ commit, dispatch }, { sortBy, sortDesc }) {
      commit('set_sort', { sortBy: sortBy[0], sortDesc: sortDesc[0] });
      dispatch('all');
    },
    keywordChanged({ commit, dispatch }, key) {
      commit('set_keyword', key);
      dispatch('all');
    },
    downloadDetailMail({ commit, state }) {
      commit('set_loading');
      return axios.get(`api/report/procurement/detail/${state.id}`, { responseType: 'arraybuffer' }).then((res) => {
        commit('unset_loading');
        const headerLine = res.headers['content-disposition'];
        const startFileNameIndex = headerLine.indexOf('"') + 1;
        const endFileNameIndex = headerLine.lastIndexOf('"');
        const filename = headerLine.substring(startFileNameIndex, endFileNameIndex);
        const blob = new Blob([res.data], { type: 'application/pdf' });

        const url = window.URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', filename);
        document.body.appendChild(link);
        link.click();
      }).catch(() => {
        commit('unset_loading');
      });
    },
  },
  getters: {
    isLoading: (state) => state.status.toLowerCase() === 'loading',
    list: (state) => state.data,
    limit: (state) => state.limit,
    totalItem: (state) => state.data.length,
    totalItemSelect: () => [5, 10, 25, 50, 100],
    sortBy: (state) => state.sortBy,
    supplier: (state) => state.supplier,
    procurement: (state) => state.procurement,
    totalPrice: (state) => {
      let buf = 0;
      state.data.forEach((v) => {
        buf += v.totalItem * v.product.price;
      });
      return buf;
    },
  },
};

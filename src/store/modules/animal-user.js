import axios from 'axios';
import Vue from 'vue';

const ENDPOINT = 'api/user/animal';

export default {
  namespaced: true,
  state: {
    status: '',
    data: [],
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
    add_success(state, payload) {
      Vue.prototype.$notification.success('Berhasil menambahkan hewan');
      const obj = payload.data;
      state.status = payload.status;
      obj.acted = 'created';
      state.data.unshift(obj);
      state.paging.total_item += 1;
    },
    update_success(state, { data, index }) {
      Vue.prototype.$notification.success('Berhasil mengubah hewan');
      const obj = data.data;
      state.status = data.status;
      obj.acted = 'updated';
      Object.assign(state.data[index], obj);
    },
    delete_success(state, { index }) {
      Vue.prototype.$notification.success('Berhasil menghapus hewan');
      state.status = 'OK';
      state.data.splice(index, 1);
      state.paging.total_item -= 1;
    },
    deleteM_success(state, payload) {
      Vue.prototype.$notification.success('Berhasil menghapus hewan');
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
      state.sortBy = sortBy + (sortBy === 'user' ? '.name' : '');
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
    add({ commit }, {
      birthDate, type, size, user, name,
    }) {
      let userId = null;
      if (user !== undefined && user !== null) { userId = user.id; }
      commit('set_loading');
      return axios.post(ENDPOINT, {
        name, type: type.id, size: size.id, birthDate, user: userId,
      })
        .then((res) => {
          commit('add_success', res.data);
        })
        .catch(() => {
          commit('error');
          Vue.prototype.$notification.error('Gagal menambahkan hewan');
        });
    },
    update({ commit }, { index, data }) {
      const {
        birthDate, type, size, user, name,
      } = data;
      let userId = null;
      if (user !== undefined && user !== null) { userId = user.id; }
      commit('set_loading');
      return axios.put(`${ENDPOINT}/${data.id}`, {
        name, type: type.id, size: size.id, birthDate, user: userId,
      })
        .then((res) => {
          commit('update_success', { data: res.data, index });
        })
        .catch(() => {
          commit('error');
          Vue.prototype.$notification.error('Gagal mengubah hewan');
        });
    },
    delete({ commit }, { index, data }) {
      return axios.delete(`${ENDPOINT}/${data.id}`)
        .then(() => {
          commit('delete_success', { index });
        })
        .catch(() => {
          commit('error');
          Vue.prototype.$notification.error('Gagal menghapus hewan');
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
          Vue.prototype.$notification.error('Gagal menghapus hewan');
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
  },
  getters: {
    isLoading: (state) => state.status.toLowerCase() === 'loading',
    list: (state) => state.data,
    paging: (state) => state.paging,
    limit: (state) => state.limit,
    totalItem: (state) => state.data.length,
    totalItemSelect: () => [5, 10, 25, 50, 100],
    sortBy: (state) => state.sortBy,
  },
};

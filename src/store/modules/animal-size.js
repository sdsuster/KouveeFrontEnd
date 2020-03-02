import axios from 'axios';

const ENDPOINT = 'api/animal-size';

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
      const obj = payload.data;
      state.status = payload.status;
      obj.acted = 'created';
      state.data.unshift(obj);
      state.paging.total_item += 1;
    },
    update_success(state, { data, index }) {
      const obj = data.data;
      state.status = data.status;
      obj.acted = 'updated';
      Object.assign(state.data[index], obj);
    },
    delete_success(state, { index }) {
      state.status = 'OK';
      state.data.splice(index, 1);
      state.paging.total_item -= 1;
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
  },
  actions: {
    all({ commit, state }) {
      commit('set_loading');
      return axios.get(`${ENDPOINT}/page?offset=${state.offset}&limit=${state.limit}&sortBy=${state.sortBy}&orderBy=${state.orderBy}`)
        .then((res) => {
          commit('all_success', res.data);
        })
        .catch(() => {
          commit('error');
        });
    },
    add({ commit }, obj) {
      commit('set_loading');
      return axios.post(ENDPOINT, obj)
        .then((res) => {
          commit('add_success', res.data);
        })
        .catch(() => {
          commit('error');
        });
    },
    update({ commit }, { index, data }) {
      commit('set_loading');
      return axios.put(`${ENDPOINT}/${data.id}`, data)
        .then((res) => {
          commit('update_success', { data: res.data, index });
        })
        .catch(() => {
          commit('error');
        });
    },
    delete({ commit }, { index, data }) {
      return axios.delete(`${ENDPOINT}/${data.id}`)
        .then(() => {
          commit('delete_success', { index });
        })
        .catch(() => {
          commit('error');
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
  },
  getters: {
    isLoading: (state) => state.status.toLowerCase() === 'loading',
    list: (state) => state.data,
    paging: (state) => state.paging,
    limit: (state) => state.limit,
    totalItem: (state) => state.data.length,
    totalItemSelect: () => [5, 10, 25, 50, 100],
  },
};

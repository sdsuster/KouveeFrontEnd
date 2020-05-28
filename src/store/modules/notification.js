import axios from 'axios';

const ENDPOINT = 'api/admin';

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
  },
  actions: {
    all({ commit }) {
      commit('set_loading');
      return axios.get(`${ENDPOINT}/notification`)
        .then((res) => {
          commit('all_success', res.data);
        })
        .catch(() => {
          commit('error');
        });
    },

  },
  getters: {
    isLoading: (state) => state.status.toLowerCase() === 'loading',
    list: (state) => state.data,
  },
};


import axios from 'axios';

const ENDPOINT = 'api/user';

export default {
  namespaced: true,
  actions: {
    // eslint-disable-next-line no-unused-vars
    changePassword({ commit }, body) {
      return axios.put(`${ENDPOINT}/password`, body);
    },
    // eslint-disable-next-line no-unused-vars
    update({ commit }, body) {
      return axios.put(`${ENDPOINT}`, body);
    },
  },
};

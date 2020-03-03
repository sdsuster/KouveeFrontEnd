import Vue from 'vue';
import Vuex from 'vuex';
import auth from './modules/auth';
import layout from './modules/layout';
import animalSize from './modules/animal-size';
import animalType from './modules/animal-type';
import supplier from './modules/supplier';
import service from './modules/service';
import servicePrice from './modules/service-price';

Vue.use(Vuex);

export default
new Vuex.Store({
  modules: {
    auth,
    layout,
    animalSize,
    animalType,
    supplier,
    service,
    servicePrice,
  },
});

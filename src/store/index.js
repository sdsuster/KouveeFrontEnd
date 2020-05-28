import Vue from 'vue';
import Vuex from 'vuex';
import auth from './modules/auth';
import layout from './modules/layout';
import animalSize from './modules/animal-size';
import animalType from './modules/animal-type';
import supplier from './modules/supplier';
import service from './modules/service';
import servicePrice from './modules/service-price';
import servicePriceAnimal from './modules/service-price-animal';
import product from './modules/product';
import animal from './modules/animal';
import animalUser from './modules/animal-user';
import member from './modules/member';
import staff from './modules/staff';
import procurement from './modules/procurement';
import notification from './modules/notification';
import detailProcurement from './modules/detail-procurement';
import productCart from './modules/product-cart';
import serviceCart from './modules/service-cart';
import masterProductTransaction from './modules/master-product-transaction';
import masterServiceTransaction from './modules/master-service-transaction';
import profile from './modules/profile';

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
    product,
    animal,
    member,
    staff,
    procurement,
    detailProcurement,
    productCart,
    serviceCart,
    masterProductTransaction,
    servicePriceAnimal,
    masterServiceTransaction,
    profile,
    animalUser,
    notification,
  },
});

import Vue from 'vue';
import VueRouter from 'vue-router';
// import Home from '../views/Index.vue';
import Flat from '../views/Flat.vue';
import Dashboard from '../views/Dashboard.vue';
import store from '../store';

Vue.use(VueRouter);

const routes = [
  {
    path: '/',
    meta: {
      auth: null,
    },
    component: Flat,
    children: [
      {
        path: '',
        name: 'Home',
        meta: {
          auth: null,
        },
        component: () => import('../views/pages/Home.vue'),
      },
      {
        path: '/about',
        name: 'About',
        meta: {
          auth: null,
        },
        component: () => import('../views/pages/About.vue'),

      },
      {
        path: '/services-status',
        name: 'ServicesStatus',
        meta: {
          auth: null,
        },
        component: () => import('../views/pages/ServicesStatus.vue'),

      },
    ],
  },
  {
    path: '/dashboard',
    name: 'DashboardHome',
    component: Dashboard,
    meta: {
      auth: true,
    },
    children: [
      {
        path: '/about',
        name: 'DashboardAbout',
        // route level code-splitting
        // this generates a separate chunk (about.[hash].js) for this route
        // which is lazy-loaded when the route is visited.
        component: () => import(/* webpackChunkName: "about" */ '../views/About.vue'),
      },
      {
        path: 'master/animal-size',
        name: 'AnimalSize',
        meta: {
          auth: true,
        },

        component: () => import(/* webpackChunkName: "about" */ '../views/pages/MasterAnimalSize.vue'),
      },
      {
        path: 'master/animal-type',
        name: 'AnimalType',
        meta: {
          auth: true,
        },

        component: () => import(/* webpackChunkName: "about" */ '../views/pages/MasterAnimalType.vue'),
      },
      {
        path: 'master/report',
        name: 'Report',
        meta: {
          auth: true,
        },
        component: () => import('../views/pages/Report.vue'),
      },
      {
        path: 'master/supplier',
        name: 'Supplier',
        meta: {
          auth: true,
        },
        component: () => import('../views/pages/MasterSupplier.vue'),
      },
      {
        path: 'master/service',
        name: 'Service',
        meta: {
          auth: true,
        },
        component: () => import('../views/pages/MasterService.vue'),
      },
      {
        path: 'master/service-price',
        name: 'ServicePrice',
        meta: {
          auth: true,
        },
        component: () => import('../views/pages/MasterServicePrice.vue'),
      },
      {
        path: 'master/product',
        name: 'Product',
        meta: {
          auth: true,
        },
        component: () => import('../views/pages/MasterProduct.vue'),
      },
      {
        path: 'master/product-minimum',
        name: 'ProductMinimum',
        meta: {
          auth: true,
        },
        component: () => import('../views/pages/MasterProductBelowMinimum.vue'),
      },
      {
        path: 'master/animal',
        name: 'Animal',
        meta: {
          auth: true,
        },
        component: () => import('../views/pages/MasterAnimal.vue'),
      },
      {
        path: 'master/member',
        name: 'Member',
        meta: {
          auth: true,
        },
        component: () => import('../views/pages/MasterMember.vue'),
      },
      {
        path: 'master/staff',
        name: 'Staff',
        meta: {
          auth: true,
        },
        component: () => import('../views/pages/MasterStaff.vue'),
      },
      {
        path: 'master/procurement',
        name: 'Procurement',
        meta: {
          auth: true,
        },
        component: () => import('../views/pages/Procurement.vue'),
      },
      {
        path: 'transaction/product',
        name: 'ProductTransaction',
        meta: {
          auth: true,
        },
        component: () => import('../views/pages/ProductTransaction.vue'),
      },
      {
        path: 'master/transaction/product',
        name: 'MasterProductTransaction',
        meta: {
          auth: true,
        },
        component: () => import('../views/pages/MasterProductTransaction.vue'),
      },
      {
        path: 'transaction/service',
        name: 'ServiceTransaction',
        meta: {
          auth: true,
        },
        component: () => import('../views/pages/ServiceTransaction.vue'),
      },
      {
        path: 'master/transaction/service',
        name: 'MasterServiceTransaction',
        meta: {
          auth: true,
        },
        component: () => import('../views/pages/MasterServiceTransaction.vue'),
      },
      {
        path: 'payment/product',
        name: 'PaymentProduct',
        meta: {
          auth: true,
        },
        component: () => import('../views/pages/PaymentProduct.vue'),
      },
      {
        path: 'payment/service',
        name: 'PaymentService',
        meta: {
          auth: true,
        },
        component: () => import('../views/pages/PaymentService.vue'),
      },
      {
        path: 'profile/change-password',
        name: 'ChangePassword',
        meta: {
          auth: true,
        },
        component: () => import('../views/pages/ChangePassword.vue'),
      },
      {
        path: 'profile/update',
        name: 'ChangeProfile',
        meta: {
          auth: true,
        },
        component: () => import('../views/pages/ChangeProfile.vue'),
      },
      {
        path: 'transaction/history',
        name: 'TransactionHistory',
        meta: {
          auth: true,
        },
        component: () => import('../views/pages/TransactionHistory.vue'),
      },
      {
        path: 'user/animal',
        name: 'UserAnimal',
        meta: {
          auth: true,
        },
        component: () => import('../views/pages/MasterAnimalUser.vue'),
      },
      {
        path: 'transaction/service/my',
        name: 'UserServicesStatus',
        meta: {
          auth: true,
        },
        component: () => import('../views/pages/UserServicesStatus.vue'),
      },
    ],
  },
  {
    path: '/login',
    meta: {
      auth: false,
    },
    component: Flat,
    children: [
      {
        path: '',
        name: 'Login_',
        meta: {
          auth: false,
        },
        component: () => import('../views/pages/Login.vue'),
      },
      {
        path: '/experiment',
        name: 'Experiment',
        meta: {
          auth: true,
        },
        component: () => import('../views/pages/Experiment.vue'),
      },
    ],
  },
  {
    path: '/register',
    meta: {
      auth: false,
    },
    component: Flat,
    children: [
      {
        path: '',
        name: 'Register_',
        meta: {
          auth: false,
        },
        component: () => import('../views/pages/Register.vue'),
      },
    ],
  },
  {
    path: '/verify/:token',
    meta: {
      auth: false,
    },
    component: Flat,
    children: [
      {
        path: '',
        name: 'Verification',
        meta: {
          auth: false,
        },
        component: () => import('../views/pages/Verification.vue'),
      },
    ],
  },
];

const router = new VueRouter({
  mode: 'history',
  base: process.env.BASE_URL,
  routes,
});

router.beforeEach((to, from, next) => {
  if (to.matched.some((record) => record.meta.auth)) {
    if (store.getters['auth/isLoggedIn']) {
      next();
      return;
    }
    next({ name: 'Login' });
  } else if (to.meta.auth === false) {
    if (store.getters['auth/isLoggedIn']) {
      next('404');
    } else {
      next();
    }
  } else {
    next();
  }
});

export default router;

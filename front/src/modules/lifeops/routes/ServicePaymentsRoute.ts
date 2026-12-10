const ServicePaymentsRoute = [{
  name: 'ServicePaymentsPage',
  path: '/service-payments',
  component: () => import('../pages/ServicePaymentsPage.vue'),
  meta: {auth: true, permission: 'servicetransaction:manage'},
}]

export default ServicePaymentsRoute

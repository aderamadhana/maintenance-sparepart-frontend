import { createRouter, createWebHistory } from "vue-router";

import AssetsPage from "@/views/pages/AssetsPage.vue";
import DashboardPage from "@/views/pages/DashboardPage.vue";
import MaintenancePage from "@/views/pages/MaintenancePage.vue";
import DamageReportListPage from "@/views/pages/DamageReportListPage.vue";
import DamageReportDetailPage from "@/views/pages/DamageReportDetailPage.vue";
import SparePartsPage from "@/views/pages/SparePartsPage.vue";
import MaintenanceTasksPage from "@/views/pages/MaintenanceTasksPage.vue";

const routes = [
  { path: "/", component: DashboardPage },
  { path: "/maintenance", component: MaintenancePage },
  { path: "/assets", component: AssetsPage },
  {
    path: "/maintenance-tasks",
    component: MaintenanceTasksPage,
  },
  {
    path: "/spare-parts",
    component: SparePartsPage,
  },
  { path: "/damage-reports", component: DamageReportListPage },
  {
    path: "/damage-reports/:id",
    component: DamageReportDetailPage,
    props: true,
  },
];

export default createRouter({
  history: createWebHistory(),
  routes,
});

<script setup>
import { ref, onMounted } from "vue";
import axios from "axios";

const summary = ref({
  total_assets: 0,
  total_spare_parts: 0,
  due_tasks: 0,
  damage_reports: 0,
  low_stock_parts: 0,
});

const dueTasks = ref([]);
const latestDamages = ref([]);
const lowStocks = ref([]);

async function loadDashboard() {
  try {
    const { data } = await axios.get("/api/dashboard");
    summary.value = data.summary;
    dueTasks.value = data.due_tasks;
    latestDamages.value = data.latest_damage_reports;
    lowStocks.value = data.low_stock_spare_parts;
  } catch (error) {
    console.error("Failed load dashboard", error);
  }
}

onMounted(() => {
  loadDashboard();
});
</script>

<template>
  <div class="dashboard-page">
    <div class="page-header mb-6">
      <h1 class="page-title">Dashboard Maintenance</h1>
      <p class="page-subtitle">
        Ringkasan maintenance, kerusakan sparepart, dan stok gudang
      </p>
    </div>

    <!-- SUMMARY -->
    <v-row class="mb-4">
      <v-col cols="12" sm="6" md="4" lg="2.4">
        <v-card class="summary-card">
          <v-card-text>
            <div class="summary-label">Total Asset</div>
            <div class="summary-value">{{ summary.total_assets }}</div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="4" lg="2.4">
        <v-card class="summary-card">
          <v-card-text>
            <div class="summary-label">Total Sparepart</div>
            <div class="summary-value">{{ summary.total_spare_parts }}</div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="4" lg="2.4">
        <v-card class="summary-card">
          <v-card-text>
            <div class="summary-label">Task Hari Ini</div>
            <div class="summary-value">{{ summary.due_tasks }}</div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="4" lg="2.4">
        <v-card class="summary-card">
          <v-card-text>
            <div class="summary-label">Laporan Kerusakan</div>
            <div class="summary-value">{{ summary.damage_reports }}</div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="4" lg="2.4">
        <v-card class="summary-card summary-card--warning">
          <v-card-text>
            <div class="summary-label">Stok Menipis</div>
            <div class="summary-value">{{ summary.low_stock_parts }}</div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- QUICK MENU -->
    <v-row class="mb-4">
      <v-col cols="12">
        <v-card class="section-card">
          <v-card-title>Menu Cepat</v-card-title>
          <v-card-text>
            <div class="quick-menu">
              <v-btn to="/assets" variant="outlined">Master Asset</v-btn>
              <v-btn to="/spare-parts" variant="outlined"
                >Master Sparepart</v-btn
              >
              <v-btn to="/maintenance-tasks" variant="outlined">
                Maintenance Tasks
              </v-btn>
              <v-btn to="/maintenance" variant="outlined"
                >Maintenance Hari Ini</v-btn
              >
              <v-btn to="/damage-reports" variant="outlined"
                >Laporan Kerusakan</v-btn
              >
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-row>
      <!-- DUE TASKS -->
      <v-col cols="12" md="6">
        <v-card class="section-card">
          <v-card-title>Maintenance Hari Ini</v-card-title>
          <v-card-text>
            <v-table density="comfortable">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Asset</th>
                  <th>Frekuensi</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in dueTasks" :key="item.id">
                  <td>{{ item.task_name }}</td>
                  <td>{{ item.asset_name }}</td>
                  <td>{{ item.frequency }}</td>
                </tr>
                <tr v-if="dueTasks.length === 0">
                  <td colspan="3" class="text-center text-medium-emphasis">
                    Tidak ada task hari ini
                  </td>
                </tr>
              </tbody>
            </v-table>
          </v-card-text>
        </v-card>
      </v-col>

      <!-- LATEST DAMAGE -->
      <v-col cols="12" md="6">
        <v-card class="section-card">
          <v-card-title>Laporan Kerusakan Terbaru</v-card-title>
          <v-card-text>
            <v-table density="comfortable">
              <thead>
                <tr>
                  <th>Asset</th>
                  <th>Lokasi</th>
                  <th>Sparepart</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in latestDamages" :key="item.id">
                  <td>{{ item.asset_name }}</td>
                  <td>{{ item.asset_location }}</td>
                  <td>{{ item.spare_part_name }}</td>
                </tr>
                <tr v-if="latestDamages.length === 0">
                  <td colspan="3" class="text-center text-medium-emphasis">
                    Belum ada laporan kerusakan
                  </td>
                </tr>
              </tbody>
            </v-table>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- LOW STOCK -->
    <v-row class="mt-1">
      <v-col cols="12">
        <v-card class="section-card">
          <v-card-title>Sparepart Stok Menipis</v-card-title>
          <v-card-text>
            <v-table density="comfortable">
              <thead>
                <tr>
                  <th>Kode</th>
                  <th>Nama Sparepart</th>
                  <th>Qty Total</th>
                  <th>Minimum Stock</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in lowStocks" :key="item.id">
                  <td>{{ item.code }}</td>
                  <td>{{ item.name }}</td>
                  <td>{{ item.total_qty }}</td>
                  <td>{{ item.minimum_stock }}</td>
                </tr>
                <tr v-if="lowStocks.length === 0">
                  <td colspan="4" class="text-center text-medium-emphasis">
                    Tidak ada stok menipis
                  </td>
                </tr>
              </tbody>
            </v-table>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<style scoped>
.dashboard-page {
  padding: 20px;
  background: #f8fafc;
  min-height: 100vh;
}

.page-header {
  margin-bottom: 8px;
}

.page-title {
  font-size: 28px;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 4px;
}

.page-subtitle {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
}

.summary-card {
  border-radius: 16px;
  border: 1px solid #e5e7eb;
  box-shadow: none;
}

.summary-card--warning {
  border-color: #f59e0b;
}

.summary-label {
  font-size: 13px;
  color: #6b7280;
  margin-bottom: 8px;
}

.summary-value {
  font-size: 28px;
  font-weight: 700;
  color: #111827;
}

.section-card {
  border-radius: 16px;
  border: 1px solid #e5e7eb;
  box-shadow: none;
}

.quick-menu {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
</style>

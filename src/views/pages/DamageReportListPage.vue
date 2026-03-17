<script setup>
import { ref, computed, onMounted } from "vue";
import axios from "axios";
import { useRouter } from "vue-router";

const router = useRouter();

const loading = ref(false);
const search = ref("");
const items = ref([]);

const summary = ref({
  total_reports: 0,
  today_reports: 0,
  assets_affected: 0,
  parts_available: 0,
});

const headers = [
  { title: "Tanggal", key: "reported_at" },
  { title: "Asset", key: "asset_name" },
  { title: "Lokasi", key: "asset_location" },
  { title: "Sparepart Rusak", key: "spare_part_name" },
  { title: "Catatan", key: "description" },
  { title: "Stok Tersedia", key: "stock_status", align: "center" },
  { title: "Aksi", key: "actions", sortable: false, align: "center" },
];

const filteredItems = computed(() => {
  const keyword = search.value.toLowerCase().trim();
  if (!keyword) return items.value;

  return items.value.filter((item) => {
    return (
      item.asset_name?.toLowerCase().includes(keyword) ||
      item.asset_location?.toLowerCase().includes(keyword) ||
      item.spare_part_name?.toLowerCase().includes(keyword) ||
      item.description?.toLowerCase().includes(keyword) ||
      item.reported_at?.toLowerCase().includes(keyword)
    );
  });
});

function calculateSummary(data) {
  const today = new Date().toISOString().slice(0, 10);

  summary.value.total_reports = data.length;
  summary.value.today_reports = data.filter(
    (x) => String(x.reported_at || "").slice(0, 10) === today,
  ).length;
  summary.value.assets_affected = new Set(data.map((x) => x.asset_name)).size;
  summary.value.parts_available = data.filter((x) => x.total_stock > 0).length;
}

async function loadReports() {
  loading.value = true;
  try {
    const { data } = await axios.get("/api/damage-reports");

    const rows = Array.isArray(data) ? data : (data.data ?? []);

    items.value = rows.map((item) => {
      const stocks = item.warehouse_stocks ?? [];
      const totalStock = stocks.reduce((sum, stock) => {
        return sum + Number(stock.qty || 0);
      }, 0);

      return {
        id: item.id,
        reported_at: item.reported_at ?? "-",
        asset_name: item.asset?.name ?? item.asset_name ?? "-",
        asset_location: item.asset?.location ?? item.asset_location ?? "-",
        spare_part_name: item.spare_part?.name ?? item.spare_part_name ?? "-",
        description: item.description ?? "-",
        total_stock: totalStock,
        stock_status: totalStock > 0 ? "Tersedia" : "Kosong",
      };
    });

    calculateSummary(items.value);
  } catch (error) {
    console.error("Gagal mengambil laporan kerusakan", error);
    alert("Gagal mengambil data laporan kerusakan");
  } finally {
    loading.value = false;
  }
}

function goDetail(item) {
  router.push(`/damage-reports/${item.id}`);
}

onMounted(() => {
  loadReports();
});
</script>

<template>
  <div class="damage-reports-page">
    <div class="page-header">
      <div>
        <h1 class="page-title">Laporan Kerusakan</h1>
        <p class="page-subtitle">
          Daftar sparepart rusak beserta lokasi asset dan ketersediaan stok
        </p>
      </div>
    </div>

    <!-- SUMMARY -->
    <v-row class="mb-4">
      <v-col cols="12" sm="6" md="3">
        <v-card class="summary-card" rounded="xl">
          <v-card-text>
            <div class="summary-label">Total Laporan</div>
            <div class="summary-value">{{ summary.total_reports }}</div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card class="summary-card" rounded="xl">
          <v-card-text>
            <div class="summary-label">Hari Ini</div>
            <div class="summary-value">{{ summary.today_reports }}</div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card class="summary-card" rounded="xl">
          <v-card-text>
            <div class="summary-label">Asset Terdampak</div>
            <div class="summary-value">{{ summary.assets_affected }}</div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card class="summary-card" rounded="xl">
          <v-card-text>
            <div class="summary-label">Part Ada Stok</div>
            <div class="summary-value">{{ summary.parts_available }}</div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- FILTER -->
    <v-card class="filter-card mb-4" rounded="xl">
      <v-card-text>
        <v-row>
          <v-col cols="12" md="6">
            <v-text-field
              v-model="search"
              label="Cari asset / lokasi / sparepart / tanggal"
              variant="outlined"
              density="comfortable"
              hide-details
              prepend-inner-icon="mdi-magnify"
            />
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <!-- TABLE -->
    <v-card class="table-card" rounded="xl">
      <v-data-table
        :headers="headers"
        :items="filteredItems"
        :loading="loading"
        item-value="id"
      >
        <template #item.reported_at="{ item }">
          <span>{{ item.reported_at || "-" }}</span>
        </template>

        <template #item.description="{ item }">
          <span>{{ item.description || "-" }}</span>
        </template>

        <template #item.stock_status="{ item }">
          <v-chip
            size="small"
            :color="item.total_stock > 0 ? 'success' : 'error'"
            variant="tonal"
          >
            {{
              item.total_stock > 0 ? `Tersedia (${item.total_stock})` : "Kosong"
            }}
          </v-chip>
        </template>

        <template #item.actions="{ item }">
          <v-btn
            color="primary"
            variant="tonal"
            size="small"
            @click="goDetail(item)"
          >
            <v-icon start size="18">mdi-eye-outline</v-icon>
            Detail
          </v-btn>
        </template>

        <template #no-data>
          <div class="py-6 text-medium-emphasis">
            Belum ada laporan kerusakan
          </div>
        </template>
      </v-data-table>
    </v-card>
  </div>
</template>

<style scoped>
.damage-reports-page {
  padding: 20px;
  background: #f8fafc;
  min-height: 100vh;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.page-title {
  font-size: 28px;
  font-weight: 700;
  color: #1f2937;
  margin: 0 0 4px;
}

.page-subtitle {
  margin: 0;
  color: #6b7280;
  font-size: 14px;
}

.summary-card,
.filter-card,
.table-card {
  border: 1px solid #e5e7eb;
  box-shadow: none;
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
</style>

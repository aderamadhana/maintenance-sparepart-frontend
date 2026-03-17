<script setup>
import { ref, computed, onMounted } from "vue";
import axios from "axios";
import { useRoute, useRouter } from "vue-router";

const route = useRoute();
const router = useRouter();

const loading = ref(false);
const report = ref(null);

const totalStock = computed(() => {
  if (!report.value?.warehouse_stocks) return 0;

  return report.value.warehouse_stocks.reduce((sum, item) => {
    return sum + Number(item.qty || 0);
  }, 0);
});

const stockStatus = computed(() => {
  return totalStock.value > 0 ? "Tersedia" : "Kosong";
});

async function loadDetail() {
  loading.value = true;
  try {
    const { data } = await axios.get(`/api/damage-reports/${route.params.id}`);
    report.value = data;
  } catch (error) {
    console.error("Gagal mengambil detail laporan kerusakan", error);
    alert("Gagal mengambil detail laporan kerusakan");
  } finally {
    loading.value = false;
  }
}

function goBack() {
  router.push("/damage-reports");
}

onMounted(() => {
  loadDetail();
});
</script>

<template>
  <div class="damage-report-detail-page">
    <div class="page-header">
      <div>
        <h1 class="page-title">Detail Laporan Kerusakan</h1>
        <p class="page-subtitle">
          Informasi asset, sparepart rusak, dan ketersediaan stok gudang
        </p>
      </div>

      <div class="page-actions">
        <v-btn variant="outlined" @click="goBack">
          <v-icon start>mdi-arrow-left</v-icon>
          Kembali
        </v-btn>
      </div>
    </div>

    <div v-if="loading">
      <v-card class="section-card" rounded="xl">
        <v-card-text class="py-10 text-center text-medium-emphasis">
          Memuat detail laporan...
        </v-card-text>
      </v-card>
    </div>

    <template v-else-if="report">
      <!-- SUMMARY -->
      <v-row class="mb-4">
        <v-col cols="12" sm="6" md="3">
          <v-card class="summary-card" rounded="xl">
            <v-card-text>
              <div class="summary-label">Tanggal Lapor</div>
              <div class="summary-value summary-value--sm">
                {{ report.reported_at || "-" }}
              </div>
            </v-card-text>
          </v-card>
        </v-col>

        <v-col cols="12" sm="6" md="3">
          <v-card class="summary-card" rounded="xl">
            <v-card-text>
              <div class="summary-label">Asset</div>
              <div class="summary-value summary-value--sm">
                {{ report.asset?.name || "-" }}
              </div>
            </v-card-text>
          </v-card>
        </v-col>

        <v-col cols="12" sm="6" md="3">
          <v-card class="summary-card" rounded="xl">
            <v-card-text>
              <div class="summary-label">Sparepart</div>
              <div class="summary-value summary-value--sm">
                {{ report.spare_part?.name || "-" }}
              </div>
            </v-card-text>
          </v-card>
        </v-col>

        <v-col cols="12" sm="6" md="3">
          <v-card class="summary-card" rounded="xl">
            <v-card-text>
              <div class="summary-label">Total Stok</div>
              <div class="summary-value">{{ totalStock }}</div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <v-row>
        <!-- INFO LAPORAN -->
        <v-col cols="12" md="6">
          <v-card class="section-card" rounded="xl">
            <v-card-title>Informasi Laporan</v-card-title>
            <v-card-text>
              <div class="info-grid">
                <div class="info-item">
                  <div class="info-label">ID Laporan</div>
                  <div class="info-value">{{ report.id }}</div>
                </div>

                <div class="info-item">
                  <div class="info-label">Tanggal Lapor</div>
                  <div class="info-value">{{ report.reported_at || "-" }}</div>
                </div>

                <div class="info-item">
                  <div class="info-label">Status Stok</div>
                  <div class="info-value">
                    <v-chip
                      size="small"
                      :color="totalStock > 0 ? 'success' : 'error'"
                      variant="tonal"
                    >
                      {{ stockStatus }}
                    </v-chip>
                  </div>
                </div>

                <div class="info-item info-item--full">
                  <div class="info-label">Catatan Kerusakan</div>
                  <div class="info-value">
                    {{ report.description || "-" }}
                  </div>
                </div>
              </div>
            </v-card-text>
          </v-card>
        </v-col>

        <!-- INFO ASSET -->
        <v-col cols="12" md="6">
          <v-card class="section-card" rounded="xl">
            <v-card-title>Informasi Asset</v-card-title>
            <v-card-text>
              <div class="info-grid">
                <div class="info-item">
                  <div class="info-label">Kode Asset</div>
                  <div class="info-value">{{ report.asset?.code || "-" }}</div>
                </div>

                <div class="info-item">
                  <div class="info-label">Nama Asset</div>
                  <div class="info-value">{{ report.asset?.name || "-" }}</div>
                </div>

                <div class="info-item info-item--full">
                  <div class="info-label">Lokasi</div>
                  <div class="info-value">
                    {{ report.asset?.location || "-" }}
                  </div>
                </div>
              </div>
            </v-card-text>
          </v-card>
        </v-col>

        <!-- INFO SPAREPART -->
        <v-col cols="12">
          <v-card class="section-card mb-4" rounded="xl">
            <v-card-title>Informasi Sparepart Rusak</v-card-title>
            <v-card-text>
              <div class="info-grid info-grid--3">
                <div class="info-item">
                  <div class="info-label">Kode Sparepart</div>
                  <div class="info-value">
                    {{ report.spare_part?.code || "-" }}
                  </div>
                </div>

                <div class="info-item">
                  <div class="info-label">Nama Sparepart</div>
                  <div class="info-value">
                    {{ report.spare_part?.name || "-" }}
                  </div>
                </div>

                <div class="info-item">
                  <div class="info-label">Satuan</div>
                  <div class="info-value">
                    {{ report.spare_part?.unit || "-" }}
                  </div>
                </div>
              </div>
            </v-card-text>
          </v-card>
        </v-col>

        <!-- STOK GUDANG -->
        <v-col cols="12">
          <v-card class="section-card" rounded="xl">
            <v-card-title>Stok Sparepart di Gudang</v-card-title>
            <v-card-text>
              <v-table density="comfortable">
                <thead>
                  <tr>
                    <th>Nama Gudang</th>
                    <th>Lokasi Gudang</th>
                    <th class="text-center">Qty</th>
                    <th class="text-center">Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="(item, index) in report.warehouse_stocks || []"
                    :key="index"
                  >
                    <td>{{ item.warehouse_name || "-" }}</td>
                    <td>{{ item.warehouse_location || "-" }}</td>
                    <td class="text-center">{{ item.qty || 0 }}</td>
                    <td class="text-center">
                      <v-chip
                        size="small"
                        :color="Number(item.qty) > 0 ? 'success' : 'error'"
                        variant="tonal"
                      >
                        {{ Number(item.qty) > 0 ? "Ada" : "Kosong" }}
                      </v-chip>
                    </td>
                  </tr>

                  <tr
                    v-if="
                      !report.warehouse_stocks ||
                      report.warehouse_stocks.length === 0
                    "
                  >
                    <td
                      colspan="4"
                      class="text-center text-medium-emphasis py-6"
                    >
                      Belum ada data stok gudang
                    </td>
                  </tr>
                </tbody>
              </v-table>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </template>

    <div v-else>
      <v-card class="section-card" rounded="xl">
        <v-card-text class="py-10 text-center text-medium-emphasis">
          Data laporan tidak ditemukan
        </v-card-text>
      </v-card>
    </div>
  </div>
</template>

<style scoped>
.damage-report-detail-page {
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

.page-actions {
  display: flex;
  gap: 12px;
}

.summary-card,
.section-card {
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
  line-height: 1.2;
}

.summary-value--sm {
  font-size: 18px;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.info-grid--3 {
  grid-template-columns: repeat(3, 1fr);
}

.info-item {
  padding: 14px 16px;
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  background: #f9fafb;
}

.info-item--full {
  grid-column: 1 / -1;
}

.info-label {
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 6px;
}

.info-value {
  font-size: 14px;
  font-weight: 600;
  color: #111827;
  word-break: break-word;
}

@media (max-width: 960px) {
  .info-grid,
  .info-grid--3 {
    grid-template-columns: 1fr;
  }
}
</style>

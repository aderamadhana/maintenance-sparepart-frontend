<script setup>
import { ref, computed, onMounted } from "vue";
import axios from "axios";

const loading = ref(false);
const saving = ref(false);
const search = ref("");
const items = ref([]);
const dialog = ref(false);

const summary = ref({
  total: 0,
  daily: 0,
  weekly: 0,
  monthly: 0,
});

const form = ref({
  maintenance_task_id: null,
  checked_at: "",
  status: "ok",
  notes: "",
});

const selectedTask = ref(null);

const headers = [
  { title: "Task", key: "task_name" },
  { title: "Asset", key: "asset_name" },
  { title: "Lokasi", key: "asset_location" },
  { title: "Sparepart", key: "spare_part_name" },
  { title: "Frekuensi", key: "frequency" },
  { title: "Jadwal Berikutnya", key: "next_due_at" },
  { title: "Aksi", key: "actions", sortable: false, align: "center" },
];

const filteredItems = computed(() => {
  const keyword = search.value.toLowerCase().trim();
  if (!keyword) return items.value;

  return items.value.filter((item) => {
    return (
      item.task_name?.toLowerCase().includes(keyword) ||
      item.asset_name?.toLowerCase().includes(keyword) ||
      item.asset_location?.toLowerCase().includes(keyword) ||
      item.spare_part_name?.toLowerCase().includes(keyword) ||
      item.frequency?.toLowerCase().includes(keyword)
    );
  });
});

function calculateSummary(data) {
  summary.value.total = data.length;
  summary.value.daily = data.filter((x) => x.frequency === "daily").length;
  summary.value.weekly = data.filter((x) => x.frequency === "weekly").length;
  summary.value.monthly = data.filter((x) => x.frequency === "monthly").length;
}

async function loadTasks() {
  loading.value = true;
  try {
    const { data } = await axios.get("/api/maintenance/tasks/today");

    items.value = (Array.isArray(data) ? data : (data.data ?? [])).map(
      (item) => ({
        id: item.id,
        task_name: item.task_name,
        asset_name: item.asset?.name ?? "-",
        asset_location: item.asset?.location ?? "-",
        spare_part_name: item.spare_part?.name ?? "-",
        frequency: item.frequency,
        next_due_at: item.next_due_at ?? "-",
        raw: item,
      }),
    );

    calculateSummary(items.value);
  } catch (error) {
    console.error("Gagal mengambil task maintenance", error);
    alert("Gagal mengambil data maintenance");
  } finally {
    loading.value = false;
  }
}

function openChecklist(item) {
  selectedTask.value = item;
  form.value = {
    maintenance_task_id: item.id,
    checked_at: getNowLocal(),
    status: "ok",
    notes: "",
  };
  dialog.value = true;
}

function getNowLocal() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");

  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

async function submitChecklist() {
  if (
    !form.value.maintenance_task_id ||
    !form.value.checked_at ||
    !form.value.status
  ) {
    alert("Task, tanggal cek, dan status wajib diisi");
    return;
  }

  saving.value = true;
  try {
    await axios.post("/api/maintenance-logs", {
      maintenance_task_id: form.value.maintenance_task_id,
      checked_at: form.value.checked_at,
      status: form.value.status,
      notes: form.value.notes,
    });

    alert("Checklist maintenance berhasil disimpan");
    dialog.value = false;
    selectedTask.value = null;
    await loadTasks();
  } catch (error) {
    console.error("Gagal menyimpan checklist", error);
    alert("Gagal menyimpan checklist maintenance");
  } finally {
    saving.value = false;
  }
}

onMounted(() => {
  loadTasks();
});
</script>

<template>
  <div class="maintenance-page">
    <div class="page-header">
      <div>
        <h1 class="page-title">Maintenance</h1>
        <p class="page-subtitle">
          Checklist maintenance harian, mingguan, dan bulanan
        </p>
      </div>
    </div>

    <!-- SUMMARY -->
    <v-row class="mb-4">
      <v-col cols="12" sm="6" md="3">
        <v-card class="summary-card" rounded="xl">
          <v-card-text>
            <div class="summary-label">Total Task</div>
            <div class="summary-value">{{ summary.total }}</div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card class="summary-card" rounded="xl">
          <v-card-text>
            <div class="summary-label">Harian</div>
            <div class="summary-value">{{ summary.daily }}</div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card class="summary-card" rounded="xl">
          <v-card-text>
            <div class="summary-label">Mingguan</div>
            <div class="summary-value">{{ summary.weekly }}</div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card class="summary-card" rounded="xl">
          <v-card-text>
            <div class="summary-label">Bulanan</div>
            <div class="summary-value">{{ summary.monthly }}</div>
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
              label="Cari task / asset / sparepart / lokasi"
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
        <template #item.frequency="{ item }">
          <v-chip
            size="small"
            variant="tonal"
            :color="
              item.frequency === 'daily'
                ? 'primary'
                : item.frequency === 'weekly'
                  ? 'warning'
                  : 'success'
            "
          >
            {{ item.frequency }}
          </v-chip>
        </template>

        <template #item.next_due_at="{ item }">
          <span>{{ item.next_due_at || "-" }}</span>
        </template>

        <template #item.actions="{ item }">
          <v-btn
            color="primary"
            variant="tonal"
            size="small"
            @click="openChecklist(item)"
          >
            <v-icon start size="18">mdi-clipboard-check-outline</v-icon>
            Checklist
          </v-btn>
        </template>

        <template #no-data>
          <div class="py-6 text-medium-emphasis">
            Tidak ada task maintenance
          </div>
        </template>
      </v-data-table>
    </v-card>

    <!-- DIALOG CHECKLIST -->
    <v-dialog v-model="dialog" max-width="720">
      <v-card rounded="xl">
        <v-card-title class="dialog-title">
          Input Checklist Maintenance
        </v-card-title>

        <v-card-text>
          <div v-if="selectedTask" class="selected-info mb-4">
            <div class="info-row">
              <span class="info-label">Task</span>
              <span class="info-value">{{ selectedTask.task_name }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Asset</span>
              <span class="info-value">{{ selectedTask.asset_name }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Lokasi</span>
              <span class="info-value">{{ selectedTask.asset_location }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Sparepart</span>
              <span class="info-value">{{ selectedTask.spare_part_name }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Frekuensi</span>
              <span class="info-value text-capitalize">{{
                selectedTask.frequency
              }}</span>
            </div>
          </div>

          <v-row>
            <v-col cols="12" md="6">
              <v-text-field
                v-model="form.checked_at"
                label="Tanggal Cek"
                type="datetime-local"
                variant="outlined"
                hide-details
              />
            </v-col>

            <v-col cols="12" md="6">
              <v-select
                v-model="form.status"
                label="Status"
                :items="[
                  { title: 'OK', value: 'ok' },
                  { title: 'Perlu Ganti', value: 'need_replacement' },
                  { title: 'Rusak', value: 'damaged' },
                ]"
                item-title="title"
                item-value="value"
                variant="outlined"
                hide-details
              />
            </v-col>

            <v-col cols="12">
              <v-textarea
                v-model="form.notes"
                label="Catatan"
                variant="outlined"
                rows="4"
                hide-details
                placeholder="Contoh: bunyi kasar, baut longgar, perlu penggantian"
              />
            </v-col>
          </v-row>

          <div class="mt-4 note-box">
            Jika status dipilih <b>Rusak</b>, data ini nantinya bisa dipakai
            sebagai dasar laporan kerusakan sparepart.
          </div>
        </v-card-text>

        <v-card-actions class="px-6 pb-5">
          <v-spacer />
          <v-btn variant="text" @click="dialog = false">Batal</v-btn>
          <v-btn color="primary" :loading="saving" @click="submitChecklist">
            Simpan Checklist
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<style scoped>
.maintenance-page {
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

.dialog-title {
  font-size: 20px;
  font-weight: 700;
  padding: 20px 24px 8px;
}

.selected-info {
  border: 1px solid #e5e7eb;
  background: #f9fafb;
  border-radius: 14px;
  padding: 14px 16px;
}

.info-row {
  display: flex;
  gap: 12px;
  margin-bottom: 8px;
  align-items: flex-start;
}

.info-row:last-child {
  margin-bottom: 0;
}

.info-label {
  width: 90px;
  font-size: 13px;
  color: #6b7280;
  flex-shrink: 0;
}

.info-value {
  font-size: 14px;
  font-weight: 600;
  color: #111827;
}

.note-box {
  padding: 12px 14px;
  border-radius: 12px;
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  font-size: 13px;
  color: #1e3a8a;
}
</style>

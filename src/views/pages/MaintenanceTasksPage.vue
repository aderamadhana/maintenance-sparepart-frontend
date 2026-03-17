<script setup>
import { ref, computed, onMounted } from "vue";
import axios from "axios";

const loading = ref(false);
const saving = ref(false);
const dialog = ref(false);
const search = ref("");

const items = ref([]);
const assets = ref([]);
const spareParts = ref([]);

const form = ref({
  id: null,
  asset_id: null,
  spare_part_id: null,
  task_name: "",
  frequency: "daily",
  next_due_at: "",
});

const frequencyOptions = [
  { title: "Harian", value: "daily" },
  { title: "Mingguan", value: "weekly" },
  { title: "Bulanan", value: "monthly" },
];

const headers = [
  { title: "Task", key: "task_name" },
  { title: "Asset", key: "asset_name" },
  { title: "Lokasi", key: "asset_location" },
  { title: "Sparepart", key: "spare_part_name" },
  { title: "Frekuensi", key: "frequency" },
  { title: "Next Due", key: "next_due_at" },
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

function resetForm() {
  form.value = {
    id: null,
    asset_id: null,
    spare_part_id: null,
    task_name: "",
    frequency: "daily",
    next_due_at: "",
  };
}

function openCreate() {
  resetForm();
  dialog.value = true;
}

function openEdit(item) {
  form.value = {
    id: item.id,
    asset_id: item.asset_id,
    spare_part_id: item.spare_part_id,
    task_name: item.task_name,
    frequency: item.frequency,
    next_due_at: item.next_due_at || "",
  };
  dialog.value = true;
}

async function loadAssets() {
  const { data } = await axios.get("/api/assets");
  assets.value = Array.isArray(data) ? data : (data.data ?? []);
}

async function loadSpareParts() {
  const { data } = await axios.get("/api/spare-parts");
  spareParts.value = Array.isArray(data) ? data : (data.data ?? []);
}

async function loadTasks() {
  loading.value = true;
  try {
    const { data } = await axios.get("/api/maintenance-tasks");
    const rows = Array.isArray(data) ? data : (data.data ?? []);

    items.value = rows.map((item) => ({
      id: item.id,
      asset_id: item.asset_id,
      spare_part_id: item.spare_part_id,
      task_name: item.task_name,
      frequency: item.frequency,
      next_due_at: item.next_due_at,
      asset_name: item.asset?.name ?? "-",
      asset_location: item.asset?.location ?? "-",
      spare_part_name: item.spare_part?.name ?? "-",
    }));
  } catch (error) {
    console.error("Gagal mengambil maintenance task", error);
    alert("Gagal mengambil data maintenance task");
  } finally {
    loading.value = false;
  }
}

async function saveTask() {
  if (
    !form.value.asset_id ||
    !form.value.spare_part_id ||
    !form.value.task_name ||
    !form.value.frequency
  ) {
    alert("Asset, sparepart, nama task, dan frekuensi wajib diisi");
    return;
  }

  saving.value = true;

  try {
    const payload = {
      asset_id: form.value.asset_id,
      spare_part_id: form.value.spare_part_id,
      task_name: form.value.task_name,
      frequency: form.value.frequency,
      next_due_at: form.value.next_due_at || null,
    };

    if (form.value.id) {
      await axios.put(`/api/maintenance-tasks/${form.value.id}`, payload);
      alert("Maintenance task berhasil diupdate");
    } else {
      await axios.post("/api/maintenance-tasks", payload);
      alert("Maintenance task berhasil ditambahkan");
    }

    dialog.value = false;
    resetForm();
    await loadTasks();
  } catch (error) {
    console.error("Gagal menyimpan maintenance task", error);
    alert("Gagal menyimpan maintenance task");
  } finally {
    saving.value = false;
  }
}

async function deleteTask(item) {
  const ok = confirm(`Hapus task "${item.task_name}"?`);
  if (!ok) return;

  try {
    await axios.delete(`/api/maintenance-tasks/${item.id}`);
    alert("Maintenance task berhasil dihapus");
    await loadTasks();
  } catch (error) {
    console.error("Gagal menghapus maintenance task", error);
    alert("Gagal menghapus maintenance task");
  }
}

function frequencyLabel(value) {
  if (value === "daily") return "Harian";
  if (value === "weekly") return "Mingguan";
  if (value === "monthly") return "Bulanan";
  return value;
}

onMounted(async () => {
  try {
    await Promise.all([loadAssets(), loadSpareParts(), loadTasks()]);
  } catch (error) {
    console.error(error);
    alert("Gagal memuat data master");
  }
});
</script>

<template>
  <div class="maintenance-tasks-page">
    <div class="page-header">
      <div>
        <h1 class="page-title">Maintenance Tasks</h1>
        <p class="page-subtitle">
          Kelola jadwal maintenance harian, mingguan, dan bulanan
        </p>
      </div>

      <v-btn color="primary" class="add-btn" @click="openCreate">
        <v-icon start>mdi-plus</v-icon>
        Tambah Task
      </v-btn>
    </div>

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
            {{ frequencyLabel(item.frequency) }}
          </v-chip>
        </template>

        <template #item.next_due_at="{ item }">
          <span>{{ item.next_due_at || "-" }}</span>
        </template>

        <template #item.actions="{ item }">
          <div class="d-flex justify-center ga-2">
            <v-btn
              size="small"
              variant="tonal"
              color="warning"
              @click="openEdit(item)"
            >
              <v-icon size="18">mdi-pencil</v-icon>
            </v-btn>

            <v-btn
              size="small"
              variant="tonal"
              color="error"
              @click="deleteTask(item)"
            >
              <v-icon size="18">mdi-delete</v-icon>
            </v-btn>
          </div>
        </template>

        <template #no-data>
          <div class="py-6 text-medium-emphasis">
            Belum ada maintenance task
          </div>
        </template>
      </v-data-table>
    </v-card>

    <v-dialog v-model="dialog" max-width="760">
      <v-card rounded="xl">
        <v-card-title class="dialog-title">
          {{ form.id ? "Edit Maintenance Task" : "Tambah Maintenance Task" }}
        </v-card-title>

        <v-card-text>
          <v-row>
            <v-col cols="12" md="6">
              <v-select
                v-model="form.asset_id"
                :items="assets"
                item-title="name"
                item-value="id"
                label="Asset"
                variant="outlined"
                hide-details
              />
            </v-col>

            <v-col cols="12" md="6">
              <v-select
                v-model="form.spare_part_id"
                :items="spareParts"
                item-title="name"
                item-value="id"
                label="Sparepart"
                variant="outlined"
                hide-details
              />
            </v-col>

            <v-col cols="12">
              <v-text-field
                v-model="form.task_name"
                label="Nama Task"
                variant="outlined"
                hide-details
                placeholder="Contoh: Cek Bearing Mesin Filling A"
              />
            </v-col>

            <v-col cols="12" md="6">
              <v-select
                v-model="form.frequency"
                :items="frequencyOptions"
                item-title="title"
                item-value="value"
                label="Frekuensi"
                variant="outlined"
                hide-details
              />
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field
                v-model="form.next_due_at"
                type="date"
                label="Tanggal Maintenance"
                variant="outlined"
                hide-details
              />
            </v-col>
          </v-row>

          <div class="mt-4 note-box">
            Task dengan <b>next due date hari ini atau lewat</b> akan muncul di
            halaman <b>Maintenance Hari Ini</b>.
          </div>
        </v-card-text>

        <v-card-actions class="px-6 pb-5">
          <v-spacer />
          <v-btn variant="text" @click="dialog = false">Batal</v-btn>
          <v-btn color="primary" :loading="saving" @click="saveTask">
            Simpan
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<style scoped>
.maintenance-tasks-page {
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

.add-btn {
  border-radius: 12px;
  text-transform: none;
  font-weight: 600;
}

.filter-card,
.table-card {
  border: 1px solid #e5e7eb;
  box-shadow: none;
}

.dialog-title {
  font-size: 20px;
  font-weight: 700;
  padding: 20px 24px 8px;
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

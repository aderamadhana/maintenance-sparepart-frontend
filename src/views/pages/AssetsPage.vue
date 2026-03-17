<script setup>
import { ref, computed, onMounted } from "vue";
import axios from "axios";

const loading = ref(false);
const saving = ref(false);
const dialog = ref(false);
const search = ref("");
const items = ref([]);

const form = ref({
  id: null,
  code: "",
  name: "",
  location: "",
  description: "",
});

const headers = [
  { title: "Kode", key: "code" },
  { title: "Nama Asset", key: "name" },
  { title: "Lokasi", key: "location" },
  { title: "Deskripsi", key: "description" },
  { title: "Aksi", key: "actions", sortable: false, align: "center" },
];

const filteredItems = computed(() => {
  const keyword = search.value.toLowerCase().trim();

  if (!keyword) return items.value;

  return items.value.filter((item) => {
    return (
      item.code?.toLowerCase().includes(keyword) ||
      item.name?.toLowerCase().includes(keyword) ||
      item.location?.toLowerCase().includes(keyword) ||
      item.description?.toLowerCase().includes(keyword)
    );
  });
});

function resetForm() {
  form.value = {
    id: null,
    code: "",
    name: "",
    location: "",
    description: "",
  };
}

function openCreate() {
  resetForm();
  dialog.value = true;
}

function openEdit(item) {
  form.value = {
    id: item.id,
    code: item.code ?? "",
    name: item.name ?? "",
    location: item.location ?? "",
    description: item.description ?? "",
  };
  dialog.value = true;
}

async function loadAssets() {
  loading.value = true;
  try {
    const { data } = await axios.get("/api/assets");
    items.value = Array.isArray(data) ? data : (data.data ?? []);
  } catch (error) {
    console.error("Gagal load asset", error);
    alert("Gagal mengambil data asset");
  } finally {
    loading.value = false;
  }
}

async function saveAsset() {
  if (!form.value.code || !form.value.name || !form.value.location) {
    alert("Kode, nama asset, dan lokasi wajib diisi");
    return;
  }

  saving.value = true;

  try {
    const payload = {
      code: form.value.code,
      name: form.value.name,
      location: form.value.location,
      description: form.value.description,
    };

    if (form.value.id) {
      await axios.put(`/api/assets/${form.value.id}`, payload);
      alert("Asset berhasil diupdate");
    } else {
      await axios.post("/api/assets", payload);
      alert("Asset berhasil ditambahkan");
    }

    dialog.value = false;
    resetForm();
    await loadAssets();
  } catch (error) {
    console.error("Gagal simpan asset", error);
    alert("Gagal menyimpan asset");
  } finally {
    saving.value = false;
  }
}

async function deleteAsset(item) {
  const ok = confirm(`Hapus asset "${item.name}"?`);
  if (!ok) return;

  try {
    await axios.delete(`/api/assets/${item.id}`);
    alert("Asset berhasil dihapus");
    await loadAssets();
  } catch (error) {
    console.error("Gagal hapus asset", error);
    alert("Gagal menghapus asset");
  }
}

onMounted(() => {
  loadAssets();
});
</script>

<template>
  <div class="assets-page">
    <div class="page-header">
      <div>
        <h1 class="page-title">Master Asset</h1>
        <p class="page-subtitle">
          Kelola data unit, mesin, dan lokasi asset untuk maintenance
        </p>
      </div>

      <v-btn color="primary" class="add-btn" @click="openCreate">
        <v-icon start>mdi-plus</v-icon>
        Tambah Asset
      </v-btn>
    </div>

    <v-card class="filter-card mb-4" rounded="xl">
      <v-card-text>
        <v-row>
          <v-col cols="12" md="6">
            <v-text-field
              v-model="search"
              label="Cari kode / nama / lokasi"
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
        class="asset-table"
      >
        <template #item.description="{ item }">
          <span>{{ item.description || "-" }}</span>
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
              @click="deleteAsset(item)"
            >
              <v-icon size="18">mdi-delete</v-icon>
            </v-btn>
          </div>
        </template>

        <template #no-data>
          <div class="py-6 text-medium-emphasis">Belum ada data asset</div>
        </template>
      </v-data-table>
    </v-card>

    <v-dialog v-model="dialog" max-width="700">
      <v-card rounded="xl">
        <v-card-title class="dialog-title">
          {{ form.id ? "Edit Asset" : "Tambah Asset" }}
        </v-card-title>

        <v-card-text>
          <v-row>
            <v-col cols="12" md="6">
              <v-text-field
                v-model="form.code"
                label="Kode Asset"
                variant="outlined"
                hide-details
              />
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field
                v-model="form.name"
                label="Nama Asset"
                variant="outlined"
                hide-details
              />
            </v-col>

            <v-col cols="12">
              <v-text-field
                v-model="form.location"
                label="Lokasi"
                variant="outlined"
                hide-details
              />
            </v-col>

            <v-col cols="12">
              <v-textarea
                v-model="form.description"
                label="Deskripsi"
                variant="outlined"
                rows="3"
                hide-details
              />
            </v-col>
          </v-row>
        </v-card-text>

        <v-card-actions class="px-6 pb-5">
          <v-spacer />
          <v-btn variant="text" @click="dialog = false">Batal</v-btn>
          <v-btn color="primary" :loading="saving" @click="saveAsset">
            Simpan
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<style scoped>
.assets-page {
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
</style>

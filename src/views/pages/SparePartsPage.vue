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
  unit: "pcs",
  minimum_stock: 0,
});

const headers = [
  { title: "Kode", key: "code" },
  { title: "Nama Sparepart", key: "name" },
  { title: "Satuan", key: "unit" },
  { title: "Minimum Stock", key: "minimum_stock" },
  { title: "Aksi", key: "actions", sortable: false, align: "center" },
];

const filteredItems = computed(() => {
  const keyword = search.value.toLowerCase().trim();

  if (!keyword) return items.value;

  return items.value.filter((item) => {
    return (
      item.code?.toLowerCase().includes(keyword) ||
      item.name?.toLowerCase().includes(keyword) ||
      item.unit?.toLowerCase().includes(keyword) ||
      String(item.minimum_stock).includes(keyword)
    );
  });
});

function resetForm() {
  form.value = {
    id: null,
    code: "",
    name: "",
    unit: "pcs",
    minimum_stock: 0,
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
    unit: item.unit ?? "pcs",
    minimum_stock: item.minimum_stock ?? 0,
  };
  dialog.value = true;
}

async function loadSpareParts() {
  loading.value = true;
  try {
    const { data } = await axios.get("/api/spare-parts");
    items.value = Array.isArray(data) ? data : (data.data ?? []);
  } catch (error) {
    console.error("Gagal mengambil data sparepart", error);
    alert("Gagal mengambil data sparepart");
  } finally {
    loading.value = false;
  }
}

async function saveSparePart() {
  if (!form.value.code || !form.value.name || !form.value.unit) {
    alert("Kode, nama sparepart, dan satuan wajib diisi");
    return;
  }

  saving.value = true;

  try {
    const payload = {
      code: form.value.code,
      name: form.value.name,
      unit: form.value.unit,
      minimum_stock: Number(form.value.minimum_stock) || 0,
    };

    if (form.value.id) {
      await axios.put(`/api/spare-parts/${form.value.id}`, payload);
      alert("Sparepart berhasil diupdate");
    } else {
      await axios.post("/api/spare-parts", payload);
      alert("Sparepart berhasil ditambahkan");
    }

    dialog.value = false;
    resetForm();
    await loadSpareParts();
  } catch (error) {
    console.error("Gagal menyimpan sparepart", error);
    alert("Gagal menyimpan sparepart");
  } finally {
    saving.value = false;
  }
}

async function deleteSparePart(item) {
  const ok = confirm(`Hapus sparepart "${item.name}"?`);
  if (!ok) return;

  try {
    await axios.delete(`/api/spare-parts/${item.id}`);
    alert("Sparepart berhasil dihapus");
    await loadSpareParts();
  } catch (error) {
    console.error("Gagal menghapus sparepart", error);
    alert("Gagal menghapus sparepart");
  }
}

onMounted(() => {
  loadSpareParts();
});
</script>

<template>
  <div class="spare-parts-page">
    <div class="page-header">
      <div>
        <h1 class="page-title">Master Sparepart</h1>
        <p class="page-subtitle">
          Kelola data sparepart untuk kebutuhan maintenance
        </p>
      </div>

      <v-btn color="primary" class="add-btn" @click="openCreate">
        <v-icon start>mdi-plus</v-icon>
        Tambah Sparepart
      </v-btn>
    </div>

    <v-card class="filter-card mb-4" rounded="xl">
      <v-card-text>
        <v-row>
          <v-col cols="12" md="6">
            <v-text-field
              v-model="search"
              label="Cari kode / nama / satuan"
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
        <template #item.minimum_stock="{ item }">
          <span>{{ item.minimum_stock ?? 0 }}</span>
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
              @click="deleteSparePart(item)"
            >
              <v-icon size="18">mdi-delete</v-icon>
            </v-btn>
          </div>
        </template>

        <template #no-data>
          <div class="py-6 text-medium-emphasis">Belum ada data sparepart</div>
        </template>
      </v-data-table>
    </v-card>

    <v-dialog v-model="dialog" max-width="700">
      <v-card rounded="xl">
        <v-card-title class="dialog-title">
          {{ form.id ? "Edit Sparepart" : "Tambah Sparepart" }}
        </v-card-title>

        <v-card-text>
          <v-row>
            <v-col cols="12" md="6">
              <v-text-field
                v-model="form.code"
                label="Kode Sparepart"
                variant="outlined"
                hide-details
              />
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field
                v-model="form.name"
                label="Nama Sparepart"
                variant="outlined"
                hide-details
              />
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field
                v-model="form.unit"
                label="Satuan"
                variant="outlined"
                hide-details
              />
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field
                v-model="form.minimum_stock"
                label="Minimum Stock"
                type="number"
                variant="outlined"
                hide-details
                min="0"
              />
            </v-col>
          </v-row>
        </v-card-text>

        <v-card-actions class="px-6 pb-5">
          <v-spacer />
          <v-btn variant="text" @click="dialog = false">Batal</v-btn>
          <v-btn color="primary" :loading="saving" @click="saveSparePart">
            Simpan
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<style scoped>
.spare-parts-page {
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

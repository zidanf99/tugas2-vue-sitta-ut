new Vue({
    el: '#app',
    data: {
        // Dummy data terintegrasi langsung ke state local komponen agar modular
        upbjjList: ["Jakarta", "Surabaya", "Makassar", "Padang", "Denpasar"],
        kategoriList: ["MK Wajib", "MK Pilihan", "Praktikum", "Problem-Based"],
        stok: [
            { kode: "EKMA4116", judul: "Pengantar Manajemen", kategori: "MK Wajib", upbjj: "Jakarta", lokasiRak: "R1-A3", harga: 65000, qty: 28, safety: 20, catatanHTML: "<em>Edisi 2024, cetak ulang</em>" },
            { kode: "EKMA4115", judul: "Pengantar Akuntansi", kategori: "MK Wajib", upbjj: "Jakarta", lokasiRak: "R1-A4", harga: 60000, qty: 7, safety: 15, catatanHTML: "<strong>Cover baru</strong>" },
            { kode: "BIOL4201", judul: "Biologi Umum (Praktikum)", kategori: "Praktikum", upbjj: "Surabaya", lokasiRak: "R3-B2", harga: 80000, qty: 12, safety: 10, catatanHTML: "Butuh <u>pendingin</u> untuk kit basah" },
            { kode: "FISIP4001", judul: "Dasar-Dasar Sosiologi", kategori: "MK Pilihan", upbjj: "Makassar", lokasiRak: "R2-C1", harga: 55000, qty: 2, safety: 8, catatanHTML: "Stok <i>menipis</i>, prioritaskan reorder" }
        ],
        // State Filter & Sorting
        filterUPBJJ: '',
        filterKategori: '',
        filterReorderOnly: false,
        sortBy: 'judul',
        
        // State Form Tambah Data
        formTambah: { kode: '', judul: '', kategori: '', upbjj: '', lokasiRak: '', harga: 0, qty: 0, safety: 0 },
        
        // State Form Edit Data
        formEdit: { indexTarget: null, isEditing: false, judul: '', qty: 0, safety: 0, catatanHTML: '' }
    },
    computed: {
        // Computed memproses modifikasi display tanpa memicu penulisan ulang database utama
        filteredAndSortedStok() {
            let dataHasil = [...this.stok];

            // 1. Jalankan Filter UPBJJ
            if (this.filterUPBJJ) {
                dataHasil = dataHasil.filter(item => item.upbjj === this.filterUPBJJ);
            } else {
                // Konvensi Dependent option: Jika UPBJJ dihapus, filter kategori otomatis dibersihkan
                this.clearKategoriFilter();
            }

            // 2. Jalankan Filter Kategori (Hanya valid jika UPBJJ aktif)
            if (this.filterUPBJJ && this.filterKategori) {
                dataHasil = dataHasil.filter(item => item.kategori === this.filterKategori);
            }

            // 3. Jalankan Filter Batas Kritis Pengadaan Ulang (Reorder)
            if (this.filterReorderOnly) {
                dataHasil = dataHasil.filter(item => item.qty < item.safety || item.qty === 0);
            }

            // 4. Jalankan Pengurutan Data (Sorting)
            dataHasil.sort((a, b) => {
                if (this.sortBy === 'qty' || this.sortBy === 'harga') {
                    return a[this.sortBy] - b[b.sortBy];
                } else {
                    return a.judul.localeCompare(b.judul);
                }
            });

            return dataHasil;
        },
        // Validasi tombol simpan tambah data
        isFormTambahValid() {
            return this.formTambah.kode.trim() !== '' &&
                   this.formTambah.judul.trim() !== '' &&
                   this.formTambah.kategori !== '' &&
                   this.formTambah.upbjj !== '' &&
                   this.formTambah.lokasiRak.trim() !== '';
        }
    },
    methods: {
        clearKategoriFilter() {
            this.filterKategori = '';
        },
        resetFilters() {
            this.filterUPBJJ = '';
            this.filterKategori = '';
            this.filterReorderOnly = false;
            this.sortBy = 'judul';
        },
        tambahBahanAjar() {
            if (!this.isFormTambahValid) return;
            
            // Tambah default html catatan kosong agar konsisten
            const dataBaru = { ...this.formTambah, catatanHTML: '<span>-</span>' };
            this.stok.push(dataBaru);
            
            // Reset form input isi ke semula
            this.formTambah = { kode: '', judul: '', kategori: '', upbjj: '', lokasiRak: '', harga: 0, qty: 0, safety: 0 };
            alert("Data bahan ajar baru berhasil ditambahkan!");
        },
        pilihEdit(item) {
            const indexOriginal = this.stok.findIndex(s => s.kode === item.kode);
            this.formEdit.indexTarget = indexOriginal;
            this.formEdit.judul = item.judul;
            this.formEdit.qty = item.qty;
            this.formEdit.safety = item.safety;
            this.formEdit.catatanHTML = item.catatanHTML;
            this.formEdit.isEditing = true;
        },
        simpanEdit() {
            let idx = this.formEdit.indexTarget;
            if (idx !== null && idx >= 0) {
                this.stok[idx].qty = this.formEdit.qty;
                this.stok[idx].safety = this.formEdit.safety;
                this.stok[idx].catatanHTML = this.formEdit.catatanHTML;
                this.formEdit.isEditing = false;
                alert("Stok berhasil di-update!");
            }
        }
    }
});
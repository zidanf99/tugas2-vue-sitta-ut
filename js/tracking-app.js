new Vue({
    el: '#app',
    data: {
        pengirimanList: [
            { kode: "REG", nama: "JNE Regular (3-5 hari)" },
            { kode: "EXP", nama: "JNE Express (1-2 hari)" }
        ],
        paket: [
            { kode: "PAKET-UT-001", nama: "PAKET IPS Dasar", isi: ["EKMA4116","EKMA4115"], harga: 120000 },
            { kode: "PAKET-UT-002", nama: "PAKET IPA Dasar", isi: ["BIOL4201","FISIP4001"], harga: 140000 }
        ],
        listTracking: {
            "DO2025-001": {
                nim: "123456789",
                nama: "Rina Wulandari",
                status: "Dalam Perjalanan",
                ekspedisi: "JNE Regular (3-5 hari)",
                tanggalKirim: "2025-08-25",
                paket: "PAKET-UT-001",
                total: 120000
            }
        },
        // State Penampung input Form Pembuatan DO Baru
        formDO: {
            nim: '',
            nama: '',
            ekspedisi: '',
            paketKode: '',
            tanggalKirim: '',
            total: 0
        },
        detailIsiPaket: [] // Menyimpan detail isi buku dalam paket secara reaktif
    },
    computed: {
        // Otomatisasi Penomoran DO: Generate DO + Tahun + Sequence Incremental
        generateNomorDO() {
            const tahunSekarang = new Date().getFullYear();
            const totalData = Object.keys(this.listTracking).length;
            const sequenceNumber = String(totalData + 1).padStart(3, '0');
            return `DO${tahunSekarang}-${sequenceNumber}`;
        },
        isFormDOUtamaValid() {
            return this.formDO.nim.trim().length >= 9 &&
                   this.formDO.nama.trim() !== '' &&
                   this.formDO.ekspedisi !== '' &&
                   this.formDO.paketKode !== '';
        }
    },
    watch: {
        // WATCHER 1: Mengamati pilihan kode paket bahan ajar
        'formDO.paketKode'(newKode) {
            if (newKode) {
                // Temukan object paket yang sesuai
                const paketTerpilih = this.paket.find(p => p.kode === newKode);
                if (paketTerpilih) {
                    this.detailIsiPaket = paketTerpilih.isi; // Update info buku di bawah select
                    this.formDO.total = paketTerpilih.harga; // Sinkronisasi otomatis total harga
                }
            } else {
                this.detailIsiPaket = [];
                this.formDO.total = 0;
            }
        },

        // WATCHER 2: Mengamati perubahan input Tanggal Kirim
        'formDO.tanggalKirim'(newDate) {
            // Sesuai instruksi soal: jika dikosongkan secara tidak sengaja, otomatis set local time saat ini
            if (!newDate || newDate === '') {
                const hariIni = new Date();
                const yyyy = hariIni.getFullYear();
                const mm = String(hariIni.getMonth() + 1).padStart(2, '0');
                const dd = String(hariIni.getDate()).padStart(2, '0');
                this.formDO.tanggalKirim = `${yyyy}-${mm}-${dd}`;
            }
        }
    },
    mounted() {
        // Inisialisasi awal tanggal kirim otomatis ke waktu server lokal hari ini saat load pertama kali
        const hariIni = new Date();
        const yyyy = hariIni.getFullYear();
        const mm = String(hariIni.getMonth() + 1).padStart(2, '0');
        const dd = String(hariIni.getDate()).padStart(2, '0');
        this.formDO.tanggalKirim = `${yyyy}-${mm}-${dd}`;
    },
    methods: {
        submitDO() {
            if (!this.isFormDOUtamaValid) return;

            const nomorDOBaru = this.generateNomorDO;
            
            // Push objek baru ke list tracking map
            this.$set(this.listTracking, nomorDOBaru, {
                nim: this.formDO.nim,
                nama: this.formDO.nama,
                status: "Diproses di Gudang UT",
                ekspedisi: this.formDO.ekspedisi,
                tanggalKirim: this.formDO.tanggalKirim,
                paket: this.formDO.paketKode,
                total: this.formDO.total
            });

            // Reset input form
            this.formDO.nim = '';
            this.formDO.nama = '';
            this.formDO.ekspedisi = '';
            this.formDO.paketKode = '';
            
            alert(`Delivery Order ${nomorDOBaru} Berhasil Diproses!`);
        }
    }
});
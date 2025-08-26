<template>
  <div>
    <v-container>
      <v-row dense v-if="bookings.length > 0">
        <v-col v-for="booking in bookings" :key="booking.id" cols="6">
          <v-card rounded="xl" elevation="2" :disabled="booking.status === 'UNAVAILABLE'"
            @click="toOrderProduct(booking)">
            <v-card-text class="d-flex justify-center">
              <v-icon size="128" color="primary">mdi-table-chair</v-icon>
            </v-card-text>
            <div class="d-flex justify-center pb-3">
              <h3>ໂຕະ {{ booking.table.tableNumber }}</h3>
            </div>
          </v-card>
        </v-col>
      </v-row>

      <v-row dense v-else>
        <v-col v-for="table in tables" :key="table.id" cols="6">
          <v-card rounded="xl" elevation="2" :disabled="table.status !== 'AVAILABLE'"
            @click="table.status === 'AVAILABLE' && openDialog(table)">
            <v-card-text class="d-flex justify-center">
              <v-icon size="128" color="primary">mdi-table-chair</v-icon>
            </v-card-text>
            <div class="d-flex justify-center pb-3">
              <h3>ໂຕະ {{ table.tableNumber }}</h3>
            </div>
            <!-- <div v-if="table.status !== 'AVAILABLE'" class="text-center pb-2" style="color: #d32f2f;">
                <v-chip color="error" size="small" variant="elevated">
                  ໂຕະນີ້ຖືກຈອງແລ້ວ
                </v-chip>
              </div> -->
          </v-card>
        </v-col>
      </v-row>
    </v-container>
    <v-dialog v-model="dialog" max-width="600">
      <v-card>
        <v-card-title>
          <span>ຈອງໂຕະ</span>
        </v-card-title>
        <v-card-text>
          <!-- change booking date and time to dialog choose date and time -->
          <v-dialog v-model="dialogDate" max-width="600">
            <v-card>
              <v-card-title>
                <span>ເລືອກວັນທີ</span>
              </v-card-title>
              <v-card-text class="d-flex justify-center">
                <v-date-picker v-model="bookingDate" :allowed-dates="allowedDates" :min="todayString"></v-date-picker>
              </v-card-text>
              <v-card-actions>
                <v-spacer></v-spacer>
                <v-btn color="primary" @click="dialogDate = false">ຍົກເລີກ</v-btn>
              </v-card-actions>
            </v-card>
          </v-dialog>
          <v-text-field filled v-model="bookingDate" label="ວັນທີ" @click="dialogDate = true"
            type="date"></v-text-field>
          <v-dialog v-model="dialogTime" max-width="600">
            <v-card>
              <v-card-title>
                <span>ເລືອກເວລາ</span>
              </v-card-title>
              <v-card-text class="d-flex justify-center">
                <v-time-picker v-model="bookingTime"></v-time-picker>
              </v-card-text>
              <v-card-actions>
                <v-spacer></v-spacer>
                <v-btn color="primary" @click="dialogTime = false">ຍົກເລີກ</v-btn>
              </v-card-actions>
            </v-card>
          </v-dialog>
          <v-text-field filled v-model="bookingTime" label="ເວລາ" @click="dialogTime = true" type="time"></v-text-field>
          <v-textarea filled v-model="specialRequests" label="ຄຳອະທີບາຍ" type="text"></v-textarea>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="red" outlined @click="dialog = false" elevation="0"> <v-icon size="20"
              class="mr-2">mdi-close</v-icon> ຍົກເລີກ</v-btn>
          <v-btn color="primary" @click="bookingTable" elevation="0"> <v-icon size="20"
              class="mr-2">mdi-content-save</v-icon> ຈອງໂຕະ</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="invalidDateDialog" max-width="350">
      <v-card>
        <v-card-title class="d-flex justify-center" style="color:#d32f2f; padding: 16px 0; font-family: 'Roboto', sans-serif; font-size: 30px; font-weight: bold; text-align: center;">
          <v-icon color="error" class="mr-2" v-animate="{ animation: 'pulse', duration: 1000 }">mdi-error</v-icon>
          ຈອງວັນທີ່ຜ່ານມາບໍ່ໄດ້
        </v-card-title>
        <v-card-text class="text-center" style="font-size:1.1rem;">
          ກະລຸນາເລືອກວັນທີ່ປັດຈຸບັນ<br>
          <v-icon color="primary" size="36" class="mt-2">mdi-calendar</v-icon>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="primary" block @click="invalidDateDialog = false">ຕົກລົງ</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>
<script>
export default {
  name: 'IndexPage',
  layout: 'Default',
  middleware: 'auth',
  data() {
    return {
      tables: [],
      dialog: false,
      table: null,
      bookingDate: '',
      bookingTime: '',
      dialogDate: false,
      dialogTime: false,
      specialRequests: '',
      bookings: [],
      invalidDateDialog: false // เพิ่มตัวแปรนี้
    }
  },
  mounted() {
    this.getTable()
    this.getBooking()
    const bookingId = this.$cookies.get('bookingId')
    const tableId = this.$cookies.get('tableId')
    if (bookingId && tableId) {
      this.$router.push('/product')
    }
  },
  computed: {
    todayString() {
      // คืนค่าเป็น 'YYYY-MM-DD' ของวันนี้
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const dd = String(today.getDate()).padStart(2, '0');
      return `${yyyy}-${mm}-${dd}`;
    }
  },
  methods: {

    toOrderProduct(booking) {
      this.$cookies.set('tableId', booking.table.id)
      this.$cookies.set('bookingId', booking.id)
      this.$router.push('/product')
    },

    getBooking() {
      try {

        const id = this.$cookies.get('id')

        this.$axios.get('/bookings?customerId=' + id + '&status=CONFIRMED')
          .then(res => {
            //   console.log(res.data.bookings);
            this.bookings = res.data.bookings
          })
          .catch(error => {
            console.log(error);
          })
      } catch (error) {
        console.log(error);
      }
    },

    getTable() {
      try {
        this.$axios.get('/tables')
          .then(res => {
            // console.log(res.data);
            this.tables = res.data
          })
          .catch(error => {
            console.log(error);
          })
      } catch (error) {
        console.log(error);
      }
    },
    bookingTable() {
      try {
        const today = new Date();
        const selectedDate = new Date(this.bookingDate);

        today.setHours(0, 0, 0, 0);
        selectedDate.setHours(0, 0, 0, 0);

        if (selectedDate < today) {
          this.invalidDateDialog = true; // เปิด dialog
          return;
        }

        const data = {
          tableId: this.table.id,
          customerId: this.$cookies.get('id'),
          bookingDate: this.bookingDate,
          bookingTime: this.bookingTime,
          specialRequests: this.specialRequests,
          partySize: 4
        };

        this.$axios.post('/bookings', data)
          .then(res => {
            console.log(res.data);
            this.dialog = false;
          })
          .catch(error => {
            console.log(error);
          });
      } catch (error) {
        console.log(error);
      }
    },
    openDialog(table) {
      this.dialog = true
      this.table = table
    },
    allowedDates(date) {
      // date เป็น string 'YYYY-MM-DD'
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const selected = new Date(date);
      selected.setHours(0, 0, 0, 0);
      return selected >= today;
    }
    // logout() {
    //   try {
    //     this.$cookies.remove('token')
    //     this.$router.push('/login')
    //   } catch (error) {
    //     console.log(error)
    //   }
    // }
  }
}
</script>
<template>
  <div>
    <v-container class="pb-4">
      <v-tabs
        v-model="tab"
        background-color="primary"
        dark
        grow
        slider-color="red"
      >
        <v-tab> <v-icon size="24" color="white" class="mr-2">mdi-calendar-blank</v-icon> ການຈອງ</v-tab>
        <v-tab> <v-icon size="24" color="white" class="mr-2">mdi-calendar-blank</v-icon>ປະຫັວດການຈອງ</v-tab>
      </v-tabs>
      <v-tabs-items v-model="tab" class="mt-4">
        <v-tab-item>
         <BookingPending :bookings="bookingsPending"/>
         <BookingConfirm :bookings="bookingsConfirmed"/>
        </v-tab-item>
        <v-tab-item>
          <BookingComplete :bookings="bookingsHistory"/>
        </v-tab-item>
      </v-tabs-items>
    </v-container>
  </div>
</template>

<script>
import { formatMoney, formatDate } from '@/utils/useFormat';
export default {
  data() {
    return {
      tab: null,
      bookingsPending: [],
      bookingsConfirmed: [],
      bookingsHistory: [],
    };
  },
  mounted() {
    const customerId = this.$cookies.get('id');
    if (!customerId) {
      this.$router.push('/login');
      return;
    }
    this.getBookingPendingAndConfirmed();
    this.getBookingHistory();
  },
  methods: {
    formatMoney,
    formatDate,
    getBookingPendingAndConfirmed() {
      const customerId = this.$cookies.get('id');
      if (!customerId) return;
      // ดึงทั้ง PENDING และ CONFIRMED แล้วรวมกัน
      Promise.all([
        this.$axios.get(`/bookings?customerId=${customerId}&status=PENDING`),
        this.$axios.get(`/bookings?customerId=${customerId}&status=CONFIRMED`)
      ]).then(([pendingRes, confirmedRes]) => {
        const pending = pendingRes.data.bookings || pendingRes.data.data || [];
        const confirmed = confirmedRes.data.bookings || confirmedRes.data.data || [];
        this.bookingsPending = [...pending, ...confirmed];
        this.bookingsConfirmed = confirmed;
      }).catch(error => {
        console.log(error);
      });
    },
    getBookingHistory() {
      const customerId = this.$cookies.get('id');
      if (!customerId) return;
      this.$axios.get(`/bookings?customerId=${customerId}&status=COMPLETED`)
        .then(res => {
          this.bookingsHistory = res.data.bookings || res.data.data || [];
        })
        .catch(error => {
          console.log(error);
        });
    },
    getStatusColor(status) {
      if (status === 'Pending') {
        return 'warning';
      } else if (status === 'Confirmed') {
        return 'success';
      } else {
        return 'error';
      }
    },
    confirmBooking(tableId) {
      // Add logic to confirm booking
    },
    cancelBooking(tableId) {
      // Add logic to cancel booking
    }
  }
};
</script>

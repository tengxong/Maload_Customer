<template>
      <v-card  elevation="2"  style="margin-top: 200px; margin-left: 20px; margin-right: 20px;">
        <div class="text-center mb-4">
          <v-icon color="primary" size="48">mdi-account-circle</v-icon>
          <h2 class=" font-weight-bold mt-2">ເຂົ້າສູ່ລະບົບ</h2>
        </div>
  
        <v-card-text>
          <v-text-field
            outlined
            type="phone"
            v-model="phone"
            placeholder="ເບິໂທ"
            prepend-inner-icon="mdi-phone"
          ></v-text-field>
  
          <v-text-field
            outlined
            type="password"
            v-model="password"
            placeholder="ລະຫັດຜ່ານ"
            prepend-inner-icon="mdi-lock"
          ></v-text-field>
  
          <!-- <div class="text-right mt-2 mb-4">
            <a href="#" class="  text-primary">ລຶບລະຫັດຜ່ານ?</a>
          </div> -->
  
          <v-btn color="primary" @click="login" block dark>ເຂົ້າສູ່ລະບົບ</v-btn>
        </v-card-text>
  
        <v-card-actions class="justify-center">
          <span >ຖ້າທ່ານຍັງບໍ່ມີບັນຊີ?</span>
          <v-btn text color="primary" class="ml-1" @click="goToRegister">ລົງທະບຽນ</v-btn>
        </v-card-actions>
        <div class="d-flex justify-center my-4">
          <v-btn color="red" text class="ml-1" @click="backToHome">ກັບຄືນ</v-btn>
        </div>
      </v-card>
    </template>
  
  <script>
  export default {
    name: 'Login',
    layout: 'Empty',
    middleware: 'unAuth',
    data() {
      return {
        // phone: '02079929556',
        phone: '02078849378',
        password: '123'
      }
    },
    methods: {
      login() {
        try {
         this.$axios.post('/customer-signin', {
           phone: this.phone,
           password: this.password
         })
         .then(res => {
          //  console.log(res.data.customer);
          //  save customer to cookies
          this.$cookies.set('id', res.data.customer.id);
          this.$cookies.set('phone', res.data.customer.phone);
          this.$cookies.set('name', res.data.customer.name);
          this.$cookies.set('email', res.data.customer.email);
          this.$cookies.set('address', res.data.customer.address);
          this.$cookies.set('role', res.data.customer.role);
          this.$cookies.set('status', res.data.customer.status);
    
           this.$cookies.set('token', res.data.token);
          
           this.$router.push('/');
         })
         .catch(error => {
           console.log(error);
           this.$toast?.error('ບໍ່ສາມາດເຂົ້າສູ່ລະບົບ');
         })
        } catch (error) {
          console.log(error);
          this.$toast.error('ບໍ່ສາມາດເຂົ້າສູ່ລະບົບ');
        }
      },
      goToRegister() {
        this.$router.push('/register');
      },
      backToHome() {
        this.$router.push('/');
      }
    }
  }
  </script>
  
  <style scoped>
  .min-h-screen {
    min-height: 100vh;
  }
  </style>
  
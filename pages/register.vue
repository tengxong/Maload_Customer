<template>
  <div>
    <v-card   elevation="2"   style="margin-top: 100px; margin-left: 20px; margin-right: 20px;" >
        <div class="text-center mb-4">
          <v-icon color="primary" size="48">mdi-account-plus</v-icon>
          <h2 class="  font-weight-bold mt-2">ລົງທະບຽນ</h2>
        </div>
  
        <v-card-text>
          <v-text-field
            outlined
            v-model="username"
            placeholder="ຊື່ຜູ້ໃຊ້"
            prepend-inner-icon="mdi-account"
          ></v-text-field>
  
          <v-text-field
            outlined
            v-model="phone"
            placeholder="ເບິໂທ"
            prepend-inner-icon="mdi-phone"
          ></v-text-field>
  
          <v-text-field
            outlined
            v-model="email"
            type="email"
            placeholder="ອີເມວ"
            prepend-inner-icon="mdi-email"
          ></v-text-field>
  
          <v-text-field
            outlined
            v-model="password"
            type="password"
            placeholder="ລະຫັດຜ່ານ"
            prepend-inner-icon="mdi-lock"
          ></v-text-field>
  
          <v-text-field
            outlined
            v-model="confirmPassword"
            type="password"
            placeholder="ຢືນຢັນລະຫັດຜ່ານ"
            prepend-inner-icon="mdi-lock-check"
          ></v-text-field>
  
          <v-btn color="primary" block class="mt-4" @click="register">ລົງທະບຽນ</v-btn>
        </v-card-text>
  
        <v-card-actions class="justify-center">
          <span >ຖ້າທ່ານມີບັນຊີແລ້ວ?</span>
          <v-btn text color="primary" class="ml-1" @click="goToLogin">ເຂົ້າສູ່ລະບົບ</v-btn>
        </v-card-actions>
        <div class="d-flex justify-center mb-4 pb-6">
          <v-btn color="red" text class="ml-1" @click="backToHome">ກັບຄືນ</v-btn>
        </div>
      </v-card>
  </div>
  </template>
  
  <script>
  export default {
    name: 'Register',
    layout: 'Empty',
    middleware: 'unAuth',
    data() {
      return {
        username: '',
        phone: '',
        email: '',
        password: '',
        confirmPassword: ''
      };
    },
    methods: {
      register() {
        if (this.password !== this.confirmPassword) {
          alert("Passwords do not match");
          return;
        }
        // Add your registration logic here
        const data =  {
          username: this.username,
          phone: this.phone,
          email: this.email,
          password: this.password
        }
        try {
          this.$axios.post('/customer-signup', data)
          .then(res => {
            // console.log(res.data);
            this.$router.push('/login');
          })
          .catch(error => {
            console.log(error);
          })
        } catch (error) {
          console.log(error);
        }
      },
      goToLogin() {
        this.$router.push('/login');
      },
      backToHome() {
        this.$router.push('/');
      }
    }
  };
  </script>
  
  <style scoped>
  .min-h-screen {
    min-height: 100vh;
  }
  </style>
  
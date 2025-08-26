<template>
  <div>
     <v-tabs
      v-model="tab"
      dark
      slider-color="red"
      background-color="primary"
      grow
    >
      <v-tab
        v-for="tab in tabs"
        :key="tab"
      >
        {{ tab }}
      </v-tab>
    </v-tabs>

    <v-tabs-items v-model="tab">
      <v-tab-item
 
      >
        <OrderPanding/>

      </v-tab-item>
       
      <v-tab-item>
        <OrderCompleted/>
      </v-tab-item>
    </v-tabs-items>
  </div>
</template>

<script>
export default {
    data() {
      return {
        tab: null,
        tabs: [ 'ຢືນຢັນ', 'ຈ່າຍເງິນແລ້ວ'],
      }
    },
    
}
</script>
<template>
  <v-app>
    <v-app-bar class="glass-header" elevation="0">
      <v-app-bar-title class="font-weight-black text-uppercase tracking-widest">
        <v-icon start color="indigo-accent-2">mdi-orbit</v-icon>
        ROOMS
      </v-app-bar-title>
      <v-spacer></v-spacer>
      <v-chip class="mr-4 glass-chip" color="white" variant="outlined" size="small">
        <v-icon start size="14">mdi-circle</v-icon> Live Sync
      </v-chip>
      <v-btn icon="mdi-refresh" @click="refreshAll" class="mr-2"></v-btn>
    </v-app-bar>

    <v-main class="main-bg">
      <v-container>
        
        <v-row class="mt-5">
          <v-col cols="12">
            <v-card class="glass-card summary-card overflow-hidden">
              <v-card-text class="d-flex align-center pa-8">
                <div>
                  <div class="text-overline font-weight-bold text-indigo-accent-1">System Efficiency</div>
                  <div class="text-h2 font-weight-black">₱{{ totalSavings }}</div>
                  <div class="text-caption mt-1">Total Estimated Savings</div>
                </div>
                <v-spacer></v-spacer>
                <v-icon size="100" class="leaf-icon">mdi-leaf</v-icon>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>

        <v-row class="mt-4">
          <v-col v-for="room in rooms" :key="room.id" cols="12" md="4">
            <v-card class="glass-card room-card h-100">
              <div :class="['status-bar', room.is_occupied ? 'bg-red' : 'bg-green']"></div>
              
              <v-card-title class="pt-4 font-weight-bold">
                {{ room.room_name }}
              </v-card-title>

              <v-card-text class="pa-5 text-center">
                <v-icon 
                  :icon="room.is_occupied ? 'mdi-account-group' : 'mdi-account-off'" 
                  size="70"
                  :color="room.is_occupied ? 'red-lighten-2' : 'green-lighten-2'"
                  class="mb-4"
                ></v-icon>
                <div class="text-h6 font-weight-bold">
                  {{ room.is_occupied ? 'OCCUPIED' : 'VACANT' }}
                </div>
                <div class="text-subtitle-1 opacity-70">Savings: ₱{{ ((room.kwh_saved || 0) * 12.26).toFixed(2) }}</div>
              </v-card-text>

              <v-divider class="mx-4 opacity-20"></v-divider>
              
              <v-card-actions class="pa-4">
                <v-chip size="small" :color="room.fan_status ? 'blue-lighten-3' : 'grey-lighten-1'" variant="tonal" class="font-weight-bold">
                  Fan: {{ room.fan_status ? 'ON' : 'OFF' }}
                </v-chip>
                <v-spacer></v-spacer>
                <v-btn variant="plain" size="small" class="text-capitalize font-weight-bold">View Data</v-btn>
              </v-card-actions>
            </v-card>
          </v-col>
        </v-row>

        <v-row class="mt-8 mb-10">
          <v-col cols="12">
            <v-card class="glass-card overflow-hidden">
              <v-toolbar flat color="transparent" class="px-4">
                <v-icon start>mdi-chart-timeline-variant</v-icon>
                <v-toolbar-title class="font-weight-bold">Activity Analytics</v-toolbar-title>
              </v-toolbar>
              <v-table class="glass-table">
                <thead>
                  <tr>
                    <th class="text-overline">Location</th>
                    <th class="text-overline text-center">Event Status</th>
                    <th class="text-overline text-right">Time Recorded</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="log in logs" :key="log.id" class="table-row">
                    <td class="font-weight-bold">{{ log.room_name }}</td>
                    <td class="text-center">
                      <v-chip size="x-small" :color="log.event_type.includes('Detected') ? 'red' : 'green'" class="font-weight-bold">
                        {{ log.event_type }}
                      </v-chip>
                    </td>
                    <td class="text-right text-caption opacity-70">
                      {{ new Date(log.timestamp).toLocaleString() }}
                    </td>
                  </tr>
                </tbody>
              </v-table>
            </v-card>
          </v-col>
        </v-row>
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup>
const { data: roomResponse, refresh: refreshRooms } = await useFetch('http://localhost:1337/api/rooms')
const { data: logResponse, refresh: refreshLogs } = await useFetch('http://localhost:1337/api/logs?sort=timestamp:desc')

const rooms = computed(() => roomResponse.value?.data || [])
const logs = computed(() => logResponse.value?.data || [])

const totalSavings = computed(() => {
  const electricRate = 12.26
  const sumKwh = rooms.value.reduce((acc, room) => acc + (room.kwh_saved || 0), 0)
  return (sumKwh * electricRate).toFixed(2)
})

const refreshAll = () => {
  refreshRooms()
  refreshLogs()
}

let timer;
onMounted(() => {
  timer = setInterval(() => {
    refreshAll()
  }, 1000)
})

onUnmounted(() => {
  clearInterval(timer)
})
</script>

<style scoped>
/* BACKGROUND IMAGE SETUP */
.main-bg {
  background: linear-gradient(rgba(26, 35, 126, 0.8), rgba(0, 0, 0, 0.9)), 
              url('https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072') !important;
  background-size: cover !important;
  background-position: center !important;
  background-attachment: fixed !important;
  min-height: 100vh;
  color: white !important;
}

/* GLASS EFFECT RECIPE */
.glass-card {
  background: rgba(255, 255, 255, 0.08) !important;
  backdrop-filter: blur(15px) !important;
  -webkit-backdrop-filter: blur(15px) !important;
  border: 1px solid rgba(255, 255, 255, 0.15) !important;
  border-radius: 20px !important;
  color: white !important;
  transition: transform 0.3s ease;
}

.room-card:hover {
  transform: translateY(-5px);
  background: rgba(255, 255, 255, 0.12) !important;
}

.glass-header {
  background: rgba(13, 17, 45, 0.7) !important;
  backdrop-filter: blur(10px) !important;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1) !important;
  color: white !important;
}

.glass-chip {
  background: rgba(255, 255, 255, 0.1) !important;
}

.summary-card {
  background: linear-gradient(135deg, rgba(63, 81, 181, 0.3), rgba(0, 188, 212, 0.2)) !important;
}

.leaf-icon {
  opacity: 0.15;
  filter: drop-shadow(0 0 10px rgba(76, 175, 80, 0.5));
}

.status-bar {
  height: 6px;
  width: 100%;
}

/* TABLE STYLING */
.glass-table {
  background: transparent !important;
  color: white !important;
}

.glass-table :deep(th) {
  color: #c5cae9 !important;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1) !important;
}

.glass-table :deep(td) {
  border-bottom: 1px solid rgba(255, 255, 255, 0.05) !important;
}

.table-row:hover {
  background: rgba(255, 255, 255, 0.05) !important;
}

.bg-red { background-color: #ff5252 !important; }
.bg-green { background-color: #4caf50 !important; }
</style>
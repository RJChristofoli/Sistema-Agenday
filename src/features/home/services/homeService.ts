// Serviços específicos da feature Home
import { api } from '@/services/api'

export const homeService = {
  // Métodos específicos da feature Home
  async getHomeData() {
    return api.get('/home')
  },
}


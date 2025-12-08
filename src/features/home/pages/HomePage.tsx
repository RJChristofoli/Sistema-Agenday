import { WelcomeCard } from '../components'

export interface HomePageProps {
  // Props específicas da página Home, se necessário
}

export const HomePage: React.FC<HomePageProps> = () => {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <WelcomeCard
        title="Sistema Agenday"
        description="Bem-vindo ao sistema de agendamento"
      />
    </main>
  )
}


'use client'

import { PageHeader } from '@/components/layout/PageHeader'
import { mockPayments } from '@/data/mockData'

export function FinancialPage() {
  return (
    <div className="p-6 lg:p-8">
      <PageHeader title="Financeiro" subtitle="Gestão de pagamentos e receitas" />
      <div className="space-y-4">
        {mockPayments.map((payment) => (
          <div key={payment.id} className="bg-card rounded-xl border border-border p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-foreground">{payment.patientName}</h3>
                <p className="text-sm text-muted-foreground">{payment.date}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-foreground">R$ {payment.amount.toFixed(2)}</p>
                <p className="text-sm text-muted-foreground">{payment.method}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}


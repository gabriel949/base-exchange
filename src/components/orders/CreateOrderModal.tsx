import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Modal } from '@/components/ui/Modal'
import { useOrderStore } from '@/store/useOrderStore'
import { INSTRUMENTS } from '@/types/order'
import type { CreateOrderDTO } from '@/types/order'
import { cn } from '@/lib/utils'

const schema = z.object({
  instrument: z.string().min(1, 'Selecione um instrumento'),
  side: z.enum(['Compra', 'Venda']),
  price: z
    .number({ invalid_type_error: 'Informe um preço válido' })
    .positive('O preço deve ser maior que zero')
    .max(100_000, 'Preço muito alto'),
  qty: z
    .number({ invalid_type_error: 'Informe uma quantidade válida' })
    .int('A quantidade deve ser um número inteiro')
    .positive('A quantidade deve ser maior que zero')
    .max(1_000_000, 'Quantidade muito alta'),
})

type FormValues = z.infer<typeof schema>

interface CreateOrderModalProps {
  open: boolean
  onClose: () => void
}

export function CreateOrderModal({ open, onClose }: CreateOrderModalProps) {
  const { createOrder, isLoading } = useOrderStore()

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { side: 'Compra', instrument: 'PETR4' },
  })

  const side = watch('side')

  const onSubmit = async (data: FormValues) => {
    await createOrder(data as CreateOrderDTO)
    reset()
    onClose()
  }

  const handleClose = () => {
    reset()
    onClose()
  }

  return (
    <Modal open={open} onClose={handleClose} title="Nova Ordem">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {/* Side toggle */}
        <div>
          <label className="block text-xs text-slate-500 mb-2 uppercase tracking-wider">Lado</label>
          <Controller
            control={control}
            name="side"
            render={({ field }) => (
              <div className="flex rounded-lg overflow-hidden border border-blue-400/10">
                {(['Compra', 'Venda'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => field.onChange(s)}
                    className={cn(
                      'flex-1 py-2.5 text-sm font-medium transition-colors',
                      field.value === s && s === 'Compra' && 'bg-emerald-500/20 text-emerald-400',
                      field.value === s && s === 'Venda' && 'bg-red-500/15 text-red-400',
                      field.value !== s && 'bg-[#151d30] text-slate-500 hover:text-slate-300',
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          />
        </div>

        {/* Instrument */}
        <div>
          <label className="block text-xs text-slate-500 mb-2 uppercase tracking-wider">Instrumento</label>
          <select
            {...register('instrument')}
            className="w-full bg-[#151d30] border border-blue-400/10 text-slate-200 text-sm px-3 py-2.5 rounded-lg focus:outline-none focus:border-blue-500/40"
          >
            {INSTRUMENTS.map((i) => (
              <option key={i} value={i}>{i}</option>
            ))}
          </select>
          {errors.instrument && (
            <p className="mt-1 text-xs text-red-400">{errors.instrument.message}</p>
          )}
        </div>

        {/* Price */}
        <div>
          <label className="block text-xs text-slate-500 mb-2 uppercase tracking-wider">Preço (R$)</label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0,00"
            {...register('price', { valueAsNumber: true })}
            className="w-full bg-[#151d30] border border-blue-400/10 text-slate-200 text-sm px-3 py-2.5 rounded-lg focus:outline-none focus:border-blue-500/40 placeholder:text-slate-600 font-mono"
          />
          {errors.price && (
            <p className="mt-1 text-xs text-red-400">{errors.price.message}</p>
          )}
        </div>

        {/* Quantity */}
        <div>
          <label className="block text-xs text-slate-500 mb-2 uppercase tracking-wider">Quantidade</label>
          <input
            type="number"
            step="1"
            min="1"
            placeholder="0"
            {...register('qty', { valueAsNumber: true })}
            className="w-full bg-[#151d30] border border-blue-400/10 text-slate-200 text-sm px-3 py-2.5 rounded-lg focus:outline-none focus:border-blue-500/40 placeholder:text-slate-600 font-mono"
          />
          {errors.qty && (
            <p className="mt-1 text-xs text-red-400">{errors.qty.message}</p>
          )}
        </div>

        {/* Summary */}
        <div className={cn(
          'rounded-lg px-4 py-3 border text-xs',
          side === 'Compra'
            ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400'
            : 'bg-red-500/5 border-red-500/20 text-red-400',
        )}>
          Toda ordem criada inicia com status <strong>Aberta</strong> e o motor de matching é executado automaticamente.
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-1">
          <button
            type="button"
            onClick={handleClose}
            className="flex-1 border border-blue-400/10 text-slate-400 hover:text-slate-200 hover:border-blue-400/20 py-2.5 rounded-lg text-sm transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="flex-1 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white py-2.5 rounded-lg text-sm font-medium transition-colors"
          >
            {isLoading ? 'Criando...' : 'Criar Ordem'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

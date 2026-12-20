/**
 * Boas-vindas (primeiro uso): nome e saldo atual. Sem jargão, em 1 passo.
 */
import { useState } from 'react';
import { ArrowRight, CreditCard, Layers, ShieldCheck } from 'lucide-react';
import { useAction } from '@/lib/api';
import { useApp } from '@/lib/app';
import { Modal } from '@/components/ui/overlay';
import { Button } from '@/components/ui/core';
import { Field, MoneyInput, TextInput } from '@/components/ui/form';

export function Onboarding() {
  const { today } = useApp();
  const [name, setName] = useState('');
  const [balance, setBalance] = useState<number | null>(null);
  const save = useAction('settings.update');
  const finish = () =>
    save.mutate({ userName: name.trim(), initialBalanceCents: balance ?? 0, initialBalanceDate: today, onboardingDone: true });
  return (
    <Modal open onClose={finish} size="md" title="Bem-vindo ao Finance Control" description="Vamos deixar tudo pronto em menos de um minuto.">
      <div className="flex flex-col gap-5">
        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: <Layers />, text: 'Parcelas futuras calculadas automaticamente' },
            { icon: <CreditCard />, text: 'Faturas de cartão sem contar gasto duas vezes' },
            { icon: <ShieldCheck />, text: 'Seus dados ficam só neste computador, com backup automático' },
          ].map((f) => (
            <div key={f.text} className="bg-subtle border-line rounded-xl border p-3 text-[12.5px] leading-snug">
              <span className="text-brand mb-2 block [&_svg]:size-5">{f.icon}</span>
              {f.text}
            </div>
          ))}
        </div>
        <Field label="Como podemos te chamar?" optional>
          <TextInput autoFocus value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="Seu nome" />
        </Field>
        <Field
          label="Quanto você tem hoje?"
          hint="Some o saldo das suas contas e o dinheiro em mãos. Você pode ajustar depois em Configurações. Para valor negativo, tecle “-”."
        >
          <MoneyInput value={balance} onChange={setBalance} allowNegative />
        </Field>
        <div className="flex justify-end">
          <Button size="lg" onClick={finish} loading={save.isPending} icon={<ArrowRight />}>
            Começar a usar
          </Button>
        </div>
      </div>
    </Modal>
  );
}

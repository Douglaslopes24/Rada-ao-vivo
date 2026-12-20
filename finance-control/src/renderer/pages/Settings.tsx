/**
 * Configurações: perfil, aparência, saldo inicial, alertas, parcelamentos, sistema e categorias.
 */
import { useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { Archive, ArchiveRestore, Bell, Info, Layers, Monitor, Moon, Palette, Pencil, Plus, Power, Scale, Sun, Tags, Trash2, User } from 'lucide-react';
import { ROUNDING_LABEL } from '@shared/constants';
import { splitEvenly, type RoundingStrategy } from '@shared/money';
import type { Category, CategoryKind, ThemePreference } from '@shared/types';
import { useAction, useApi } from '@/lib/api';
import { useApp } from '@/lib/app';
import { brl, formatDateBR, plural } from '@/lib/format';
import { CategoryBadge } from '@/lib/icons';
import { Badge, Button, Card } from '@/components/ui/core';
import { PageHeader } from '@/components/ui/data';
import { DateInput, Field, MoneyInput, NumberInput, Segmented, Select, Switch, TextInput } from '@/components/ui/form';
import { useConfirm } from '@/components/ui/overlay';
import { RowMenu } from '@/components/ui/table';
import { useForms } from '@/components/forms/FormHost';

function Section({ icon, title, description, children }: { icon: ReactNode; title: string; description?: string; children: ReactNode }) {
  return (
    <Card className="grid grid-cols-1 gap-5 p-6 lg:grid-cols-[260px_1fr]">
      <div>
        <div className="flex items-center gap-2">
          <span className="text-ink-3 [&_svg]:size-4">{icon}</span>
          <h2 className="text-[15px] font-semibold">{title}</h2>
        </div>
        {description && <p className="text-ink-3 mt-1 text-[12.5px]">{description}</p>}
      </div>
      <div className="flex min-w-0 flex-col gap-4">{children}</div>
    </Card>
  );
}

export default function Settings() {
  const { settings, info } = useApp();
  const update = useAction('settings.update', { success: 'Configuração salva.' });
  const forms = useForms();
  const [name, setName] = useState(settings.userName);
  const [initial, setInitial] = useState<number | null>(settings.initialBalanceCents);
  const [initialDate, setInitialDate] = useState(settings.initialBalanceDate);
  const [days, setDays] = useState<number | null>(settings.alertDaysBefore);

  const balanceDirty = initial !== settings.initialBalanceCents || initialDate !== settings.initialBalanceDate;
  const example = splitEvenly(100000, 3, settings.installmentRounding);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Configurações" subtitle="Ajuste o programa ao seu jeito." />

      <Section icon={<User />} title="Perfil" description="Usado na saudação do painel.">
        <div className="flex items-end gap-3">
          <Field label="Seu nome" className="max-w-[360px] flex-1">
            <TextInput value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder="Como quer ser chamado" />
          </Field>
          <Button variant="secondary" disabled={name.trim() === settings.userName} onClick={() => update.mutate({ userName: name.trim() })}>
            Salvar
          </Button>
        </div>
      </Section>

      <Section icon={<Palette />} title="Aparência" description="Tema claro, escuro ou o mesmo do Windows.">
        <Segmented<ThemePreference>
          className="self-start"
          value={settings.theme}
          onChange={(theme) => update.mutate({ theme })}
          options={[
            { value: 'light', label: 'Claro', icon: <Sun /> },
            { value: 'dark', label: 'Escuro', icon: <Moon /> },
            { value: 'system', label: 'Igual ao Windows', icon: <Monitor /> },
          ]}
        />
      </Section>

      <Section icon={<Scale />} title="Saldo inicial" description="O saldo atual é o saldo inicial mais tudo o que foi recebido e pago desde a data informada.">
        <div className="flex flex-wrap items-end gap-3">
          <Field label="Saldo inicial" className="w-[220px]">
            <MoneyInput value={initial} onChange={setInitial} allowNegative />
          </Field>
          <Field label="Na data" className="w-[180px]">
            <DateInput value={initialDate} onChange={setInitialDate} />
          </Field>
          <Button
            variant="secondary"
            disabled={!balanceDirty || initial == null}
            onClick={() => update.mutate({ initialBalanceCents: initial ?? 0, initialBalanceDate: initialDate })}
          >
            Salvar
          </Button>
        </div>
        <div className="text-ink-3 text-[12.5px]">
          Atual: {brl(settings.initialBalanceCents)} em {formatDateBR(settings.initialBalanceDate)}. Para valor negativo, tecle “-”. Lançamentos pagos antes dessa data não
          alteram o saldo.{' '}
          <button className="text-brand font-semibold" onClick={() => forms.open({ kind: 'adjustBalance' })}>
            Prefere só informar o saldo de hoje?
          </button>
        </div>
      </Section>

      <Section icon={<Bell />} title="Alertas" description="Avisos de contas a vencer, atrasadas, faturas e orçamento ultrapassado.">
        <Switch
          checked={settings.systemNotifications}
          onChange={(v) => update.mutate({ systemNotifications: v })}
          label="Mostrar notificações do Windows"
          description="Aparecem no canto da tela, no máximo uma vez por dia para cada conta."
        />
        <div className="flex items-end gap-3">
          <Field label="Avisar com antecedência de" className="w-[220px]">
            <NumberInput value={days} onChange={setDays} min={0} max={30} suffix={days === 1 ? 'dia' : 'dias'} />
          </Field>
          <Button
            variant="secondary"
            disabled={days == null || days === settings.alertDaysBefore || days < 0 || days > 30}
            onClick={() => days != null && update.mutate({ alertDaysBefore: days })}
          >
            Salvar
          </Button>
        </div>
      </Section>

      <Section icon={<Layers />} title="Parcelamentos" description="Quando o valor não divide exato, onde ficam os centavos que sobram.">
        <Field label="Diferença de centavos" className="max-w-[420px]">
          <Select value={settings.installmentRounding} onChange={(e) => update.mutate({ installmentRounding: e.target.value as RoundingStrategy })}>
            {(Object.keys(ROUNDING_LABEL) as RoundingStrategy[]).map((k) => (
              <option key={k} value={k}>
                {ROUNDING_LABEL[k]}
              </option>
            ))}
          </Select>
        </Field>
        <p className="text-ink-3 text-[12.5px]">
          Exemplo: R$ 1.000,00 em 3× = {example.map((c) => brl(c)).join(' + ')}. A soma das parcelas é sempre igual ao total.
        </p>
      </Section>

      <Section icon={<Power />} title="Sistema">
        <Switch
          checked={settings.openAtLogin}
          onChange={(v) => update.mutate({ openAtLogin: v })}
          label="Abrir junto com o Windows"
          description="O programa inicia minimizado para avisar das contas do dia."
        />
      </Section>

      <CategoriesSection />

      <Section icon={<Info />} title="Sobre">
        <dl className="grid grid-cols-[180px_1fr] gap-y-2 text-[13px]">
          <dt className="text-ink-3">Versão</dt>
          <dd className="num">Finance Control {info.version}</dd>
          <dt className="text-ink-3">Pasta dos dados</dt>
          <dd className="num text-[12.5px] break-all">{info.dataDir}</dd>
          <dt className="text-ink-3">Banco de dados</dt>
          <dd className="num text-[12.5px] break-all">
            {info.dbPath} <span className="text-ink-3">(versão {info.schemaVersion})</span>
          </dd>
        </dl>
        <p className="text-ink-3 text-[12.5px]">Funciona sem internet. Nenhum dado sai deste computador.</p>
      </Section>
    </div>
  );
}

function CategoriesSection() {
  const [kind, setKind] = useState<CategoryKind>('expense');
  const { data = [] } = useApi('categories.list');
  const forms = useForms();
  const list = data.filter((c) => c.kind === kind);
  return (
    <Section icon={<Tags />} title="Categorias" description="Organize receitas e despesas. Categorias em uso podem ser arquivadas, mas não excluídas.">
      <div className="flex items-center gap-3">
        <Segmented
          value={kind}
          onChange={setKind}
          options={[
            { value: 'expense', label: `Despesas (${data.filter((c) => c.kind === 'expense').length})` },
            { value: 'income', label: `Receitas (${data.filter((c) => c.kind === 'income').length})` },
          ]}
        />
        <Button size="sm" variant="secondary" icon={<Plus />} onClick={() => forms.open({ kind: 'category', categoryKind: kind })} className="ml-auto">
          Nova categoria
        </Button>
      </div>
      <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
        {list.map((c) => (
          <CategoryRow key={c.id} category={c} />
        ))}
      </div>
    </Section>
  );
}

function CategoryRow({ category: c }: { category: Category }) {
  const forms = useForms();
  const confirm = useConfirm();
  const archive = useAction('categories.archive', { success: c.archived ? 'Categoria reativada.' : 'Categoria arquivada.' });
  const remove = useAction('categories.delete', { success: 'Categoria excluída.' });
  const onDelete = async () => {
    const ok = await confirm({ title: 'Excluir categoria?', message: `A categoria “${c.name}” será excluída.`, confirmLabel: 'Excluir', danger: true });
    if (ok) remove.mutate({ id: c.id });
  };
  return (
    <div className={clsx('border-line flex items-center gap-3 rounded-xl border px-3 py-2', c.archived && 'opacity-60')}>
      <CategoryBadge icon={c.icon} color={c.color} size={30} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-[13.5px] font-medium">{c.name}</div>
        <div className="text-ink-3 text-[11.5px]">{c.usageCount ? plural(c.usageCount, 'uso', 'usos') : 'Sem uso'}</div>
      </div>
      {c.archived && <Badge tone="muted">Arquivada</Badge>}
      <RowMenu
        items={[
          { label: 'Editar', icon: <Pencil />, onSelect: () => forms.open({ kind: 'category', category: c, categoryKind: c.kind }) },
          { label: c.archived ? 'Reativar' : 'Arquivar', icon: c.archived ? <ArchiveRestore /> : <Archive />, onSelect: () => archive.mutate({ id: c.id }) },
          'separator',
          { label: 'Excluir', icon: <Trash2 />, danger: true, disabled: c.usageCount > 0, hint: c.usageCount > 0 ? 'Em uso' : undefined, onSelect: onDelete },
        ]}
      />
    </div>
  );
}

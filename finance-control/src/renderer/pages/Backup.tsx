/**
 * Backup e restauração: cópias automáticas, manuais, exportação e restauração.
 */
import { useState } from 'react';
import { ArchiveRestore, DatabaseBackup, Download, FolderCog, FolderOpen, HardDrive, History, RotateCcw, ShieldCheck, Upload } from 'lucide-react';
import type { BackupInfo, BackupKind } from '@shared/types';
import { useAction, useApi } from '@/lib/api';
import { useApp } from '@/lib/app';
import { plural } from '@/lib/format';
import { Badge, Button, Card, EmptyState, Loading, Note } from '@/components/ui/core';
import { PageHeader } from '@/components/ui/data';
import { Field, NumberInput, Switch } from '@/components/ui/form';
import { TableCard } from '@/components/ui/table';

const KIND: Record<BackupKind, { label: string; tone: 'brand' | 'info' | 'warn' | 'neutral' }> = {
  auto: { label: 'Automático', tone: 'neutral' },
  manual: { label: 'Manual', tone: 'brand' },
  'pre-restore': { label: 'Antes de restaurar', tone: 'warn' },
  'pre-migration': { label: 'Antes de atualizar', tone: 'info' },
};

export function formatStamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function size(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toLocaleString('pt-BR', { maximumFractionDigits: 0 })} KB`;
  return `${(bytes / 1024 / 1024).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} MB`;
}

export default function Backup() {
  const { settings, info } = useApp();
  const { data: backups } = useApi('backup.list');
  const create = useAction('backup.create', { success: 'Backup criado.' });
  const exportCopy = useAction('backup.export', { success: (r) => (r ? 'Cópia salva.' : null) });
  const restoreFile = useAction('backup.restoreFromFile', { success: (r) => (r ? 'Dados restaurados com sucesso.' : null) });
  const restore = useAction('backup.restore', { success: 'Dados restaurados com sucesso.' });
  const openFolder = useAction('backup.openFolder');
  const chooseFolder = useAction('backup.chooseFolder', { success: (s) => (s ? 'Pasta de backup alterada.' : null) });
  const update = useAction('settings.update', { success: 'Configuração salva.' });
  const [retention, setRetention] = useState<number | null>(settings.backupRetention);

  const last = backups?.[0];
  const lastAuto = settings.lastAutoBackupAt;

  return (
    <div>
      <PageHeader
        title="Backup e restauração"
        subtitle="Seus dados ficam só neste computador. Faça cópias para não perder nada."
        actions={
          <>
            <Button variant="secondary" icon={<Upload />} loading={restoreFile.isPending} onClick={() => restoreFile.mutate({})}>
              Restaurar de um arquivo
            </Button>
            <Button icon={<DatabaseBackup />} loading={create.isPending} onClick={() => create.mutate({})}>
              Fazer backup agora
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-12 gap-4">
        <Card className="col-span-12 p-5 xl:col-span-7">
          <div className="flex items-start gap-4">
            <span className="bg-brand-soft text-brand flex size-12 items-center justify-center rounded-2xl">
              <ShieldCheck className="size-6" />
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-[16px] font-semibold">{settings.autoBackup ? 'Backup automático ligado' : 'Backup automático desligado'}</h3>
              <p className="text-ink-3 mt-0.5 text-[13px]">
                {last ? `Último backup: ${formatStamp(last.createdAt)}` : 'Nenhum backup feito ainda.'}
                {lastAuto && settings.autoBackup ? ` · automático em ${formatStamp(lastAuto)}` : ''}
              </p>
            </div>
          </div>
          <div className="mt-5 flex flex-col gap-4">
            <Switch
              checked={settings.autoBackup}
              onChange={(v) => update.mutate({ autoBackup: v })}
              label="Fazer backup automaticamente"
              description="Uma cópia por dia ao abrir o programa e outra ao fechar."
            />
            <div className="flex flex-wrap items-end gap-3">
              <Field label="Quantos backups automáticos guardar" className="w-[260px]">
                <NumberInput value={retention} onChange={setRetention} min={3} max={365} suffix="cópias" />
              </Field>
              <Button
                variant="secondary"
                disabled={retention == null || retention === settings.backupRetention || retention < 3 || retention > 365}
                onClick={() => retention != null && update.mutate({ backupRetention: retention })}
              >
                Salvar
              </Button>
            </div>
            <Note>Os mais antigos são apagados automaticamente. Backups manuais nunca são apagados pelo sistema.</Note>
          </div>
        </Card>

        <Card className="col-span-12 p-5 xl:col-span-5">
          <h3 className="flex items-center gap-2 text-[14.5px] font-semibold">
            <HardDrive className="text-ink-3 size-4" /> Onde ficam os backups
          </h3>
          <p className="bg-subtle border-line num mt-3 rounded-xl border px-3 py-2.5 text-[12.5px] break-all">{info.backupDir}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" icon={<FolderOpen />} onClick={() => openFolder.mutate({})}>
              Abrir pasta
            </Button>
            <Button size="sm" variant="secondary" icon={<FolderCog />} onClick={() => chooseFolder.mutate({})}>
              Escolher outra pasta
            </Button>
            {settings.backupDir && (
              <Button size="sm" variant="ghost" icon={<RotateCcw />} onClick={() => update.mutate({ backupDir: '' })}>
                Usar pasta padrão
              </Button>
            )}
          </div>
          <p className="text-ink-3 mt-4 text-[12.5px]">
            Dica: escolha uma pasta sincronizada (OneDrive, Google Drive) ou um pen drive para ter uma cópia fora do computador.
          </p>
          <div className="border-line mt-4 border-t pt-4">
            <Button variant="soft" icon={<Download />} loading={exportCopy.isPending} onClick={() => exportCopy.mutate({})}>
              Salvar uma cópia em outro lugar
            </Button>
          </div>
        </Card>
      </div>

      <div className="mt-5">
        <div className="mb-3 flex items-center gap-2">
          <History className="text-ink-3 size-4" />
          <h2 className="text-[15px] font-semibold">Backups disponíveis</h2>
          {backups && <span className="text-ink-3 text-[13px]">{plural(backups.length, 'cópia', 'cópias')}</span>}
        </div>
        {!backups ? (
          <Loading />
        ) : backups.length === 0 ? (
          <Card>
            <EmptyState icon={<DatabaseBackup />} title="Nenhum backup ainda" description="Clique em “Fazer backup agora” para criar a primeira cópia." />
          </Card>
        ) : (
          <TableCard footer="Ao restaurar, uma cópia dos dados atuais é feita antes — dá para voltar atrás.">
            <table className="table-base">
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Tipo</th>
                  <th>Arquivo</th>
                  <th className="text-right">Tamanho</th>
                  <th className="w-[130px]" />
                </tr>
              </thead>
              <tbody>
                {backups.map((b: BackupInfo) => (
                  <tr key={b.fileName}>
                    <td className="num text-[13px] font-medium">{formatStamp(b.createdAt)}</td>
                    <td>
                      <Badge tone={KIND[b.kind].tone}>{KIND[b.kind].label}</Badge>
                    </td>
                    <td className="text-ink-3 num max-w-[320px] truncate text-[12.5px]">{b.fileName}</td>
                    <td className="text-ink-2 num text-right text-[12.5px]">{size(b.sizeBytes)}</td>
                    <td className="text-right">
                      <Button size="sm" variant="ghost" icon={<ArchiveRestore />} loading={restore.isPending && restore.variables?.fileName === b.fileName} onClick={() => restore.mutate({ fileName: b.fileName })}>
                        Restaurar
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableCard>
        )}
      </div>
    </div>
  );
}

#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/abb5565fddc69946a7f6125e34c4746fb9a04c3914ac782dcf5c00f23c1a62a0/contract';
import endContract from '../../snapshots/abb5565fddc69946a7f6125e34c4746fb9a04c3914ac782dcf5c00f23c1a62a0/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/e54d38cd28918c05bd5b3cb1a23a1405e1e2c5677d15a015f45a4a8ed70332a5/contract';
import startContract from '../../snapshots/e54d38cd28918c05bd5b3cb1a23a1405e1e2c5677d15a015f45a4a8ed70332a5/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'User',
        column: col('version', 'int4', {
          notNull: true,
          default: lit(1),
          codecRef: { codecId: 'pg/int4@1' },
        }),
      }),
      this.setDefault({
        schema: 'public',
        table: 'User',
        column: col('isAdmin', 'bool', { default: lit(false), codecRef: { codecId: 'pg/bool@1' } }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);

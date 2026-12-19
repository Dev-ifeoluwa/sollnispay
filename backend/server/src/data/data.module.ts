// import { Module } from '@nestjs/common';
// import { PrismaService } from 'src/prisma.service';
// import { YangaplugModule } from 'src/yangaplug/yangaplug.module';
// import { PinModule } from 'src/pin/pin.module';
// import { TransactionsModule } from 'src/transactions/transactions.module';
// import { DataController } from './data.controller';
// import { DataService } from './data.service';
// import { SettlementService } from './settlement.service';
// import { PlanSyncService } from './plan-sync.service';
// import { ReconciliationService } from './reconciliation.service';

// @Module({
//   imports: [YangaplugModule, PinModule, TransactionsModule],
//   controllers: [DataController],
//   providers: [DataService, SettlementService, PlanSyncService, ReconciliationService, PrismaService],
//   exports: [SettlementService],
// })
// export class DataModule {}




import { Module } from '@nestjs/common';
import { PrismaService } from 'src/prisma.service';
import { SabussModule } from 'src/sabuss/sabuss.module';
import { YangaplugModule } from 'src/yangaplug/yangaplug.module';
import { PinModule } from 'src/pin/pin.module';
import { TransactionsModule } from 'src/transactions/transactions.module';
import { DataController } from './data.controller';
import { DataService } from './data.service';
import { DataProviderService } from './data-provider.service';
import { SettlementService } from './settlement.service';
import { PlanSyncService } from './plan-sync.service';
import { ReconciliationService } from './reconciliation.service';

@Module({
  imports: [SabussModule, YangaplugModule, PinModule, TransactionsModule],
  controllers: [DataController],
  providers: [
    DataService,
    DataProviderService,
    SettlementService,
    PlanSyncService,
    ReconciliationService,
    PrismaService,
  ],
  // the webhooks need SettlementService, the admin module needs the other two
  exports: [SettlementService, DataProviderService, PlanSyncService],
})
export class DataModule {}
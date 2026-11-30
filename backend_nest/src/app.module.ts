import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { PrismaModule } from 'prisma/prisma.module';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { PactModule } from './pact/pact.module';
import { PostsModule } from './posts/posts.module';
import { IncidentsModule } from './incidents/incidents.module';
import { ChatsModule } from './chats/chats.module';
import { ReportsModule } from './reports/reports.module';
import { MailModule } from './mail/mail.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    MailModule,
    AuthModule,
    UsersModule,
    PactModule,
    PostsModule,
    IncidentsModule,
    ChatsModule,
    ReportsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

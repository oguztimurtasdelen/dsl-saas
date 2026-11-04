import { JwtCreateProfileStrategy } from '../../customs/validators/jwt-create-profile.strategy';
import { Module } from '@nestjs/common';
import { AuthenticationService } from './authentication.service';
import { AuthenticationController } from './authentication.controller';
import { ProfileModule } from '../profile/profile.module';
import { UserModule } from '../user/user.module';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from 'src/customs/validators/jwt.strategy';
import { APP_GUARD } from '@nestjs/core';
import { ApplicationAuthGuard } from '../../customs/validators/application-auth.guard';
import { JwtAuthGuard } from '../../customs/validators/jwt-auth.guard';
import { JwtCreateProfileGuard } from '../../customs/validators/jwt-create-profile.guard';
import { JwtSessionGuard } from '../../customs/validators/jwt-session.guard';
import { JwtRefreshGuard } from '../../customs/validators/jwt-refresh.guard';


@Module({
  imports: [
    UserModule,
    ProfileModule,
    // Token options are configured explicitly for each token type.
    JwtModule.register({}),
    
  ],
  controllers: [AuthenticationController],
  providers: [
    AuthenticationService,
    JwtStrategy,
    JwtCreateProfileStrategy,
    JwtAuthGuard,
    JwtCreateProfileGuard,
    JwtSessionGuard,
    JwtRefreshGuard,
    ApplicationAuthGuard,
    { provide: APP_GUARD, useExisting: ApplicationAuthGuard },
  ],
})
export class AuthenticationModule {}
